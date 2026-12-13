# EMBERFALL — The Ashen Deck

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Mahgal/best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Mahgal/best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

Bounty: https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600

A complete, original **roguelike deckbuilder** that runs offline in a desktop
browser from static files. Entry for the make.fun competition
`best-roguelike-deckbuilder-game-20261212-1600`.

The world burned. You are the Ember Knight, carrying the last deck of
ember-cards up a nine-floor pyre. Fight ash-beasts turn by turn, read the
**intent badge** above each enemy to plan your block, draft a stronger deck
after every battle, and face **The Ash Sovereign** at the top. Die, and the
ash reshuffles: new rooms, new foes, a new hand.

## The run

- **Map** — a branching road of nine floors: battles, elites (relic drops),
  campfires (heal or forge an upgrade), a cinder merchant, omen events, and
  the boss. You choose the route; the deck you build must survive it.
- **Combat** — 3 energy a turn, a hand of 5, draw/discard piles, Block that
  expires, and statuses that compound: **Burn** (damage over time),
  **Vulnerable** (+50% attack damage taken), **Weak** (−25% dealt),
  **Strength** (permanent +damage). Enemies telegraph every move.
- **Deckbuilding** — 23 original cards across common/uncommon/rare, each with
  an upgraded form; draft 1 of 3 after each win (or skip to stay lean), buy
  and burn cards at the shop, forge upgrades at campfires.
- **Relics** — 8 run-shaping artifacts from elites, shrines and the merchant
  road: starting Block, extra draw, thorns, gold, a phoenix feather…

## Controls

| Input | Action |
|---|---|
| Click a card | Play it (click an enemy to aim targeted cards) |
| `1`–`9` | Play the card in that hand slot |
| `←` / `→` + `Enter` | Choose target, confirm |
| `E` | End turn |
| `Esc` | Cancel targeting |
| `M` | Toggle sound |

## Play it

No build step, no network requests, no external assets — every picture is an
inline SVG and every sound is synthesized with WebAudio.

```sh
node serve.ts            # serves game/ on http://localhost:8080
```

Or open `game/index.html` through any static file server. `?seed=N` deals a
fixed run; `?shot=title|map|combat|reward&seed=N` stages the screenshot
scenes.

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
to the output directory and writes `dossier.json` with the vendored
make.fun library in `vendor/makefun-game.ts` (copied from the kit unchanged).
The output is a pure function of the source files: two runs produce identical
bytes.

## Layout

- `game/index.html`, `game/style.css` — page shell and the ember-lit theme
- `game/src/data.js` — cards, enemies, relics, events (all original)
- `game/src/engine.js` — seeded RNG, map generation, combat rules (DOM-free)
- `game/src/ui.js` — screens, input, screenshot staging
- `game/src/icons.js` — the inline-SVG icon set and character figures
- `game/src/audio.js` — WebAudio synth sound effects
- `screenshots/` — four real renders of the game (combat, map, reward, title)
- `serve.ts`, `shots.json` — local server and screenshot scene list

MIT licensed. Built for make.fun.
