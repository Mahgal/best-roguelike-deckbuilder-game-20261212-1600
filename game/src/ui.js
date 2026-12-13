// EMBERFALL screens and input. Renders engine state as DOM (crisp text at any
// size), wires mouse + keyboard, and plays the synth sound effects.
import { CARDS, RELICS } from './data.js';
import {
  createRng, createRun, createCombat, openNodes, playCard, endTurn, intentOf,
  livingEnemies, rollRewards, battleGold, rollRelic, rollEvent, rollShop,
  cardDef, cardText, cardName, makeCard, FLOORS,
} from './engine.js';
import { icon, CARD_ICON, RELIC_ICON, NODE_ICON, EVENT_ICON, heroFigure, enemyFigure } from './icons.js';
import { sfx } from './audio.js';

const NODE_LABEL = { battle: 'Battle', elite: 'Elite', rest: 'Rest', shop: 'Shop', event: 'Event', boss: 'The Sovereign' };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export class Game {
  constructor(root, statusEl, seed) {
    this.root = root;
    this.statusEl = statusEl;
    this.seed = seed;
    this.rng = createRng(seed);
    this.screen = 'title';
    this.run = null;
    this.combat = null;
    this.selectedCard = -1; // hand index awaiting a target
    this.targetIndex = 0;
    this.reward = null;
    this.shop = null;
    this.event = null;
    this.toast = '';
    this.busy = false;
    this.best = Number(localStorage.getItem('emberfall-best') || 0);
    document.addEventListener('keydown', (e) => this.onKey(e));
  }

  announce(msg) { this.statusEl.textContent = msg; }

  newRun() {
    this.rng = createRng(this.seed);
    this.run = createRun(this.rng);
    this.combat = null;
    this.screen = 'map';
    this.toast = 'Choose your first room';
    this.announce('A new run begins. Choose a room on the map.');
    this.render();
  }

  /* ---------------- shared chrome ---------------- */
  topbar() {
    const r = this.run;
    if (!r) return '';
    const relics = r.relics.map((id) =>
      `<span class="relic" data-tip="${esc(RELICS[id].name)} — ${esc(RELICS[id].text)}">${icon(RELIC_ICON[id], 21, '#f5c542')}</span>`).join('');
    return `<div class="topbar">
      <div class="brand">EMBERFALL<small>THE ASHEN DECK</small></div>
      <span class="pill hp">${icon('heart', 16, '#ff7a7e')}<b>${r.hp}</b> / ${r.maxHp}</span>
      <span class="pill gold">${icon('coin', 16, '#f5c542')}<b>${r.gold}</b> gold</span>
      <span class="pill floor">Floor <b>${Math.min(r.floor + 1, FLOORS)}</b> of ${FLOORS}</span>
      <span class="pill">${icon('deck', 16, '#c9b896')} Deck <b>${r.deck.length}</b></span>
      <div class="spacer"></div>
      <div class="relics">${relics}</div>
      <button class="icon-btn" id="mute-btn" title="Toggle sound (M)">${icon(sfx.muted ? 'mute' : 'sound', 19)}</button>
    </div>`;
  }

  cardHtml(card, opts = {}) {
    const def = CARDS[card.id];
    const full = cardDef(card);
    const classes = ['card', `type-${def.type}`, `rarity-${def.rarity}`];
    if (card.upgraded) classes.push('upgraded');
    if (opts.playable) classes.push('playable');
    if (opts.unplayable) classes.push('unplayable');
    if (opts.selected) classes.push('selected');
    const style = opts.style ? ` style="${opts.style}"` : '';
    const key = opts.key ? `<span class="key-hint">${opts.key}</span>` : '';
    return `<button class="${classes.join(' ')}" ${opts.attrs || ''}${style}
        aria-label="${esc(cardName(card))}, cost ${full.cost}. ${esc(def.text.replace(/<[^>]+>/g, ''))}">
      <span class="cost">${full.cost}</span>
      <span class="cname">${esc(cardName(card))}</span>
      <span class="art">${icon(CARD_ICON[card.id], 54, '#ffe9c4', 2.2)}</span>
      <span class="ctype">${def.type} · ${def.rarity}</span>
      <span class="ctext">${cardText(card)}</span>${key}
    </button>`;
  }

  deckStrip() {
    const counts = new Map();
    for (const c of this.run.deck) counts.set(cardName(c), (counts.get(cardName(c)) || 0) + 1);
    const chips = [...counts.entries()].sort().map(([n, c]) =>
      `<span class="chip">${esc(n)}${c > 1 ? ` <b>×${c}</b>` : ''}</span>`).join('');
    return `<div class="deck-strip"><span class="dlabel">Your deck · ${this.run.deck.length} cards</span>${chips}</div>`;
  }

  /* ---------------- screens ---------------- */
  render() {
    const views = {
      title: () => this.viewTitle(), map: () => this.viewMap(),
      combat: () => this.viewCombat(), reward: () => this.viewReward(),
      rest: () => this.viewRest(), shop: () => this.viewShop(),
      event: () => this.viewEvent(), victory: () => this.viewEnd(true),
      defeat: () => this.viewEnd(false),
    };
    this.root.innerHTML = views[this.screen]();
    if (this.toast) {
      const t = document.createElement('div');
      t.className = 'toast';
      t.textContent = this.toast;
      this.root.querySelector('.scene').appendChild(t);
      const shown = this.toast;
      setTimeout(() => { if (this.toast === shown) { this.toast = ''; t.remove(); } }, 2600);
    }
    this.bind();
  }

  viewTitle() {
    const showcase = ['pyre_of_kings', 'ember_strike', 'phoenix_heart', 'fortress', 'executioner']
      .map((id, i) => this.cardHtml(makeCard(id, i === 2), { style: `--tilt:${(i - 2) * 7}deg` })).join('');
    return `<div class="scene">
      <div class="title-wrap">
        <div class="title-kicker">A roguelike deckbuilder</div>
        <h1 class="game-title">EMBERFALL</h1>
        <div class="game-sub">— The Ashen Deck —</div>
        <div class="title-rule"></div>
        <p class="title-blurb">The world burned. You carry its last deck of ember-cards up a
          <b>nine-floor pyre</b>: fight ash-beasts turn by turn, read their <b>intents</b>,
          draft a stronger deck after every battle, and face <b>The Ash Sovereign</b>.
          Die, and the ash reshuffles — no two runs deal the same hand.</p>
        <button class="big-btn" id="start-btn">BEGIN THE CLIMB</button>
        <div class="title-keys">
          <span><kbd>1</kbd>–<kbd>9</kbd> play a card</span>
          <span><kbd>←</kbd><kbd>→</kbd> choose target</span>
          <span><kbd>E</kbd> end turn</span>
          <span><kbd>M</kbd> sound</span>
          ${this.best ? `<span>Best climb: floor ${this.best} of ${FLOORS}</span>` : ''}
        </div>
      </div>
      <div class="title-cards">${showcase}</div>
    </div>`;
  }

  viewMap() {
    const run = this.run;
    const open = new Set(openNodes(run).map((n) => n.id));
    const pos = (n) => ({ x: 8 + n.col * 84, y: 93 - n.row * 11 });
    let edges = '';
    for (const n of run.map.nodes) {
      for (const nextId of n.next) {
        const a = pos(n), b = pos(run.map.byId[nextId]);
        const live = open.has(nextId) && (run.at === n.id || !run.at);
        edges += `<line x1="${a.x}%" y1="${a.y}%" x2="${b.x}%" y2="${b.y}%"
          stroke="${live ? 'rgba(255,150,60,.9)' : 'rgba(255,210,150,.22)'}"
          stroke-width="${live ? 3 : 2}" stroke-dasharray="${live ? '' : '5 6'}"/>`;
      }
    }
    const nodes = run.map.nodes.map((n) => {
      const p = pos(n);
      const cls = ['map-node', n.type === 'boss' ? 'boss' : '',
        n.done ? 'done' : open.has(n.id) ? 'open' : 'locked'].join(' ');
      return `<button class="${cls}" data-node="${n.id}" ${open.has(n.id) ? '' : 'disabled'}
          style="left:${p.x}%; top:${p.y}%" aria-label="${NODE_LABEL[n.type]} room, floor ${n.row + 1}">
        ${icon(NODE_ICON[n.type], n.type === 'boss' ? 42 : 30, n.type === 'elite' || n.type === 'boss' ? '#ffb0a0' : '#ffd9a0')}
        <span class="nlabel">${NODE_LABEL[n.type]}</span></button>`;
    }).join('');
    return `<div class="scene">${this.topbar()}
      <div class="map-wrap">
        <h2 class="map-title">THE PYRE ROAD</h2>
        <p class="map-sub">Pick a glowing room. Elites guard relics · campfires heal or upgrade · the Sovereign waits at the top.</p>
        <div class="map-board"><svg preserveAspectRatio="none">${edges}</svg>${nodes}</div>
      </div>
      ${this.deckStrip()}
    </div>`;
  }

  statusChips(list) {
    return `<div class="status-row">${list.filter(Boolean).join('')}</div>`;
  }
  chip(iconName, label, cls = '') {
    return `<span class="status ${cls}">${icon(iconName, 14)} ${label}</span>`;
  }

  viewCombat() {
    const c = this.combat, r = this.run;
    const heroStatuses = this.statusChips([
      c.strength ? this.chip('up', `Strength ${c.strength}`, 'good') : '',
      c.weak ? this.chip('curse', `Weak ${c.weak}`, 'bad') : '',
      c.vuln ? this.chip('target', `Vulnerable ${c.vuln}`, 'bad') : '',
      c.burn ? this.chip('flame', `Burn ${c.burn}`, 'bad') : '',
    ]);
    const hero = `<div class="fighter" id="hero-fig">
      ${c.block ? `<span class="block-chip">${c.block}</span>` : ''}
      <div class="figure">${heroFigure(224)}</div>
      <div class="shadow"></div>
      <div class="fname">The Ember Knight<small>You</small></div>
      <div class="hpbar player"><div class="fill" style="width:${Math.max(0, r.hp / r.maxHp * 100)}%"></div>
        <span class="num">${r.hp} / ${r.maxHp} HP</span></div>
      ${heroStatuses}
    </div>`;

    const living = livingEnemies(c);
    const enemies = c.enemies.map((e) => {
      const intent = intentOf(e);
      const idx = living.indexOf(e);
      const targetable = this.selectedCard >= 0 && e.hp > 0;
      const statuses = this.statusChips([
        e.strength ? this.chip('up', `Str ${e.strength}`, 'good') : '',
        e.burn ? this.chip('flame', `Burn ${e.burn}`, 'bad') : '',
        e.vuln ? this.chip('target', `Vuln ${e.vuln}`, 'bad') : '',
        e.weak ? this.chip('curse', `Weak ${e.weak}`, 'bad') : '',
      ]);
      return `<div class="fighter enemy ${e.hp <= 0 ? 'dead' : ''} ${targetable ? 'targetable' : ''}
          ${targetable && idx === this.targetIndex ? 'targeted' : ''}" data-enemy="${idx}" data-uid="${e.uid}">
        ${e.hp > 0 ? `<div class="intent ${intent.kind}">${icon(intent.kind === 'attack' ? 'sword' : intent.kind === 'defend' ? 'shield' : 'up', 17, '#ffd9a0')}
          <span>${intent.value}</span><small>${intent.label}</small></div>` : ''}
        ${e.block ? `<span class="block-chip">${e.block}</span>` : ''}
        <div class="figure">${enemyFigure(e, c.enemies.length > 1 ? 204 : 244)}</div>
        <div class="shadow"></div>
        <div class="fname">${esc(e.name)}<small>${esc(e.title)}</small></div>
        <div class="hpbar"><div class="fill" style="width:${Math.max(0, e.hp / e.maxHp * 100)}%"></div>
          <span class="num">${Math.max(0, e.hp)} / ${e.maxHp} HP</span></div>
        ${statuses}
      </div>`;
    }).join('');

    const n = c.hand.length;
    const hand = c.hand.map((card, i) => {
      const def = cardDef(card);
      const playable = def.cost <= c.energy && !this.busy;
      const tilt = (i - (n - 1) / 2) * 3.4;
      const dip = Math.abs(i - (n - 1) / 2) * 7;
      return this.cardHtml(card, {
        playable, unplayable: !playable, selected: i === this.selectedCard,
        key: i + 1, attrs: `data-hand="${i}"`,
        style: `--tilt:${tilt}deg; --dip:${dip}px`,
      });
    }).join('');

    const hint = this.selectedCard >= 0
      ? 'Choose a target — click an enemy, or use ← → then Enter. Esc cancels.'
      : (c.log || 'Play cards, then end your turn. The badges above each enemy show what it will do next.');

    return `<div class="scene">${this.topbar()}
      <div class="combat">
        <div class="arena">
          ${hero}
          <div class="versus">TURN ${c.turn}<br>· vs ·</div>
          <div class="enemies">${enemies}</div>
        </div>
        <p class="log-line">${hint}</p>
        <div class="hand-zone">
          <div class="pile"><div class="stack">${icon('deck', 30, '#ffd9a0')}</div>
            <span class="count">${c.drawPile.length}</span><span class="plabel">Draw</span></div>
          <div class="energy"><div class="energy-orb">${c.energy}<small>/${c.maxEnergy}</small></div>
            <span class="plabel">Energy</span></div>
          <div class="hand">${hand || '<p style="color:var(--faint); padding-bottom:90px">Hand empty — end your turn.</p>'}</div>
          <div class="pile discard"><div class="stack">${icon('grave', 30, '#c9b896')}</div>
            <span class="count">${c.discardPile.length}</span><span class="plabel">Discard</span></div>
          <button class="end-turn" id="end-turn" ${this.busy ? 'disabled' : ''}>END TURN ▸</button>
        </div>
      </div>
    </div>`;
  }

  viewReward() {
    const { cards, gold, relicId } = this.reward;
    const relicLine = relicId
      ? `<p class="panel-sub">The elite also drops a relic: <b>${esc(RELICS[relicId].name)}</b> — ${esc(RELICS[relicId].text)}</p>` : '';
    return `<div class="scene">${this.topbar()}
      <div class="panel-wrap">
        <div class="panel-kicker">Victory · +${gold} gold</div>
        <h2 class="panel-title">Spoils of Ash</h2>
        <p class="panel-sub">The foe crumbles into cinders. Draft <b>one card</b> into your deck — or skip to keep it lean.</p>
        ${relicLine}
        <div class="reward-cards">${cards.map((card, i) =>
          this.cardHtml(card, { attrs: `data-reward="${i}"`, key: i + 1 })).join('')}</div>
        <button class="ghost-btn" id="skip-reward">Skip — take no card</button>
      </div>
    </div>`;
  }

  viewRest() {
    const heal = Math.round(this.run.maxHp * 0.3);
    const upgradable = this.run.deck.some((c) => !c.upgraded);
    return `<div class="scene">${this.topbar()}
      <div class="panel-wrap">
        <div class="panel-kicker">A quiet campfire</div>
        <h2 class="panel-title">Rest Among Embers</h2>
        <p class="panel-sub">For once, the ash is warm instead of hungry. The climb resumes at dawn.</p>
        <div class="choice-row">
          <button class="choice" id="rest-heal"><span class="cic">${icon('campfire', 52, '#ffb347')}</span>
            <h3>Rest</h3><p>Heal <b>${heal} HP</b> (30% of max). Currently ${this.run.hp} / ${this.run.maxHp}.</p></button>
          <button class="choice" id="rest-upgrade" ${upgradable ? '' : 'disabled'}><span class="cic">${icon('hammer', 52, '#ffd9a0')}</span>
            <h3>Forge</h3><p>Upgrade a random card in your deck — stronger numbers, same cost.</p></button>
        </div>
      </div>
    </div>`;
  }

  viewShop() {
    const items = this.shop.cards.map((item, i) => `
      <div class="shop-item ${item.sold ? 'sold' : ''}">
        ${this.cardHtml(item.card, { attrs: `data-shop="${i}"` })}
        <span class="price">${item.sold ? 'SOLD' : `${icon('coin', 17, '#f5c542')} ${item.price}`}</span>
      </div>`).join('');
    return `<div class="scene">${this.topbar()}
      <div class="panel-wrap">
        <div class="panel-kicker">The cinder merchant</div>
        <h2 class="panel-title">Ashes for Gold</h2>
        <p class="panel-sub">“Fine cards, traveller. Slightly singed.” You carry <b>${this.run.gold} gold</b>.</p>
        <div class="shop-cards">${items}</div>
        <div class="choice-row" style="margin-top:14px">
          <button class="choice" id="shop-remove" ${this.shop.removed || this.run.gold < this.shop.removePrice ? 'disabled' : ''} style="width:300px; padding:16px">
            <h3>Burn a Card — ${this.shop.removePrice} gold</h3>
            <p>${this.shop.removed ? 'The merchant has done this once already.' : 'Remove a random starter card from your deck, forever.'}</p>
          </button>
        </div>
        <button class="ghost-btn" id="shop-leave">Leave the stall ▸</button>
      </div>
    </div>`;
  }

  viewEvent() {
    const ev = this.event;
    const choices = ev.choices.map((ch, i) => {
      const ok = !ch.need || ch.need(this.run);
      return `<button class="choice" data-event="${i}" ${ok ? '' : 'disabled'}>
        <h3>${esc(ch.label)}</h3><p>${esc(ch.sub)}${ok ? '' : ' <b>(not enough gold)</b>'}</p></button>`;
    }).join('');
    return `<div class="scene">${this.topbar()}
      <div class="panel-wrap">
        <div class="panel-kicker">An omen on the road</div>
        <span style="margin-top:14px">${icon(EVENT_ICON[ev.id], 74, '#ffb347', 2)}</span>
        <h2 class="panel-title">${esc(ev.title)}</h2>
        <p class="panel-sub">${esc(ev.text)}</p>
        <div class="choice-row">${choices}</div>
      </div>
    </div>`;
  }

  viewEnd(won) {
    const r = this.run, s = r.stats;
    const stats = [
      [won ? FLOORS : r.floor, 'Floors cleared'],
      [s.battles + s.elites, 'Battles won'],
      [s.cardsPlayed, 'Cards played'],
      [s.damageDealt, 'Damage dealt'],
      [r.deck.length, 'Deck size'],
      [s.goldEarned, 'Gold earned'],
    ].map(([v, l]) => `<div class="stat-box"><div class="sv">${v}</div><div class="sl">${l}</div></div>`).join('');
    return `<div class="scene">${this.topbar()}
      <div class="panel-wrap">
        <div class="panel-kicker">${won ? 'The pyre goes quiet' : 'The ash claims another'}</div>
        <h2 class="panel-title">${won ? 'THE SOVEREIGN FALLS' : 'YOU ARE ASH'}</h2>
        <p class="panel-sub">${won
          ? 'The Ash Sovereign crumbles, and for the first time in an age the sky is only grey. Your deck — every card you drafted, burned and reforged — carried you through all <b>nine floors</b>.'
          : `You fell on <b>floor ${Math.min(r.floor + 1, FLOORS)}</b>. The deck reshuffles in the ash: new rooms, new foes, a new hand. Climb again.`}</p>
        <div class="stat-grid">${stats}</div>
        ${this.deckStrip()}
        <button class="big-btn" id="again-btn">${won ? 'CLIMB AGAIN' : 'RISE FROM ASH'}</button>
      </div>
    </div>`;
  }

  /* ---------------- flow ---------------- */
  enterNode(node) {
    const run = this.run;
    run.at = node.id;
    node.done = true;
    run.floor = node.row;
    sfx.select();
    if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
      this.combat = createCombat(this.rng, run, node);
      this.selectedCard = -1;
      this.screen = 'combat';
      const names = this.combat.enemies.map((e) => e.name).join(' & ');
      this.toast = node.type === 'boss' ? 'The Ash Sovereign rises!' : `${names} blocks the road`;
      this.announce(`Combat against ${names}.`);
    } else if (node.type === 'rest') {
      this.screen = 'rest';
    } else if (node.type === 'shop') {
      this.shop = rollShop(this.rng);
      this.screen = 'shop';
    } else {
      this.event = rollEvent(this.rng);
      this.screen = 'event';
    }
    this.render();
  }

  afterRoom() {
    const run = this.run;
    run.floor = run.map.byId[run.at].row + 1;
    if (run.floor > this.best) {
      this.best = run.floor;
      try { localStorage.setItem('emberfall-best', String(this.best)); } catch { /* private mode */ }
    }
    this.screen = 'map';
    this.render();
  }

  combatWon() {
    const run = this.run, node = this.combat.node;
    if (node.type === 'elite') run.stats.elites += 1; else run.stats.battles += 1;
    const gold = battleGold(this.rng, run, node);
    if (run.relics.includes('phoenix_feather')) run.hp = Math.min(run.maxHp, run.hp + 6);
    if (node.type === 'boss') {
      sfx.victory();
      this.screen = 'victory';
      this.announce('Victory. The Ash Sovereign falls.');
      this.render();
      return;
    }
    const relicId = node.type === 'elite' ? rollRelic(this.rng, run) : null;
    this.reward = { cards: rollRewards(this.rng, node), gold, relicId };
    sfx.victory();
    this.screen = 'reward';
    this.announce(`Victory. Choose a reward card. You gained ${gold} gold.`);
    this.render();
  }

  tryPlayCard(handIndex) {
    const c = this.combat;
    if (!c || this.busy || c.over) return;
    const card = c.hand[handIndex];
    if (!card) return;
    const def = cardDef(card);
    if (def.cost > c.energy) { this.toast = 'Not enough energy'; this.render(); return; }
    const needsTarget = !def.aoe && (def.dmg || def.burn || def.vuln || def.weak);
    if (needsTarget && livingEnemies(c).length > 1 && this.selectedCard !== handIndex) {
      this.selectedCard = handIndex;
      this.targetIndex = 0;
      sfx.select();
      this.render();
      return;
    }
    this.resolvePlay(handIndex, this.targetIndex);
  }

  resolvePlay(handIndex, targetIndex) {
    const c = this.combat;
    const card = c.hand[handIndex];
    const def = cardDef(card);
    this.selectedCard = -1;
    const events = playCard(c, handIndex, targetIndex);
    if (def.dmg) sfx.attack(); else if (def.burn) sfx.burn();
    else if (def.heal) sfx.heal(); else if (def.block) sfx.block(); else sfx.card();
    this.render();
    this.showEvents(events);
    if (c.over) this.finishCombat();
  }

  finishCombat() {
    this.busy = true;
    setTimeout(() => {
      this.busy = false;
      if (this.combat.won) this.combatWon();
      else {
        sfx.defeat();
        this.screen = 'defeat';
        this.announce('Defeat. You are ash.');
        this.render();
      }
    }, 750);
  }

  endPlayerTurn() {
    const c = this.combat;
    if (!c || this.busy || c.over) return;
    this.selectedCard = -1;
    this.busy = true;
    sfx.endTurn();
    const events = endTurn(c);
    this.render();
    this.showEvents(events);
    if (events.some((e) => e.kind === 'heroDmg' && e.amount > 0)) sfx.hurt();
    setTimeout(() => {
      this.busy = false;
      if (c.over) this.finishCombat();
      else this.render();
    }, 620);
  }

  showEvents(events) {
    for (const ev of events) {
      let anchor = null;
      if (ev.targetUid) anchor = this.root.querySelector(`[data-uid="${ev.targetUid}"]`);
      else anchor = this.root.querySelector('#hero-fig');
      if (!anchor || !ev.amount) continue;
      const el = document.createElement('div');
      el.className = `float-num ${ev.kind === 'block' ? 'block' : ev.kind === 'heal' ? 'heal' : 'dmg'}`;
      el.textContent = ev.kind === 'block' ? `+${ev.amount} Block`
        : ev.kind === 'heal' ? `+${ev.amount} HP` : `-${ev.amount}`;
      const r = anchor.getBoundingClientRect();
      el.style.left = `${r.left + r.width / 2 - 30 + (Math.random() * 36 - 18)}px`;
      el.style.top = `${r.top + 30}px`;
      el.style.position = 'fixed';
      document.body.appendChild(el);
      anchor.classList.add('hit');
      setTimeout(() => { el.remove(); anchor.classList.remove('hit'); }, 1080);
    }
  }

  /* ---------------- input ---------------- */
  bind() {
    const on = (sel, fn) => { const el = this.root.querySelector(sel); if (el) el.addEventListener('click', fn); };
    on('#start-btn', () => { sfx.select(); this.newRun(); });
    on('#again-btn', () => { this.seed = (Math.random() * 4294967296) >>> 0; this.newRun(); });
    on('#mute-btn', () => { sfx.toggleMute(); this.render(); });
    on('#end-turn', () => this.endPlayerTurn());
    on('#skip-reward', () => { sfx.select(); this.afterRoom(); });
    on('#rest-heal', () => {
      this.run.hp = Math.min(this.run.maxHp, this.run.hp + Math.round(this.run.maxHp * 0.3));
      sfx.heal(); this.toast = 'You rest. The embers mend you.'; this.afterRoom();
    });
    on('#rest-upgrade', () => {
      const pool = this.run.deck.filter((c) => !c.upgraded);
      const card = this.rng.pick(pool);
      card.upgraded = true;
      sfx.gold(); this.toast = `${cardName(card)} forged stronger`; this.afterRoom();
    });
    on('#shop-leave', () => this.afterRoom());
    on('#shop-remove', () => {
      const run = this.run;
      if (run.gold < this.shop.removePrice || this.shop.removed) return;
      const starters = run.deck.filter((c) => CARDS[c.id].rarity === 'starter');
      if (!starters.length) { this.toast = 'No starter cards left to burn'; this.render(); return; }
      const victim = this.rng.pick(starters);
      run.deck.splice(run.deck.indexOf(victim), 1);
      run.gold -= this.shop.removePrice;
      this.shop.removed = true;
      sfx.burn(); this.toast = `${cardName(victim)} burned from your deck`; this.render();
    });
    this.root.querySelectorAll('[data-node]').forEach((el) =>
      el.addEventListener('click', () => this.enterNode(this.run.map.byId[el.dataset.node])));
    this.root.querySelectorAll('[data-hand]').forEach((el) =>
      el.addEventListener('click', () => this.tryPlayCard(Number(el.dataset.hand))));
    this.root.querySelectorAll('[data-enemy]').forEach((el) =>
      el.addEventListener('click', () => {
        if (this.selectedCard >= 0) this.resolvePlay(this.selectedCard, Number(el.dataset.enemy));
      }));
    this.root.querySelectorAll('[data-reward]').forEach((el) =>
      el.addEventListener('click', () => {
        const card = this.reward.cards[Number(el.dataset.reward)];
        this.run.deck.push(card);
        sfx.gold(); this.toast = `${cardName(card)} added to your deck`;
        this.afterRoom();
      }));
    this.root.querySelectorAll('[data-shop]').forEach((el) =>
      el.addEventListener('click', () => {
        const item = this.shop.cards[Number(el.dataset.shop)];
        if (item.sold) return;
        if (this.run.gold < item.price) { this.toast = 'Not enough gold'; this.render(); return; }
        this.run.gold -= item.price;
        item.sold = true;
        this.run.deck.push(item.card);
        sfx.gold(); this.toast = `${cardName(item.card)} added to your deck`; this.render();
      }));
    this.root.querySelectorAll('[data-event]').forEach((el) =>
      el.addEventListener('click', () => this.applyEvent(this.event.choices[Number(el.dataset.event)])));
  }

  applyEvent(choice) {
    const run = this.run;
    const fx = {
      nothing: () => 'You walk on through the ash.',
      heal14: () => { run.hp = Math.min(run.maxHp, run.hp + 14); sfx.heal(); return 'Warmth mends you. +14 HP.'; },
      gold15: () => { run.gold += 15; sfx.gold(); return 'Caution pays. +15 gold.'; },
      shrineRelic: () => {
        run.gold -= 30;
        const id = rollRelic(this.rng, run);
        sfx.victory();
        return id ? `The coals flare: ${RELICS[id].name} is yours.` : 'The coals flare, but you own every relic already.';
      },
      upgradeRandom: () => {
        const pool = run.deck.filter((c) => !c.upgraded);
        if (!pool.length) return 'Every card already gleams.';
        const card = this.rng.pick(pool);
        card.upgraded = true; sfx.gold();
        return `The forge reforges ${cardName(card)}.`;
      },
      forgeHp: () => { run.gold -= 25; run.maxHp += 10; run.hp += 10; sfx.heal(); return 'Slag becomes sinew. +10 Max HP.'; },
      gamble: () => {
        if (this.rng.chance(0.5)) { run.gold += 70; sfx.gold(); return 'The bone card smiles. +70 gold!'; }
        run.hp = Math.max(1, run.hp - 9); sfx.hurt(); return 'The bone card bites. -9 HP.';
      },
    };
    this.toast = (fx[choice.apply] || fx.nothing)();
    this.afterRoom();
  }

  onKey(e) {
    const key = e.key.toLowerCase();
    if (key === 'm') { sfx.toggleMute(); this.render(); return; }
    if (this.screen === 'title' && (key === 'enter' || key === ' ')) { e.preventDefault(); this.newRun(); return; }
    if ((this.screen === 'victory' || this.screen === 'defeat') && key === 'enter') {
      this.seed = (Math.random() * 4294967296) >>> 0; this.newRun(); return;
    }
    if (this.screen === 'reward' && ['1', '2', '3'].includes(key)) {
      const card = this.reward.cards[Number(key) - 1];
      if (card) { this.run.deck.push(card); this.toast = `${cardName(card)} added to your deck`; this.afterRoom(); }
      return;
    }
    if (this.screen !== 'combat' || !this.combat) return;
    if (key >= '1' && key <= '9') this.tryPlayCard(Number(key) - 1);
    else if (key === 'e') this.endPlayerTurn();
    else if (key === 'escape') { this.selectedCard = -1; this.render(); }
    else if (key === 'arrowleft' || key === 'arrowright') {
      const living = livingEnemies(this.combat).length;
      if (living) {
        this.targetIndex = (this.targetIndex + (key === 'arrowright' ? 1 : -1) + living) % living;
        this.render();
      }
    } else if (key === 'enter' && this.selectedCard >= 0) {
      this.resolvePlay(this.selectedCard, this.targetIndex);
    }
  }

  /* ---------------- screenshot staging ----------------
     ?shot=title|map|combat|reward stages a real mid-run state from the seed
     (played forward with the same rules), then sets window.__shotReady. */
  stageShot(name) {
    if (name === 'title') { this.screen = 'title'; this.render(); return; }
    this.newRun();
    this.toast = '';
    if (name === 'map') {
      // walk two rooms so the road shows progress, then stop at the choice
      const first = openNodes(this.run)[1] || openNodes(this.run)[0];
      first.done = true; this.run.at = first.id; this.run.floor = 1;
      this.run.gold = 137; this.run.hp = 58;
      this.run.deck.push(makeCard('cinder_arc'), makeCard('iron_oath', true), makeCard('twin_fangs'));
      this.run.relics.push('ember_charm', 'war_drum');
      this.screen = 'map'; this.render(); return;
    }
    // combat / reward: a mid-run fight against two foes with a drafted deck
    const node = this.run.map.nodes.find((n) => n.row === 3 && n.type === 'battle')
      || this.run.map.nodes.find((n) => n.row === 3);
    node.type = 'battle';
    this.run.at = node.id; node.done = true; this.run.floor = 3;
    this.run.hp = 54; this.run.gold = 164;
    this.run.deck.push(makeCard('cinder_arc'), makeCard('twin_fangs'), makeCard('iron_oath'),
      makeCard('flame_wall'), makeCard('expose', true), makeCard('whirlwind'));
    this.run.relics.push('ember_charm', 'war_drum', 'scholar_lens');
    this.combat = createCombat(this.rng, this.run, node);
    // guarantee a readable two-enemy scene with statuses on show
    while (this.combat.enemies.length < 2) {
      const extra = createCombat(this.rng, this.run, { ...node, row: 4 }).enemies[0];
      if (extra.id !== this.combat.enemies[0].id) this.combat.enemies.push(extra);
    }
    const [a, b] = this.combat.enemies;
    a.hp = Math.round(a.maxHp * 0.62); a.burn = 3; a.vuln = 2;
    b.hp = Math.round(b.maxHp * 0.85); b.block = 8;
    this.combat.block = 9;
    this.combat.turn = 3;
    this.combat.log = `Turn 3 — the <b>${a.name}</b> is burning. Finish it before its intent lands.`;
    this.screen = 'combat';
    if (name === 'reward') {
      this.reward = { cards: rollRewards(this.rng, { type: 'elite' }), gold: 68, relicId: 'phoenix_feather' };
      if (!this.run.relics.includes('phoenix_feather')) this.run.relics.push('phoenix_feather');
      this.screen = 'reward';
    }
    this.render();
  }
}
