---
id: T277
title: Propose a cockpit style control panel
epic: E9
kind: build
status: done
depends_on: []
version: beta
---

## Review brief

**Four new proposals, after your note that none of the first four were good or matched the game.** These are screenshots of the game itself, run from a temporary copy with each look added under its real controls, using the game's own pixel art. The game you play has not changed. Energy is drawn blue, as you asked on T274; the sliders stay until that design is built.

**Recommendation: A's plating and dark wells first, then C's module pictures.** A reads most like being inside your ship, and C's pictures tell you which module on the deck each row is.

### A. Bulkhead

The lower screen is the inside of your ship: hull plating, controls let into dark wells, a pipe run between them.

- **Pieces:** 1. plating and wells (suggested first). 2. Pipes and lamps. 3. The same frame in the ship panel.
- **Cost:** small to medium. The wells have to follow however many rows a ship has.
- **Readability:** good. Text stays on dark wells. The middle pipe is the one piece of pure decoration.

![A, bulkhead: in a fight](../../design/pictures/t277-a-bulkhead-fight.png)

![A, bulkhead: in the ship panel](../../design/pictures/t277-a-bulkhead-panel.png)

### B. Canopy

The view of the fight is a window: posts at each side and a sill with a lamp for every reactor and module.

- **Pieces:** 1. the sill and lamps (suggested first). 2. The posts. 3. The frame in the ship panel.
- **Cost:** small. Nothing moves.
- **Readability:** best, since the controls are untouched. It also feels least like a new cockpit.

![B, canopy: in a fight](../../design/pictures/t277-b-canopy-fight.png)

![B, canopy: in the ship panel](../../design/pictures/t277-b-canopy-panel.png)

### C. Ship's systems

A rack where every row carries that module's own art from your deck, with a line down the side from its reactor.

- **Pieces:** 1. module pictures beside rows (suggested first). 2. Reactor lines. 3. Rack plating.
- **Cost:** medium. Rows move right and charge bars get shorter.
- **Readability:** the pictures help. The reactor lines are thin and you may not read them as wiring.

![C, ship systems: in a fight](../../design/pictures/t277-c-systems-fight.png)

![C, ship systems: in the ship panel](../../design/pictures/t277-c-systems-panel.png)

### D. Instrument cards

The cards of the top bar continued down the screen, each edged in its module's colour.

- **Pieces:** 1. cards for reactors and modules (suggested first). 2. Enemy cards. 3. The button strip.
- **Cost:** small. No new art.
- **Readability:** good. It matches the game most closely and feels least like a cockpit.

![D, instrument cards: in a fight](../../design/pictures/t277-d-cards-fight.png)

![D, instrument cards: in the ship panel](../../design/pictures/t277-d-cards-panel.png)

### With the other UI tasks

All four keep the hover chips (T276) and can hold the energy cells you chose (T274, built by T275). The dark wells and cards are where dark glass (T264) would go.

### Not checked

Nothing was clicked in these looks. Not drawn: two or three enemy ships, more than five modules, Release, Overclock and Escape buttons, or a window of another size.

### Question

**Which looks, or which pieces?** Suggested: A piece 1, then C piece 1.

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

none of these are good, close the task for now

## Progress log
- 2026-12-30, `development`. Draw four cockpit panel proposals as study pictures under tools/art; shipped screens unchanged.
- 2026-12-30, `development`. Added tools/art/cockpitStudy.mjs (with two backdrop screenshots) and eight 1280x720 mock-ups (docs/design/pictures/t277-*.png); shipped screens unchanged. Recommended A, built in pieces. Did not draw two enemy ships, more than six modules or other hull alloys.
- 2026-12-30, `development`. Claimed for the owner note: none of the first four proposals matched the game's visual style; draw new ones from real screenshots in the game's pixel art.
- 2026-12-30, `development`. Owner note: four new proposals as screenshots of the real game from a temporary copy, with pixel art drawn by tools/art/cockpitKit.ts; removed the rejected mock-ups, their script and backdrops; added T290 for a name overlap seen while shooting. npm test 902 pass, typecheck clean, muted headless Chrome. Shipped screens unchanged. Nothing clicked inside the looks.
- 2026-12-30, `development`. Closed at the owner’s request. No cockpit design was selected. Leave the game controls as they are for this task.
