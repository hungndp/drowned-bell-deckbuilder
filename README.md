# The Drowned Bell — 72 cards, 3 heroes, 27 foes, 32 relics, 22 events, 3 acts, pitch-sequence Tolls

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/hungndp/drowned-bell-deckbuilder/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/hungndp/drowned-bell-deckbuilder/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

A complete roguelike deckbuilder in a flooded bell-tower, built for the make.fun
"best roguelike deckbuilder game" bounty. Static files, no build step, no network:
serve `game/` with any static server (or `node serve.ts`) and play in desktop Chrome.

## The signature mechanic: pitch-sequence Tolls

Every card has a **pitch** — ♪ Low, ♪ Mid or ♪ High. Play three cards in a rising
(Low → Mid → High) or falling (High → Mid → Low) scale in one turn and the Drowned
Bell rings a **Toll**: Mara the Belldiver blasts all foes and gains Block, Ivo the
Wreckwright gains Block and Strength, Sable the Lantern Nun poisons everyone and
draws. Cards even sound their pitch (synthesized WebAudio), so a Toll sequence is
something you hear building. The bell meter above the arena always shows the
sequence so far and which note rings next — deckbuilding becomes composing:
a pitch-balanced deck rings, a lopsided deck hums one note forever.

## What's in the tower (counted)

- **72 named cards** (9 starters, 27 common, 24 uncommon, 12 rare; attacks, skills
  and powers; every card upgradeable, removable, and pitch-tagged)
- **3 playable heroes** with distinct decks, HP and Toll effects
- **27 enemy types** across 3 acts (18 normal, 6 elites, 3 bosses), each with a
  telegraphed intent pattern (ATTACK / BLOCK / BUFF / HEX / POISON / MEND)
- **3 acts, 84+ branching map rooms** (battles, elites, events, shops, rests,
  treasure, boss) — seeded, so the same seed is the same tower
- **32 relics** with wired passive hooks, **22 events** with real choices,
  **12 potions**, **16 achievements**, run history and score
- Status effects (Block, Strength, Poison, Weak, Vulnerable), card rewards and
  skipping, shops with card removal, rest-site healing/upgrading, save/continue
  between rooms, settings (sound, screen shake), keyboard play (1–5, Space, D, Esc)
- All art is generated SVG, all sound is synthesized — zero asset files, offline.
  Card art carries an effect-family glyph (strike, multi-hit, poison, hex, block,
  heal, draw, energy, Toll power…) derived from the card's own effect table, and
  a hand card whose pitch would ring the Toll right now glows brass

## Layout

- `game/index.html` — page shell; `game/css/deckbuilder.css` — the whole look
- `game/src/catalog-cards.js` — the 72 cards and their pitch/effect tables
- `game/src/catalog-world.js` — heroes, foes, relics, events, potions, achievements
- `game/src/engine-run.js` — seeded RNG, map generation, rewards, shop, saves
- `game/src/engine-combat.js` — turn combat, intents, statuses, the Toll sequence
- `game/src/render-screens.js` — every screen, card/enemy SVG art, bell meter
- `game/src/audio-synth.js` — WebAudio pitches and the bell itself
- `game/src/main.js` — input, screen flow, achievements, screenshot staging
- `main.ts` — hands `game/` + `screenshots/` in and writes `dossier.json`
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

## Run it

```sh
node serve.ts            # play at http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # build the dossier
```

MIT licensed. Original names, art, sounds and writing throughout.
