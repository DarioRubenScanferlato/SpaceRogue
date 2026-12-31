---
id: T302
title: Stop painting the hull after station rewards
epic: E10
kind: build
status: in_review
depends_on: []
version: beta
---

## Review brief

Station rewards no longer paint the ship. The hull keeps the primer it started with, and the hardware a reward grows is drawn in that primer. Shapes, deck cells and effects are unchanged.

Two other colour details went with the first reward's paint: the hull stripe in the seed's colours and the small lit lamps on the edges. A player ship now has neither until the paint parts arrive with T306.

No questions. Check that the plain ship looks right to you.

![Refit preview for a second station reward, the hull still in primer](../../design/pictures/t302-preview.png)

![Ship panel after two station rewards](../../design/pictures/t302-panel.png)

![The same ship in a fight](../../design/pictures/t302-fight.png)

## Goal

Colour is no longer given for free. A ship keeps its starting primer until the player takes a paint ship part.

## Requirements

- Owner request (2026-12-31): "Remove automatic color upgrades after boss - color upgrade should be a ship part reward that grants no additional cells - only a bonus".
- Today the first station reward paints the new hardware and a stripe in the seed's colours, and the second paints the whole hull (T258, T265). Remove both steps. Newly grown hardware is drawn in the primer too.
- The four starting finishes stay. The hardware's shapes, cells and effects don't change.
- Paint parts arrive with T306, so until then no ship changes colour.
- Update the colour rules in AGENTS.md and [edge rewards](../../design/edge-rewards.md).

## Done when

- A test shows that a ship keeps its primer after one and after two station rewards, and that the rewards still change its shape.
- In the browser, take a station reward and show the hull in the preview, the ship panel and a fight. Include screenshots.
- Run `npm test` and `npm run typecheck`.

## Progress log

- 2026-12-31: started on `development`.
- 2026-12-31: removed both paint steps from the ship generator; grown hardware and lamps are drawn in the primer. Updated the generator tests (primer kept through one and two station rewards, shape still changes), edge rewards, art.md and AGENTS.md. `npm test` 1020 passed, `npm run typecheck` clean. In headless Chrome: a second station reward's preview, the ship panel and a fight (screenshots above). Not checked: all four starting finishes by eye; the unit test covers them.
