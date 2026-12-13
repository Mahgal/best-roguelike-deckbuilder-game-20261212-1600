// Original inline-SVG icon set (48x48 viewBox, stroke style). No image files,
// no emoji fonts, no network: every picture in the game is drawn from these
// paths plus CSS gradients.
const P = {
  sword: '<path d="M36 4 L44 4 L44 12 L20 36 L12 28 Z"/><path d="M12 28 L6 34 M10 38 L16 32 M6 42 L10 38"/>',
  shield: '<path d="M24 4 L40 10 V24 C40 34 33 41 24 45 C15 41 8 34 8 24 V10 Z"/><path d="M24 12 V38 M15 16 H33"/>',
  flame: '<path d="M24 3 C28 12 38 17 38 29 a14 14 0 1 1 -28 0 C10 19 18 14 20 7 C22 11 24 12 26 12 C25 8 24 5 24 3 Z"/>',
  arc: '<path d="M8 38 A20 20 0 0 1 40 10"/><path d="M40 4 V14 H30"/><circle cx="12" cy="40" r="3.5"/>',
  fangs: '<path d="M12 6 L20 34 L24 14 L28 34 L36 6 L24 20 Z"/>',
  stone: '<path d="M10 36 L8 20 L20 8 H34 L42 20 L38 36 Z"/><path d="M8 20 H42 M20 8 L24 20 L38 36"/>',
  spark: '<path d="M24 4 L28 19 L43 24 L28 29 L24 44 L20 29 L5 24 L20 19 Z"/>',
  axe: '<path d="M30 6 C40 10 44 20 42 30 L28 26 C26 18 27 11 30 6 Z"/><path d="M28 24 L10 42"/>',
  smoke: '<path d="M12 38 a8 8 0 1 1 4-15 a10 10 0 0 1 18-3 a8 8 0 1 1 2 18 Z"/><path d="M16 30 h16"/>',
  target: '<circle cx="24" cy="24" r="17"/><circle cx="24" cy="24" r="10"/><circle cx="24" cy="24" r="3.5"/>',
  meteor: '<circle cx="31" cy="31" r="10"/><path d="M24 24 L6 6 M30 18 L16 4 M18 30 L4 16"/>',
  wall: '<path d="M6 42 V14 H16 V8 H24 V14 H32 V8 H42 V42 Z"/><path d="M6 24 H42 M16 24 V34 M32 24 V34 M24 14 V24"/>',
  drop: '<path d="M24 4 C30 14 38 21 38 30 a14 14 0 1 1 -28 0 C10 21 18 14 24 4 Z"/>',
  whirl: '<path d="M10 14 H34 a7 7 0 1 0 -7-7 M6 26 H40 a7 7 0 1 1 -7 7 M14 38 H30"/>',
  hammer: '<path d="M14 8 H34 L38 18 H24 L20 26 H12 L16 16 Z"/><path d="M20 26 L14 42"/>',
  leaf: '<path d="M40 8 C24 8 10 20 9 38 C27 37 40 24 40 8 Z"/><path d="M9 38 C16 28 26 18 38 11"/>',
  lance: '<path d="M24 3 L29 16 L24 13 L19 16 Z"/><path d="M24 13 V42 M16 34 H32"/>',
  drum: '<ellipse cx="24" cy="14" rx="15" ry="6"/><path d="M9 14 V34 a15 6 0 0 0 30 0 V14 M9 24 l15 8 l15-8"/>',
  crown: '<path d="M7 36 L4 14 L17 24 L24 9 L31 24 L44 14 L41 36 Z"/><path d="M9 42 H39"/>',
  bird: '<path d="M6 34 C14 34 20 28 22 20 L14 12 C20 12 26 15 30 20 L42 14 L34 26 C36 36 28 43 18 42 L22 36 L12 40 Z"/><circle cx="29" cy="21" r="1.8"/>',
  skull: '<path d="M24 5 a15 14 0 0 1 15 14 c0 7-4 10-7 12 v7 H16 v-7 c-3-2-7-5-7-12 A15 14 0 0 1 24 5 Z"/><circle cx="18" cy="24" r="3.4"/><circle cx="30" cy="24" r="3.4"/><path d="M21 38 v-5 M27 38 v-5"/>',
  hourglass: '<path d="M13 5 H35 M13 43 H35 M16 5 C16 16 32 16 32 24 C32 32 16 32 16 43 M32 5 C32 16 16 16 16 24 C16 32 32 32 32 43"/>',
  castle: '<path d="M8 43 V16 H14 V10 H20 V16 H28 V10 H34 V16 H40 V43 Z"/><path d="M20 43 V32 a4 4 0 0 1 8 0 V43"/>',
  imp: '<path d="M10 6 C12 14 16 17 20 18 M38 6 C36 14 32 17 28 18"/><circle cx="24" cy="28" r="14"/><circle cx="19" cy="26" r="1.8"/><circle cx="29" cy="26" r="1.8"/><path d="M17 35 L21 31 L24 36 L27 31 L31 35"/>',
  wolf: '<path d="M10 8 L20 16 H30 L40 6 L38 22 L30 40 H20 L12 24 Z"/><circle cx="20" cy="24" r="1.8"/><circle cx="30" cy="24" r="1.8"/><path d="M21 36 L25 32 L29 36"/>',
  moth: '<path d="M24 16 C14 4 4 8 6 18 C7 26 16 27 23 24 M24 16 C34 4 44 8 42 18 C41 26 32 27 25 24"/><path d="M24 16 V40 M18 42 L24 36 L30 42"/><path d="M20 12 L14 5 M28 12 L34 5"/>',
  brute: '<circle cx="24" cy="22" r="15"/><path d="M9 18 L4 10 M39 18 L44 10"/><circle cx="18" cy="21" r="2"/><circle cx="30" cy="21" r="2"/><path d="M15 32 H33 M19 32 v5 M29 32 v5"/>',
  wizard: '<path d="M24 3 L36 26 H12 Z"/><path d="M6 30 H42"/><path d="M16 34 C16 40 20 44 24 44 C28 44 32 40 32 34"/><circle cx="24" cy="20" r="2"/>',
  knight: '<path d="M13 42 V20 a11 12 0 0 1 22 0 V42 Z"/><path d="M13 28 H35 M24 8 V20"/><path d="M18 34 h4 M26 34 h4"/>',
  wyrm: '<path d="M8 40 C8 26 18 30 22 20 C25 12 34 8 42 12 L36 18 C40 20 42 24 41 28 C32 24 26 28 26 36 L32 42 H14 Z"/><circle cx="35" cy="15" r="1.8"/>',
  colossus: '<path d="M14 43 L12 18 L24 7 L36 18 L34 43 Z"/><circle cx="19" cy="22" r="2"/><circle cx="29" cy="22" r="2"/><path d="M18 33 H30 M12 28 L5 36 M36 28 L43 36"/>',
  eye: '<path d="M4 24 C12 12 20 8 24 8 C28 8 36 12 44 24 C36 36 28 40 24 40 C20 40 12 36 4 24 Z"/><circle cx="24" cy="24" r="7"/>',
  pouch: '<path d="M17 10 H31 L29 17 C36 21 39 27 38 34 a14 10 0 0 1 -28 0 C9 27 12 21 19 17 Z"/><path d="M18 10 L24 4 L30 10"/>',
  feather: '<path d="M40 6 C26 8 14 20 11 36 L7 43 L14 39 C30 36 40 22 40 6 Z"/><path d="M11 36 C18 26 28 16 38 9"/>',
  lens: '<circle cx="21" cy="21" r="13"/><path d="M31 31 L43 43"/>',
  heart: '<path d="M24 42 C10 32 6 24 6 16 a9 9 0 0 1 18-3 a9 9 0 0 1 18 3 C42 24 38 32 24 42 Z"/>',
  battery: '<rect x="7" y="15" width="30" height="18" rx="3"/><path d="M41 21 v6 M24 19 L19 26 H24 L21 31"/>',
  thorn: '<path d="M24 44 V14"/><path d="M24 26 L12 16 M24 20 L36 10 M24 34 L13 28 M24 30 L35 24"/><path d="M18 44 h12"/>',
  campfire: '<path d="M10 40 L38 32 M10 32 L38 40"/><path d="M24 6 C27 12 33 15 33 22 a9 9 0 1 1 -18 0 C15 16 20 13 21 9 C22 12 24 13 25 13 C24 10 24 8 24 6 Z"/>',
  shop: '<path d="M8 18 L12 7 H36 L40 18 a6 6 0 0 1 -12 0 a6 6 0 0 1 -8 0 a6 6 0 0 1 -8 0 Z"/><path d="M11 27 V41 H37 V27 M19 41 V31 H29 V41"/>',
  question: '<path d="M17 17 a8 8 0 1 1 11 7 c-3 1.4-4 3-4 7"/><circle cx="24" cy="39" r="1.8"/>',
  coin: '<circle cx="24" cy="24" r="16"/><path d="M24 14 v20 M30 18 c-2-2-10-2-10 3 c0 6 11 3 11 8 c0 5-9 5-11 2"/>',
  deck: '<rect x="13" y="7" width="24" height="34" rx="3"/><path d="M8 12 V38 a3 3 0 0 0 3 3"/>',
  grave: '<path d="M13 43 V18 a11 11 0 0 1 22 0 V43 Z"/><path d="M24 16 v12 M18 21 h12"/>',
  shrine: '<path d="M6 12 H42 M10 12 V20 M38 12 V20 M8 20 H40 M14 20 V42 M34 20 V42 M8 42 H40"/>',
  dice: '<rect x="9" y="9" width="30" height="30" rx="6"/><circle cx="17" cy="17" r="2.4"/><circle cx="31" cy="17" r="2.4"/><circle cx="24" cy="24" r="2.4"/><circle cx="17" cy="31" r="2.4"/><circle cx="31" cy="31" r="2.4"/>',
  up: '<path d="M24 40 V10 M13 20 L24 8 L35 20"/>',
  curse: '<path d="M24 6 a18 18 0 1 0 18 18 a14 14 0 1 1 -18-18 Z"/>',
  bolt: '<path d="M27 4 L12 27 H22 L19 44 L37 19 H26 Z"/>',
  check: '<path d="M8 26 L19 37 L40 12"/>',
  sound: '<path d="M8 19 v10 h7 l11 9 V10 L15 19 Z"/><path d="M31 17 a9 9 0 0 1 0 14 M35 13 a15 15 0 0 1 0 22"/>',
  mute: '<path d="M8 19 v10 h7 l11 9 V10 L15 19 Z"/><path d="M32 19 L42 29 M42 19 L32 29"/>',
  book: '<path d="M12 6 H38 V42 H12 Z"/><path d="M12 6 a4 4 0 0 0 -4 4 v28 a4 4 0 0 1 4 4 M17 15 h14 M17 22 h14"/>',
};

export function icon(name, size = 30, color = 'currentColor', width = 2.6) {
  const body = P[name] || P.spark;
  return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}

/** Card id -> icon name. */
export const CARD_ICON = {
  ember_strike: 'sword', ash_guard: 'shield', kindle: 'flame',
  cinder_arc: 'arc', twin_fangs: 'fangs', stone_skin: 'stone', spark_step: 'spark',
  heavy_swing: 'axe', smoke_veil: 'smoke', expose: 'target', ember_toss: 'meteor',
  flame_wall: 'wall', blood_price: 'drop', whirlwind: 'whirl', iron_oath: 'hammer',
  second_wind: 'leaf', piercing_lance: 'lance', battle_rhythm: 'drum',
  pyre_of_kings: 'crown', phoenix_heart: 'bird', executioner: 'skull',
  time_ember: 'hourglass', fortress: 'castle',
};
export const ENEMY_ICON = {
  ash_imp: 'imp', soot_wolf: 'wolf', cinder_moth: 'moth', slag_brute: 'brute',
  hex_adept: 'wizard', rust_knight: 'knight', ember_wyrm: 'wyrm',
  grave_colossus: 'colossus', ash_sovereign: 'crown',
};
export const RELIC_ICON = {
  ember_charm: 'eye', war_drum: 'drum', gilded_pouch: 'pouch', phoenix_feather: 'feather',
  scholar_lens: 'lens', iron_heart: 'heart', storm_battery: 'battery', thorn_mail: 'thorn',
};
export const NODE_ICON = {
  battle: 'sword', elite: 'skull', rest: 'campfire', shop: 'shop', event: 'question', boss: 'crown',
};
export const EVENT_ICON = { shrine: 'shrine', forge: 'hammer', gambler: 'dice' };

/** The hero: a hooded ember-knight, drawn as layered SVG shapes. */
export function heroFigure(size = 230) {
  return `<svg width="${size}" height="${size * 1.12}" viewBox="0 0 200 224" aria-hidden="true">
    <defs>
      <linearGradient id="cloak" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#4a2440"/><stop offset=".55" stop-color="#2c1730"/><stop offset="1" stop-color="#160a1c"/>
      </linearGradient>
      <linearGradient id="blade" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#ffe9c4"/><stop offset=".5" stop-color="#ffb347"/><stop offset="1" stop-color="#ff7a28"/>
      </linearGradient>
    </defs>
    <path d="M100 18 C70 18 56 48 58 82 L44 208 L74 196 L86 212 L100 198 L114 212 L126 196 L156 208 L142 82 C144 48 130 18 100 18 Z" fill="url(#cloak)" stroke="#8a5a7a" stroke-width="2"/>
    <path d="M100 30 C82 30 72 48 74 68 C76 88 86 100 100 100 C114 100 124 88 126 68 C128 48 118 30 100 30 Z" fill="#1a0f14"/>
    <circle cx="88" cy="66" r="4.5" fill="#ffb347"/><circle cx="112" cy="66" r="4.5" fill="#ffb347"/>
    <path d="M84 88 C92 94 108 94 116 88" stroke="#ff8a3c" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <path d="M74 104 L126 104 L118 150 L82 150 Z" fill="#3a2036" stroke="#a06a8a" stroke-width="1.6"/>
    <circle cx="100" cy="124" r="11" fill="none" stroke="#ffb347" stroke-width="2.4"/>
    <path d="M100 114 C103 120 107 122 107 128 a7 7 0 1 1 -14 0 C93 122 97 120 100 114 Z" fill="#ff8a3c"/>
    <path d="M138 96 L188 30 L196 36 L152 108 Z" fill="url(#blade)" stroke="#ffe1ae" stroke-width="1.6"/>
    <path d="M132 112 L150 92" stroke="#5d3a1a" stroke-width="7" stroke-linecap="round"/>
    <circle cx="130" cy="116" r="6" fill="#f5c542"/>
    <path d="M58 110 C44 130 40 156 46 182 L62 176 C58 152 60 130 68 116 Z" fill="#241226"/>
  </svg>`;
}

/** An enemy: a looming silhouette in its own hue with glowing eyes and its icon. */
export function enemyFigure(enemy, size = 230) {
  const big = enemy.boss ? 1.22 : enemy.elite ? 1.1 : 1;
  const s = Math.round(size * big);
  return `<svg width="${s}" height="${s * 1.08}" viewBox="0 0 200 216" aria-hidden="true">
    <defs>
      <radialGradient id="eg-${enemy.uid}" cx=".5" cy=".34" r=".85">
        <stop offset="0" stop-color="${enemy.hue}" stop-opacity=".85"/>
        <stop offset=".55" stop-color="#2a1410" stop-opacity=".96"/>
        <stop offset="1" stop-color="#120806"/>
      </radialGradient>
    </defs>
    <path d="M100 14 C58 14 36 52 40 96 L26 200 L58 188 L74 204 L100 190 L126 204 L142 188 L174 200 L160 96 C164 52 142 14 100 14 Z"
      fill="url(#eg-${enemy.uid})" stroke="${enemy.hue}" stroke-width="2.4"/>
    <path d="M52 44 L30 12 L66 30 M148 44 L170 12 L134 30" fill="none" stroke="${enemy.hue}" stroke-width="6" stroke-linecap="round"/>
    <circle cx="78" cy="82" r="7" fill="#ffe9c4"/><circle cx="122" cy="82" r="7" fill="#ffe9c4"/>
    <circle cx="78" cy="82" r="3" fill="#c62f35"/><circle cx="122" cy="82" r="3" fill="#c62f35"/>
    <path d="M72 122 L84 110 L94 124 L104 110 L114 124 L126 112" fill="none" stroke="#ffe9c4" stroke-width="4" stroke-linejoin="round"/>
    <g transform="translate(76,138) scale(1.0)" stroke="${enemy.hue}" fill="none" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${P[ENEMY_ICON[enemy.id]] || ''}</g>
  </svg>`;
}
