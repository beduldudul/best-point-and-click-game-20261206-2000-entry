# The Keeper's Last Light

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js 22+](https://img.shields.io/badge/Node.js-22%2B-brightgreen.svg)](https://nodejs.org)
[![Plays offline](https://img.shields.io/badge/plays-offline%20in%20Chrome-blue.svg)](game/index.html)

A complete, original point-and-click mystery game, built for make.fun's
**best-point-and-click-game-20261206-2000** bounty. It runs offline in a
desktop browser from its own static files — no network request, no build
step, no library.

## The story

Storm night, 1897. Inspector Mara Voss climbs the rock to find why the
lighthouse went dark. Inside the keeper's cottage, old Elias Crowe is
waiting — and the great lamp is dead: its wick burned clean through, its
oil gone. One room, one puzzle chain, one light to bring back.

## How to play

- **Click** the keeper to talk — he remembers everything you have done,
  and his lines change as the puzzle moves.
- **Click** the sea-chest, the great lamp, the storm window, the logbook
  and the coast chart to examine them.
- **Click an object in your satchel** (Brass Key, Oil Can), then click
  where to use it. Mara walks over and uses it the moment she arrives.
- Solve the chain — key, wick, oil, spark — and the light comes back.

## The puzzle chain

1. Talk to Elias: the spare wick is in the locked sea-chest, and the lamp
   is bone dry.
2. Use the **Brass Key** on the sea-chest — the wick goes into the burner.
3. Use the **Oil Can** on the great lamp — the reservoir fills.
4. Click the great lamp once more to strike it. The beam sweeps the black
   water, and the ships are safe.

## Play it

Open `game/index.html` in desktop Chrome. Or serve the folder with any
static server (`node serve.ts` if you add one) and open it at
http://localhost:8080.

## Layout

- `game/index.html` — the page; classic scripts, so it also opens from
  `file://`.
- `game/src/config.js` — canvas size, palette, hotspot rectangles.
- `game/src/state.js` — the whole game state, and how to make a fresh one.
- `game/src/dialogue.js` — every line, and what the keeper remembers.
- `game/src/puzzle.js` — the one puzzle chain.
- `game/src/render.js` — the painted cottage, drawn fresh every frame.
- `game/src/input.js` — mouse and touch: hover, walk, use.
- `game/src/audio.js` — the game's own sounds, made with Web Audio.
- `game/src/shots.js` — the four staged screenshot scenes.
- `game/src/main.js` — boot and the frame loop.
- `main.ts` — the entry program: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with `vendor/makefun-game.ts`.
- `screenshots/` — four real renders of the game's own code.

## License

MIT — see `LICENSE`.
