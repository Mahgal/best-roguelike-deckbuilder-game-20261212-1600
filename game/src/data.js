// EMBERFALL card, enemy and relic definitions. Every name and number is
// original to this game; pictures are the inline-SVG icons in icons.js.
//
// Card fields: id, name, cost, type (attack|skill|power), rarity,
// text (with {n} placeholders filled from the numbers), and an effect object
// the engine reads: dmg, hits, block, draw, energy, burn (damage over time on
// the target), vuln (target takes +50% attack damage), weak (target deals
// -25% attack damage), strength (permanent +attack damage this combat),
// heal, selfDmg, aoe, exhaust. `up` holds the upgraded numbers.

export const CARDS = {
  // ---- starting deck ----
  ember_strike: { name: 'Ember Strike', cost: 1, type: 'attack', rarity: 'starter',
    text: 'Deal {dmg} damage.', dmg: 6, up: { dmg: 9 } },
  ash_guard: { name: 'Ash Guard', cost: 1, type: 'skill', rarity: 'starter',
    text: 'Gain {block} Block.', block: 5, up: { block: 8 } },
  kindle: { name: 'Kindle', cost: 0, type: 'skill', rarity: 'starter',
    text: 'Apply {burn} <span class="kw">Burn</span>.', burn: 3, up: { burn: 5 } },
  // ---- common ----
  cinder_arc: { name: 'Cinder Arc', cost: 1, type: 'attack', rarity: 'common',
    text: 'Deal {dmg} damage. Apply {burn} <span class="kw">Burn</span>.', dmg: 5, burn: 2, up: { dmg: 7, burn: 3 } },
  twin_fangs: { name: 'Twin Fangs', cost: 1, type: 'attack', rarity: 'common',
    text: 'Deal {dmg} damage twice.', dmg: 4, hits: 2, up: { dmg: 5 } },
  stone_skin: { name: 'Stone Skin', cost: 1, type: 'skill', rarity: 'common',
    text: 'Gain {block} Block. Draw {draw} card.', block: 6, draw: 1, up: { block: 9 } },
  spark_step: { name: 'Spark Step', cost: 0, type: 'skill', rarity: 'common',
    text: 'Draw {draw} cards.', draw: 2, up: { draw: 3 } },
  heavy_swing: { name: 'Heavy Swing', cost: 2, type: 'attack', rarity: 'common',
    text: 'Deal {dmg} damage.', dmg: 14, up: { dmg: 19 } },
  smoke_veil: { name: 'Smoke Veil', cost: 1, type: 'skill', rarity: 'common',
    text: 'Gain {block} Block. Apply {weak} <span class="kw">Weak</span>.', block: 4, weak: 2, up: { block: 6, weak: 3 } },
  expose: { name: 'Expose', cost: 1, type: 'skill', rarity: 'common',
    text: 'Apply {vuln} <span class="kw">Vulnerable</span>. Draw {draw} card.', vuln: 2, draw: 1, up: { vuln: 3 } },
  ember_toss: { name: 'Ember Toss', cost: 0, type: 'attack', rarity: 'common',
    text: 'Deal {dmg} damage to ALL enemies.', dmg: 3, aoe: true, up: { dmg: 5 } },
  // ---- uncommon ----
  flame_wall: { name: 'Flame Wall', cost: 2, type: 'skill', rarity: 'uncommon',
    text: 'Gain {block} Block. Apply {burn} <span class="kw">Burn</span> to ALL enemies.', block: 11, burn: 2, aoe: true, up: { block: 15, burn: 3 } },
  blood_price: { name: 'Blood Price', cost: 0, type: 'skill', rarity: 'uncommon',
    text: 'Lose {selfDmg} HP. Gain {energy} Energy. Draw {draw} cards.', selfDmg: 3, energy: 2, draw: 2, up: { draw: 3 } },
  whirlwind: { name: 'Ash Whirlwind', cost: 2, type: 'attack', rarity: 'uncommon',
    text: 'Deal {dmg} damage to ALL enemies twice.', dmg: 5, hits: 2, aoe: true, up: { dmg: 7 } },
  iron_oath: { name: 'Iron Oath', cost: 1, type: 'power', rarity: 'uncommon',
    text: 'Gain {strength} <span class="kw">Strength</span>.', strength: 2, up: { strength: 3 } },
  second_wind: { name: 'Second Wind', cost: 1, type: 'skill', rarity: 'uncommon',
    text: 'Heal {heal} HP. Gain {block} Block.', heal: 5, block: 5, up: { heal: 8, block: 7 } },
  piercing_lance: { name: 'Piercing Lance', cost: 2, type: 'attack', rarity: 'uncommon',
    text: 'Deal {dmg} damage. Apply {vuln} <span class="kw">Vulnerable</span>.', dmg: 11, vuln: 2, up: { dmg: 15, vuln: 3 } },
  battle_rhythm: { name: 'Battle Rhythm', cost: 1, type: 'skill', rarity: 'uncommon',
    text: 'Gain {energy} Energy. Draw {draw} card.', energy: 1, draw: 1, up: { energy: 2 } },
  // ---- rare ----
  pyre_of_kings: { name: 'Pyre of Kings', cost: 3, type: 'attack', rarity: 'rare',
    text: 'Deal {dmg} damage to ALL enemies. Apply {burn} <span class="kw">Burn</span>.', dmg: 16, burn: 4, aoe: true, up: { dmg: 22, burn: 6 } },
  phoenix_heart: { name: 'Phoenix Heart', cost: 2, type: 'power', rarity: 'rare',
    text: 'Heal {heal} HP. Gain {strength} <span class="kw">Strength</span> and {block} Block.', heal: 8, strength: 2, block: 8, up: { heal: 12, strength: 3, block: 11 } },
  executioner: { name: 'Executioner', cost: 2, type: 'attack', rarity: 'rare',
    text: 'Deal {dmg} damage. Double if the target is <span class="kw">Burning</span>.', dmg: 13, burnDouble: true, up: { dmg: 17 } },
  time_ember: { name: 'Time Ember', cost: 1, type: 'skill', rarity: 'rare',
    text: 'Gain {energy} Energy. Draw {draw} cards. <span class="kw">Exhaust</span>.', energy: 2, draw: 3, exhaust: true, up: { cost: 0 } },
  fortress: { name: 'Living Fortress', cost: 2, type: 'skill', rarity: 'rare',
    text: 'Gain {block} Block.', block: 20, up: { block: 27 } },
};

export const STARTER_DECK = [
  'ember_strike', 'ember_strike', 'ember_strike', 'ember_strike',
  'ash_guard', 'ash_guard', 'ash_guard', 'ash_guard',
  'kindle', 'kindle',
];

export const REWARD_POOL = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== 'starter');

// Enemies: hp range, a colour for the painted figure, and a
// move cycle. Moves: attack (dmg, hits), defend (block), buff (strength),
// debuff (weak/vuln on the player), burn (burn on the player).
export const ENEMIES = {
  ash_imp: { name: 'Ash Imp', title: 'Cinder Thief', hue: '#ff7a4d', hp: [22, 27],
    moves: [{ kind: 'attack', dmg: 6 }, { kind: 'attack', dmg: 4, hits: 2 }, { kind: 'defend', block: 6 }] },
  soot_wolf: { name: 'Soot Wolf', title: 'Pack Hunter', hue: '#9db4c8', hp: [26, 32],
    moves: [{ kind: 'attack', dmg: 7 }, { kind: 'buff', strength: 2 }, { kind: 'attack', dmg: 5, hits: 2 }] },
  cinder_moth: { name: 'Cinder Moth', title: 'Winged Ember', hue: '#ffb347', hp: [18, 23],
    moves: [{ kind: 'burn', burn: 2 }, { kind: 'attack', dmg: 5 }, { kind: 'attack', dmg: 8 }] },
  slag_brute: { name: 'Slag Brute', title: 'Furnace Fist', hue: '#e5484d', hp: [40, 48],
    moves: [{ kind: 'attack', dmg: 11 }, { kind: 'defend', block: 10 }, { kind: 'attack', dmg: 7, hits: 2 }] },
  hex_adept: { name: 'Hex Adept', title: 'Ashen Oracle', hue: '#b388ff', hp: [28, 34],
    moves: [{ kind: 'debuff', weak: 2 }, { kind: 'attack', dmg: 8 }, { kind: 'buff', strength: 2 }, { kind: 'attack', dmg: 6, hits: 2 }] },
  rust_knight: { name: 'Rust Knight', title: 'Oathbreaker', hue: '#c8a06a', hp: [44, 52],
    moves: [{ kind: 'defend', block: 12 }, { kind: 'attack', dmg: 12 }, { kind: 'attack', dmg: 9 }, { kind: 'buff', strength: 3 }] },
  ember_wyrm: { name: 'Ember Wyrm', title: 'Elite — Hoard Keeper', hue: '#ff9435', hp: [62, 70], elite: true,
    moves: [{ kind: 'attack', dmg: 10, hits: 2 }, { kind: 'burn', burn: 3 }, { kind: 'attack', dmg: 16 }, { kind: 'defend', block: 14 }] },
  grave_colossus: { name: 'Grave Colossus', title: 'Elite — Tomb Warden', hue: '#8fd0c4', hp: [78, 88], elite: true,
    moves: [{ kind: 'attack', dmg: 15 }, { kind: 'defend', block: 16 }, { kind: 'buff', strength: 3 }, { kind: 'attack', dmg: 8, hits: 2 }] },
  ash_sovereign: { name: 'The Ash Sovereign', title: 'Final Boss — Keeper of the Pyre', hue: '#ffd27a', hp: [128, 128], boss: true,
    moves: [{ kind: 'attack', dmg: 13, hits: 2 }, { kind: 'burn', burn: 4 }, { kind: 'buff', strength: 3 },
            { kind: 'attack', dmg: 22 }, { kind: 'defend', block: 18 }, { kind: 'debuff', weak: 2, vuln: 2 }] },
};

export const RELICS = {
  ember_charm: { name: 'Ember Charm', text: 'Start each combat with 6 Block.' },
  war_drum: { name: 'War Drum', text: 'Start each combat with 1 Strength.' },
  gilded_pouch: { name: 'Gilded Pouch', text: 'Gain 40% more gold from battles.' },
  phoenix_feather: { name: 'Phoenix Feather', text: 'Heal 6 HP after each battle.' },
  scholar_lens: { name: 'Scholar Lens', text: 'Draw 1 extra card on the first turn of each combat.' },
  iron_heart: { name: 'Iron Heart', text: 'Gain 12 Max HP. Heal 12 HP now.' },
  storm_battery: { name: 'Storm Battery', text: 'Gain 1 Energy on the first turn of each combat.' },
  thorn_mail: { name: 'Thorn Mail', text: 'Attackers take 3 damage when they hit you.' },
};

export const EVENTS = [
  { id: 'shrine', title: 'The Ember Shrine',
    text: 'A shrine of banked coals hums in the ash. An offering bowl waits, blackened by a thousand prayers.',
    choices: [
      { label: 'Offer 30 gold', sub: 'The coals flare. Gain a relic.', need: (r) => r.gold >= 30, apply: 'shrineRelic' },
      { label: 'Warm your hands', sub: 'Heal 14 HP.', apply: 'heal14' },
      { label: 'Walk on', sub: 'The ash keeps its secrets.', apply: 'nothing' },
    ] },
  { id: 'forge', title: 'The Drowned Forge',
    text: 'A forge half-buried in slag still breathes. Its bellows sigh when you approach, eager for work.',
    choices: [
      { label: 'Reforge a card', sub: 'Upgrade a random card in your deck.', apply: 'upgradeRandom' },
      { label: 'Melt your purse', sub: 'Lose 25 gold. Gain 10 Max HP.', need: (r) => r.gold >= 25, apply: 'forgeHp' },
      { label: 'Walk on', sub: 'Leave the bellows sighing.', apply: 'nothing' },
    ] },
  { id: 'gambler', title: 'The Ash Gambler',
    text: 'A grinning figure shuffles a deck of bone cards. “One draw, traveller. The ash decides.”',
    choices: [
      { label: 'Draw a bone card', sub: '50%: gain 70 gold. 50%: lose 9 HP.', apply: 'gamble' },
      { label: 'Refuse the game', sub: 'Gain 15 gold for your caution.', apply: 'gold15' },
    ] },
];
