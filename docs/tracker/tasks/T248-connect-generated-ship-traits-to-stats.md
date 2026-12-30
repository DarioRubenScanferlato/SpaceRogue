---
id: T248
title: Connect generated ship traits to stats
epic: E2
kind: build
status: done
depends_on: []
priority: high
version: beta
---

## Review brief

**Which perk would change the way you equip a ship or pick a route?** [Open the ship lab](http://localhost:5180/#/wiki/docs/content/ships.md). The table below the ships has 26 proposals. Matching rows move to the top as you change the hull, drive, wings, bridge, livery and paint. Try seed 3 with Twin boom, Rail array and Sensor bulb.

I recommend offering a choice of one perk from the features you can see. Test these three independently first.

- **Twin boom** rewards making two guns fire within half a second on opposite sides. They strip a shield point before the second volley. Would you buy a weaker gun to match cooldowns?
- **Rail array** saves one fuel on a long jump if you end combat with full storage. Would you risk another enemy volley to fill the battery?
- **Sensor bulb** spends one fuel to scout two enemies down each branch. Would you take a longer route if you knew a shield breaker was waiting?

The numerical comparison above the table is a separate baseline. A single bell and quad rack break even at four seconds of continuous draw. Broad hulls accounted for 554 of 1,000 seeds, balanced 339 and slender 107. Check deck fit before adding a second benefit for width. Keep paint contracts optional.

Acceptance covers the research. The table describes possible rules. The lab uses a fixed barrel for illustration. No live game changes or balance testing for these proposals.

![Matching proposals and their trade-offs](../../design/pictures/t248-ideas.png)
![Seed 3 with six matching features](../../design/pictures/t248-narrow.png)
![Seed 2 baseline comparison](../../design/pictures/t248-broad.png)

## Goal

Research how the procedurally generated ship can influence gameplay beyond its current modest effect on the deck.

## Requirements

- Compare concrete mechanics for colour, shape and visible components. Explain how each changes stats and player decisions.
- Keep the live game unchanged. Experiment in tools where useful. Show examples with screenshots or a parametric wiki interface that generates both graphics and proposed stats.

## Done when

- The owner can compare generated examples, see the gameplay trade-offs, and review a recommendation with limitations.
- Verify any interactive examples and run tests and typecheck.

## Owner note

Close this task, but we will revisit it later.

## Progress log

- 2026-12-29, `main`. Compare hull, paint and drive mechanics in a tracker-only generator.
- 2026-12-29, `main`. Added the interactive ship lab with three independent stat trade-offs. Checked seed, reset, hull, paint and drive in Chrome, counted 1,000 frames, and passed typecheck and 668 tests. No game changes. Owner to choose a direction for balance testing.
- 2026-12-29, `main`. Compare conditional bonuses tied to the visible features of each generated ship.
- 2026-12-29, `main`. Added 26 feature-specific proposals and wing, bridge and livery controls. Chrome confirmed all six matches, seed changes and reset. Typecheck and 677 tests passed. Owner to choose which perk to try. No live changes or combat trials for these ideas.
- 2026-12-29, `main`. Close the reviewed spike at owner request.
- 2026-12-29, `main`. Closed the research at owner request. Kept the lab and 26 options for later. No gameplay approval implied. Typecheck and 680 tests passed. No UI changes this pass.
