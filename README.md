# Twin Lanterns — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/xnightgarap-95jp/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/xnightgarap-95jp/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

Two pictures, almost the same. Twin Lanterns is a complete spot-the-difference
game that plays offline in a desktop browser from its own static files — no
network request, no library, no build step.

## How to play

Serve the game folder and open it:

```sh
node serve.ts
# then open the printed address
```

- **Click** a difference in either picture to mark it. Found differences get a
  ring on both pictures, and the big counter at the top tracks how many remain.
- **Arrow keys + Enter** move a reticle (shown on both pictures) and mark it,
  so the whole hunt works without a mouse. Hold Shift for bigger steps.
- **H** spends a hint: a dashed circle shows the neighbourhood, never the
  exact spot, and costs 10 seconds. Hints are limited per scene.
- A **misclick** costs 5 seconds and breaks your streak. Consecutive finds
  build a streak bonus, and finishing with time to spare adds a time bonus.
- **P** pauses, **R** restarts the scene, **1–3** jump between scenes.

## The scenes

| Scene | Differences | Time | Hints |
| --- | ---: | ---: | ---: |
| Harbour Dusk — boats, houses and a lighthouse on the quay | 7 | 3:00 | 3 |
| The Glasshouse — ferns, jars, butterflies and one snail | 10 | 3:30 | 3 |
| Night Market — lanterns over the stalls | 12 | 4:00 | 2 |

Every scene is drawn procedurally on canvas from a list of hand-placed items;
the right-hand picture applies a small set of changes (a colour, a flip, a
missing bird, an extra fish) to that same list, so the two pictures can never
drift apart by accident. Sounds are synthesized with WebAudio — the find chime
climbs in pitch with your streak.

## Source layout

- `game/src/scenes.js` — the three scenes as item lists
- `game/src/differences.js` — the differences, and how the right panel is built
- `game/src/render-scene.js` — drawing one picture panel
- `game/src/render-hud.js` — counter, timer, markers, hint circle, cards
- `game/src/state.js` — rules: scoring, streaks, hints, misclick penalty
- `game/src/input.js` — mouse and keyboard
- `game/src/audio.js` — WebAudio synth (no audio files)
- `game/src/shots.js` — screenshot staging behind `?shot=`
- `game/src/layout.js` — where the panels sit on the stage
- `game/src/main.js` — boot and the render loop
- `main.ts` — hands the entry in: copies `game/` and `screenshots/` to the
  output and writes `dossier.json` with the vendored make.fun library

## License

MIT — see [LICENSE](LICENSE).
