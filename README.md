# Floe Radio · Curling Club

[![make.fun curling bounty](https://make.fun/badge/best-curling-game-20261228-2125.svg)](https://make.fun/bounty/best-curling-game-20261228-2125)
[![Rank](https://make.fun/badge/best-curling-game-20261228-2125/108-l/floe-radio/rank.svg)](https://make.fun/bounty/best-curling-game-20261228-2125/leaderboard)
[![Reward](https://make.fun/badge/best-curling-game-20261228-2125/108-l/floe-radio/reward.svg)](https://make.fun/bounty/best-curling-game-20261228-2125)

One rock left. The Foxes trail by one and need a second stone closer than the Owls. Let it bend past the guard, then brush just enough to reach the red ring. Floe Radio is an original short-format curling game set on a frozen harbour, with a tiny play-by-play booth at the edge of the sheet.

## Play locally

Run `node serve.mjs` from this directory with Node 22.18 or later. Open the loopback URL it prints in desktop Chrome. Any static server rooted at `game/` also works. The game needs no install, build, external files or internet connection.

Press **M** to start a full three-end match against a club or pro skip, share a keyboard with a friend, take a draw drill or pick a late-end challenge. Choose the first hammer in the match menu. By default the computer throws last in the opening end of a solo match. Pick Foxes to take the hammer yourself.

| Action | Input |
| --- | --- |
| Call a draw or a hit | Click empty ice or a stone. Drag to refine. |
| Set line and weight | Arrow keys. Hold Shift for fine changes. Scroll the wheel for weight. |
| Call guard, tee or takeout weight | G, D or T |
| Change the handle | Q and E adjust rotation. X straightens. |
| Open the skip’s board | B. Click the long view to place a distant guard. |
| Throw, then sweep | Press Space and release. Hold Space again or hold the mouse on the ice. |
| Speed up a delivery | Hold F. |
| Replay | R. Space pauses, arrows seek and Shift + arrows step. Escape returns. |
| Help, sound, match menu | H, S, M. Escape closes a panel. Tab and Enter navigate buttons. |

## House rules

Four stones a side per end. The team with the hammer throws last. Count only stones touching the house that are nearer than the opposing side’s closest stone. Equal closest distances blank the end. The non-scoring team has the next hammer, and a blank keeps it. A tie after the third end adds another end.

During the first three deliveries, knocking an opposing guard out restores the previous position and burns the shooter. Rocks that touch the boards or pass completely beyond the back line are out. A delivered stone must clear the hog line unless it made contact. The sheet is shortened for quick desktop play.

## How the ice works

One fixed 120 Hz simulation drives the aiming aid, computer skip and live play. Weight is measured in metres relative to tee depth on an unobstructed line. Curl develops as a stone loses speed. Sweeping reduces drag and the grip that produces curl. Equal-mass collision impulses transfer motion through chains of stones. A replay keeps the actual shot frames and a no-sweep reference.

The harbour, team emblems, granite, players and booth are original Canvas drawings. Web Audio synthesizes the sliding, brushing and impact sounds after user interaction. There is no external art, music, analytics or game engine.

## Verification

Run `node --test tests/*.test.mjs` for physics, scoring, puzzle solutions, AI and match regression tests. Set `FLOE_MATCHES` to increase the number of simulated matches. With an empty `MAKEFUN_OUTPUT_DIR`, run `node main.ts` to produce the static game, screenshots and canonical dossier. The MIT-licensed make.fun kit supplies the unchanged `vendor/makefun-game.ts`. The game, tests, local server and hand-in entrypoint were written for this competition.
