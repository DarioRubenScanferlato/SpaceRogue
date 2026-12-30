---
id: T277
title: Propose a cockpit style control panel
epic: E9
kind: build
status: todo
depends_on: []
version: beta
---

## Review brief

Four proposals for making the controls feel like your ship's cockpit. Each is shown under a real fight and in the ship panel, with two reactors and six powered modules. They are drawn mock-ups: the game has not changed. You can take single pieces.

**Recommendation: A, the console, built one piece at a time.** It reads as a cockpit at a glance, every number sits on dark glass, and its first piece is small.

### A. Console

One metal dashboard: reactor dials on the left, a switch row for each module, the enemy on a target scope, and a helm corner with a big Pause button.

- **Pieces:** 1. the metal deck and dark wells behind today's layout (suggested first). 2. Reactor dials. 3. Module rows with lamps. 4. The target scope. 5. The helm corner: Pause, speed keys and a guarded Escape.
- **Cost:** medium. Small for piece 1.
- **Readability:** good. The pale metal pulls a little attention from the fight and may need darkening.

![A, console: in a fight](../../design/pictures/t277-a-console-fight.png)

![A, console: in the ship panel](../../design/pictures/t277-a-console-panel.png)

### B. Canopy

Window struts around the fight and today's layout sunk into dark inset panels.

- **Pieces:** 1. inset panels (suggested first). 2. Window struts. 3. The bottom sill. 4. The same skin on the ship panel.
- **Cost:** small. Nothing moves.
- **Readability:** best, since it is today's layout. It feels least like a new cockpit.

![B, canopy: in a fight](../../design/pictures/t277-b-canopy-fight.png)

![B, canopy: in the ship panel](../../design/pictures/t277-b-canopy-panel.png)

### C. Engineering rack

Reactors as glass tanks, modules as drawers with flip switches, and the enemy on a printed report.

- **Pieces:** 1. reactor tanks (suggested first). 2. Module drawers. 3. Flip switches. 4. The enemy report. 5. The key row.
- **Cost:** medium to large.
- **Readability:** the tanks show stored energy very clearly. The pale report is the brightest thing on screen, and switches read slower than cells.

![C, engineering rack: in a fight](../../design/pictures/t277-c-rack-fight.png)

![C, engineering rack: in the ship panel](../../design/pictures/t277-c-rack-panel.png)

### D. Schematic

A blueprint of your ship with each module's control on it, and power lines from the reactors.

- **Pieces:** 1. reactor cores and power lines in the ship panel only (suggested first). 2. Module cards placed as on your deck. 3. The same board in a fight. 4. The enemy column.
- **Cost:** large. Cards must be placed for every hull and module count.
- **Readability:** shows which reactor feeds what better than anything else. With many modules the cards crowd and the lines cross.

![D, schematic: in a fight](../../design/pictures/t277-d-schematic-fight.png)

![D, schematic: in the ship panel](../../design/pictures/t277-d-schematic-panel.png)

### With the other UI tasks

| Proposal | Dark glass (T264) | Energy bars (T274) | Hover chips (T276) |
| --- | --- | --- | --- |
| A | Glass goes in the wells, metal frames them. | Drawn with design A's cells. Any design fits a row. | Kept. |
| B | The inset panels are the natural place for glass. | Any design fits. | Kept. |
| C | Glass suits only the tanks. | Its flip switches would replace T274's choice. | Kept. |
| D | Module cards could be glass. | Cells fit a card. Levers would not. | Kept. |

### Not checked

These are pictures, so nothing was clicked. I did not draw two enemy ships, a shield bar on the enemy, more than six modules or the Release and Overclock states in detail. Colours are one metal; a panel that takes your hull's paint is possible and not drawn.

### Question

**Which proposal, or which pieces?** Suggested: A, starting with piece 1.

Accepting this task means choosing. Chosen pieces become build tasks (T278).

## Goal

You can choose how the controls start to feel like the cockpit of your ship.

## Requirements

- Owner request (2026-12-30): "Take steps to start making the UI control panel like the cockpit of a ship. Make different proposals and we will choose which ones to implement."
- Make several different proposals for the panel. Suggested: four.
- Show each as a picture of the combat screen at play size, and how the same panel appears in the ship panel.
- Keep every control and reading that is there today. Show where energy, weapons, shields, supplies, Pause and Speed go, with two reactors and a full load of modules.
- Break each proposal into pieces that can be built one at a time, with a suggested first step, so the owner can take some pieces and leave others.
- Say what each costs to build and what it does to readability. Recommend one.
- These are pictures of interface designs for review. Leave the shipped screens unchanged. Keep any drawing code under `tools/`.
- Related: T264 studies dark glass surfaces, T274 offers energy bar designs and T276 shortens combat texts. Say how each proposal sits with them.

## Done when

- The review card shows the proposals with pictures, pieces, trade-offs and a recommendation, readable without opening another page.
- Run `npm test` and `npm run typecheck`.

## Owner note

None of these are good, or match the visual style of the game

## Progress log
- 2026-12-30, `development`. Draw four cockpit panel proposals as study pictures under tools/art; shipped screens unchanged.
- 2026-12-30, `development`. Added tools/art/cockpitStudy.mjs (with two backdrop screenshots) and eight 1280x720 mock-ups (docs/design/pictures/t277-*.png); shipped screens unchanged. Recommended A, built in pieces. Did not draw two enemy ships, more than six modules or other hull alloys.
