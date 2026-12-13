// EMBERFALL rules engine: seeded RNG, run/map generation and turn-based
// card combat. Pure state transitions — the UI renders `state` and calls
// these functions; nothing here touches the DOM.
import { CARDS, STARTER_DECK, REWARD_POOL, ENEMIES, RELICS, EVENTS } from './data.js';

/** Deterministic PRNG (mulberry32) so ?seed=N always deals the same run. */
export function createRng(seed) {
  let a = seed >>> 0;
  return {
    next() {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    int(min, max) { return min + Math.floor(this.next() * (max - min + 1)); },
    pick(list) { return list[Math.floor(this.next() * list.length)]; },
    shuffle(list) {
      const out = list.slice();
      for (let i = out.length - 1; i > 0; i--) {
        const j = Math.floor(this.next() * (i + 1));
        [out[i], out[j]] = [out[j], out[i]];
      }
      return out;
    },
    chance(p) { return this.next() < p; },
  };
}

let uid = 1;
/** A card instance in a deck/hand: definition id + upgraded flag. */
export function makeCard(id, upgraded = false) {
  return { uid: uid++, id, upgraded };
}
export function cardDef(card) {
  const base = CARDS[card.id];
  if (!card.upgraded) return base;
  return { ...base, ...(base.up || {}) };
}
export function cardText(card) {
  const def = cardDef(card);
  return def.text.replace(/\{(\w+)\}/g, (_, k) => `<b>${def[k] ?? '?'}</b>`);
}
export function cardName(card) {
  return CARDS[card.id].name + (card.upgraded ? '+' : '');
}

export const FLOORS = 9; // 8 floors of rooms + the boss

/** A fresh run: hero, starter deck, gold, and a branching map of rooms. */
export function createRun(rng) {
  const run = {
    hp: 72, maxHp: 72, gold: 99,
    deck: STARTER_DECK.map((id) => makeCard(id)),
    relics: [],
    floor: 0, // rooms cleared
    map: generateMap(rng),
    at: null, // current node id
    stats: { battles: 0, elites: 0, cardsPlayed: 0, damageDealt: 0, goldEarned: 0 },
  };
  return run;
}

/**
 * Map: rows 0..7 of 2-4 nodes, edges to the next row (each node links to the
 * 1-2 nearest nodes ahead; every node ahead keeps an incoming edge), then a
 * single boss node on row 8. Row 0 is always battle, row 7 always rest, so a
 * run always ends rested before the Sovereign.
 */
export function generateMap(rng) {
  const nodes = [];
  const rows = [];
  for (let row = 0; row < FLOORS - 1; row++) {
    const count = row === 0 ? 3 : rng.int(2, 4);
    const rowNodes = [];
    for (let i = 0; i < count; i++) {
      const node = {
        id: `n${row}-${i}`, row, col: count === 1 ? 0.5 : i / (count - 1),
        type: nodeType(rng, row), next: [], done: false,
      };
      nodes.push(node); rowNodes.push(node);
    }
    rows.push(rowNodes);
  }
  const boss = { id: 'boss', row: FLOORS - 1, col: 0.5, type: 'boss', next: [], done: false };
  nodes.push(boss); rows.push([boss]);

  for (let row = 0; row < rows.length - 1; row++) {
    const here = rows[row], ahead = rows[row + 1];
    for (const node of here) {
      const sorted = ahead.slice().sort((a, b) => Math.abs(a.col - node.col) - Math.abs(b.col - node.col));
      node.next.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.55)) node.next.push(sorted[1].id);
    }
    // guarantee every node ahead is reachable
    for (const target of ahead) {
      if (!here.some((n) => n.next.includes(target.id))) {
        const nearest = here.slice().sort((a, b) => Math.abs(a.col - target.col) - Math.abs(b.col - target.col))[0];
        nearest.next.push(target.id);
      }
    }
  }
  return { nodes, byId: Object.fromEntries(nodes.map((n) => [n.id, n])) };
}

function nodeType(rng, row) {
  if (row === 0) return 'battle';
  if (row === FLOORS - 2) return 'rest';
  const roll = rng.next();
  if (row >= 2 && roll < 0.16) return 'elite';
  if (roll < 0.30) return 'event';
  if (roll < 0.42) return 'rest';
  if (roll < 0.54) return 'shop';
  return 'battle';
}

/** Nodes the player may enter next: row 0 at the start, else edges from `at`. */
export function openNodes(run) {
  if (!run.at) return run.map.nodes.filter((n) => n.row === 0);
  return run.map.byId[run.at].next.map((id) => run.map.byId[id]);
}

function spawnEnemy(rng, id, floorScale) {
  const def = ENEMIES[id];
  const hp = rng.int(def.hp[0], def.hp[1]) + floorScale * 2;
  return {
    uid: uid++, id, name: def.name, title: def.title, art: def.art, hue: def.hue,
    hp, maxHp: hp, block: 0, burn: 0, vuln: 0, weak: 0, strength: 0,
    moveIndex: rng.int(0, def.moves.length - 1), elite: !!def.elite, boss: !!def.boss,
  };
}

export function encounterFor(rng, node) {
  const row = node.row;
  if (node.type === 'boss') return [spawnEnemy(rng, 'ash_sovereign', 0)];
  if (node.type === 'elite') return [spawnEnemy(rng, rng.pick(['ember_wyrm', 'grave_colossus']), row)];
  const early = ['ash_imp', 'cinder_moth', 'soot_wolf'];
  const mid = ['ash_imp', 'soot_wolf', 'cinder_moth', 'hex_adept', 'slag_brute'];
  const late = ['slag_brute', 'hex_adept', 'rust_knight', 'soot_wolf'];
  const pool = row <= 1 ? early : row <= 4 ? mid : late;
  const count = row === 0 ? 1 : rng.chance(0.45) ? 2 : 1;
  const foes = [];
  for (let i = 0; i < count; i++) foes.push(spawnEnemy(rng, rng.pick(pool), row));
  return foes;
}

/** Combat state. The hero's persistent hp lives on the run; block/energy/etc. live here. */
export function createCombat(rng, run, node) {
  const combat = {
    rng, run, node,
    enemies: encounterFor(rng, node),
    drawPile: rng.shuffle(run.deck),
    hand: [], discardPile: [], exhaustPile: [],
    energy: 3, maxEnergy: 3, block: 0,
    strength: 0, weak: 0, vuln: 0, burn: 0,
    turn: 0, over: false, won: false,
    log: '',
  };
  if (run.relics.includes('ember_charm')) combat.block += 6;
  if (run.relics.includes('war_drum')) combat.strength += 1;
  startPlayerTurn(combat, true);
  return combat;
}

export function drawCards(combat, count) {
  for (let i = 0; i < count; i++) {
    if (combat.drawPile.length === 0) {
      if (combat.discardPile.length === 0) return;
      combat.drawPile = combat.rng.shuffle(combat.discardPile);
      combat.discardPile = [];
    }
    if (combat.hand.length >= 10) return;
    combat.hand.push(combat.drawPile.pop());
  }
}

function startPlayerTurn(combat, first = false) {
  combat.turn += 1;
  combat.block = first ? combat.block : 0;
  combat.energy = combat.maxEnergy + (first && combat.run.relics.includes('storm_battery') ? 1 : 0);
  const draw = 5 + (first && combat.run.relics.includes('scholar_lens') ? 1 : 0);
  drawCards(combat, draw);
  // burn ticks on the hero at the start of their turn
  if (combat.burn > 0) {
    damageHero(combat, combat.burn, true);
    combat.burn = Math.max(0, combat.burn - 1);
  }
}

export function livingEnemies(combat) {
  return combat.enemies.filter((e) => e.hp > 0);
}

/** Damage through block; returns HP actually lost. `pierce` ignores block (burn). */
function applyDamage(target, amount, pierce = false) {
  let remaining = amount;
  if (!pierce && target.block > 0) {
    const absorbed = Math.min(target.block, remaining);
    target.block -= absorbed;
    remaining -= absorbed;
  }
  target.hp = Math.max(0, target.hp - remaining);
  return remaining;
}

function damageHero(combat, amount, pierce = false) {
  const holder = { hp: combat.run.hp, block: combat.block };
  const lost = applyDamage(holder, amount, pierce);
  combat.run.hp = holder.hp;
  combat.block = holder.block;
  if (combat.run.hp <= 0) { combat.over = true; combat.won = false; }
  return lost;
}

function heroAttackDamage(combat, base, enemy) {
  let dmg = base + combat.strength;
  if (combat.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (enemy.vuln > 0) dmg = Math.floor(dmg * 1.5);
  return Math.max(0, dmg);
}

/**
 * Play hand[index] at enemies[targetIndex] (ignored for self/AoE cards).
 * Returns a list of visual events {kind, targetUid?, amount} for the UI.
 */
export function playCard(combat, handIndex, targetIndex = 0) {
  const events = [];
  const card = combat.hand[handIndex];
  if (!card || combat.over) return events;
  const def = cardDef(card);
  if (def.cost > combat.energy) return events;
  combat.energy -= def.cost;
  combat.hand.splice(handIndex, 1);
  combat.run.stats.cardsPlayed += 1;

  const targets = def.aoe ? livingEnemies(combat)
    : (def.dmg || def.burn || def.vuln || def.weak) && def.type !== 'skill' || def.burn || def.vuln || def.weak
      ? [livingEnemies(combat)[targetIndex] || livingEnemies(combat)[0]].filter(Boolean)
      : [];
  // targeted status cards (Kindle/Expose/Smoke Veil) aim at one enemy too
  const aimed = targets.length ? targets : [];

  if (def.dmg) {
    for (const enemy of aimed) {
      const hits = def.hits || 1;
      for (let h = 0; h < hits; h++) {
        let base = def.dmg;
        if (def.burnDouble && enemy.burn > 0) base *= 2;
        const dealt = applyDamage(enemy, heroAttackDamage(combat, base, enemy));
        combat.run.stats.damageDealt += dealt;
        events.push({ kind: 'dmg', targetUid: enemy.uid, amount: dealt });
        if (enemy.hp <= 0) break;
      }
    }
  }
  for (const enemy of aimed) {
    if (def.burn) { enemy.burn += def.burn; events.push({ kind: 'burn', targetUid: enemy.uid, amount: def.burn }); }
    if (def.vuln) enemy.vuln += def.vuln;
    if (def.weak) enemy.weak += def.weak;
  }
  if (def.block) { combat.block += def.block; events.push({ kind: 'block', amount: def.block }); }
  if (def.strength) combat.strength += def.strength;
  if (def.heal) {
    combat.run.hp = Math.min(combat.run.maxHp, combat.run.hp + def.heal);
    events.push({ kind: 'heal', amount: def.heal });
  }
  if (def.selfDmg) damageHero(combat, def.selfDmg, true);
  if (def.energy) combat.energy += def.energy;
  if (def.draw) drawCards(combat, def.draw);

  if (def.exhaust || def.type === 'power') combat.exhaustPile.push(card);
  else combat.discardPile.push(card);

  combat.log = `You play <b>${cardName(card)}</b>.`;
  checkCombatEnd(combat);
  return events;
}

function checkCombatEnd(combat) {
  if (livingEnemies(combat).length === 0 && !combat.over) {
    combat.over = true; combat.won = true;
  }
}

/** End the player's turn: discard hand, enemies act on their intents, new turn. */
export function endTurn(combat) {
  const events = [];
  if (combat.over) return events;
  combat.discardPile.push(...combat.hand);
  combat.hand = [];

  for (const enemy of livingEnemies(combat)) {
    // burn ticks before the enemy acts
    if (enemy.burn > 0) {
      const dealt = applyDamage(enemy, enemy.burn, true);
      events.push({ kind: 'dmg', targetUid: enemy.uid, amount: dealt });
      enemy.burn = Math.max(0, enemy.burn - 1);
      if (enemy.hp <= 0) continue;
    }
    const def = ENEMIES[enemy.id];
    const move = def.moves[enemy.moveIndex % def.moves.length];
    enemy.moveIndex += 1;
    enemy.block = 0;
    if (move.kind === 'attack') {
      const hits = move.hits || 1;
      for (let h = 0; h < hits; h++) {
        let dmg = move.dmg + enemy.strength;
        if (enemy.weak > 0) dmg = Math.floor(dmg * 0.75);
        if (combat.vuln > 0) dmg = Math.floor(dmg * 1.5);
        const lost = damageHero(combat, Math.max(0, dmg));
        events.push({ kind: 'heroDmg', amount: lost });
        if (combat.run.relics.includes('thorn_mail')) {
          applyDamage(enemy, 3, true);
          events.push({ kind: 'dmg', targetUid: enemy.uid, amount: 3 });
        }
        if (combat.over) return events;
      }
      combat.log = `<b>${enemy.name}</b> attacks!`;
    } else if (move.kind === 'defend') {
      enemy.block += move.block;
      combat.log = `<b>${enemy.name}</b> braces behind its guard.`;
    } else if (move.kind === 'buff') {
      enemy.strength += move.strength;
      combat.log = `<b>${enemy.name}</b> grows stronger.`;
    } else if (move.kind === 'burn') {
      combat.burn += move.burn;
      combat.log = `<b>${enemy.name}</b> sets you ablaze.`;
    } else if (move.kind === 'debuff') {
      if (move.weak) combat.weak += move.weak;
      if (move.vuln) combat.vuln += move.vuln;
      combat.log = `<b>${enemy.name}</b> curses you.`;
    }
    if (enemy.vuln > 0) enemy.vuln -= 1;
    if (enemy.weak > 0) enemy.weak -= 1;
  }

  checkCombatEnd(combat);
  if (combat.over) return events;
  if (combat.weak > 0) combat.weak -= 1;
  if (combat.vuln > 0) combat.vuln -= 1;
  startPlayerTurn(combat);
  return events;
}

/** What an enemy will do next, for the intent badge. */
export function intentOf(enemy) {
  const move = ENEMIES[enemy.id].moves[enemy.moveIndex % ENEMIES[enemy.id].moves.length];
  if (move.kind === 'attack') {
    let dmg = move.dmg + enemy.strength;
    if (enemy.weak > 0) dmg = Math.floor(dmg * 0.75);
    return { kind: 'attack', icon: '⚔️', label: 'Attack', value: `${dmg}${move.hits > 1 ? ` ×${move.hits}` : ''}` };
  }
  if (move.kind === 'defend') return { kind: 'defend', icon: '🛡️', label: 'Defend', value: `${move.block}` };
  if (move.kind === 'buff') return { kind: 'buff', icon: '⬆️', label: 'Buff', value: `+${move.strength} Str` };
  if (move.kind === 'burn') return { kind: 'attack', icon: '🔥', label: 'Burn', value: `${move.burn}` };
  return { kind: 'buff', icon: '🌀', label: 'Curse', value: move.weak ? `${move.weak} Weak` : `${move.vuln} Vuln` };
}

/** Three reward cards, rarity-weighted; elites/boss skew rare. */
export function rollRewards(rng, node) {
  const picks = [];
  const used = new Set();
  while (picks.length < 3) {
    const roll = rng.next();
    const rarity = node.type === 'boss' || (node.type === 'elite' && roll < 0.4) ? 'rare'
      : roll < 0.12 ? 'rare' : roll < 0.45 ? 'uncommon' : 'common';
    const pool = REWARD_POOL.filter((id) => CARDS[id].rarity === rarity && !used.has(id));
    const id = rng.pick(pool.length ? pool : REWARD_POOL.filter((x) => !used.has(x)));
    used.add(id);
    picks.push(makeCard(id));
  }
  return picks;
}

export function battleGold(rng, run, node) {
  let gold = node.type === 'boss' ? 120 : node.type === 'elite' ? rng.int(55, 80) : rng.int(18, 34);
  if (run.relics.includes('gilded_pouch')) gold = Math.round(gold * 1.4);
  run.gold += gold;
  run.stats.goldEarned += gold;
  return gold;
}

/** A relic the run does not own yet, or null when the pool is dry. */
export function rollRelic(rng, run) {
  const pool = Object.keys(RELICS).filter((id) => !run.relics.includes(id));
  if (!pool.length) return null;
  const id = rng.pick(pool);
  run.relics.push(id);
  if (id === 'iron_heart') { run.maxHp += 12; run.hp = Math.min(run.maxHp, run.hp + 12); }
  return id;
}

export function rollEvent(rng) {
  return rng.pick(EVENTS);
}

/** Shop stock: 3 cards with prices, plus a card-removal service. */
export function rollShop(rng) {
  const cards = rollRewards(rng, { type: 'battle' }).map((card) => ({
    card,
    price: { common: rng.int(45, 60), uncommon: rng.int(70, 95), rare: rng.int(130, 170) }[CARDS[card.id].rarity],
    sold: false,
  }));
  return { cards, removePrice: 75, removed: false };
}
