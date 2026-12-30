---
id: T286
title: Write art style rules that agents follow
epic: E8
kind: build
status: in_review
depends_on: []
version: beta
---

## Review brief

**Should these rules guide future artwork?** I recommend accepting the [revised guide](../../design/art-style.md). It points artists to the generated ships, their alloys and the space port. I removed the list of scenery helpers and the examples you disliked from the guide.

- Keep ships top-down and give buildings the same roof and wall angle as the port.
- Use one parked ship to size the berth, then check doors, freight, people and buildings against each other.
- Follow the shape of the site. Angle a loading ramp or crane where it connects two areas. Give goods supports and contact shadows.
- Build a short sign into the structure. The scene should still make sense with the letters covered.
- Keep the current module pixel scale for now. Apply the same lighting to icons at their clearest angle.

![The reference port and its scale beside two ships](../../design/pictures/t179-glass-ring3.png)

**Accepting sets the art direction.** No new game art ships with this guide. The city, banners and station mart are excluded. The two event studies below are references for T291. Each shows the earlier picture on the left and the study on the right. They still need a check in the event screen.

### Toll gate

Leave a clear way around it. T291 pairs the picture with “A toll gate floats in your path. Going around it seems impossible.”

![Toll gate with room to fly around](../../design/pictures/t286-toll-gate.png)

### Auction pod

Two lots under lamps, a platform and a crowd give the sale a place and a scale.

![The auctioneer and two sealed lots](../../design/pictures/t286-auction.png)

## Goal

An agent asked to draw something already knows the game's art style, without being steered.

## Requirements

- Owner request (2026-12-30): "set up some rules and guidelines so that when agent is asked to draw some graphics, it already knows which style to use". Work them out with the owner.
- Backgrounds and scenery are seen from above at an angle, so some of the vertical axis shows, as at the space port.
- Surfaces are detailed, not plain. Shadows where appropriate. Neighbouring palette colours give metal its detail.
- Palettes like the ship and port generators.
- Bad example: the T272 fleet pictures.
- Not good examples either: the event pictures (owner, same conversation).
- The ship and port art is good. The module art is ok and needs improvement.

## Done when

- The owner has accepted the rules in [art-style.md](../../design/art-style.md).
- `AGENTS.md` sends any drawing work to those rules.
- `npm test` and `npm run typecheck` pass.

## Owner note

Ok so, in the .md, we should avoid giving references to bad code, because we will delete it.
The buildings from the city all look bad except maybe the top row. I feel like everything being placed at right angles, parallel to the screen makes it look like a kid drawing.
The text banners look awful.
The mart looks completely the wrong size with respect to the station, and the drawings are child-like
The events look ok, add a task to update them. Also, in the toll event, it should say something like "A toll gate floats in your path. Going around it seems impossible" - it will be funny since you clearly can go around it based on the picture.

## Progress log

- 2026-12-30, `main`. Started. Compared the ship, port, module, event and faction art and wrote a first draft of the rules for the owner to edit.
- 2026-12-30, `main`. Draft in `docs/design/art-style.md`, waiting on the owner. `npm test` 872 pass before these wording edits; rerun at handoff. No art drawn, no code changed, `AGENTS.md` not yet pointing at the draft.
- 2026-12-30, `development`. Claimed for the owner note: shared scenery helpers and a showcase of example art.
- 2026-12-30, `development`. Added scenery helpers (`structures.ts`, `lettering.ts` shared with the shop front), a study that draws ten objects, a fuller station, a city and two event pictures redrawn, and Scenes and Scenery helpers sections to art-style.md. Nothing changed in the game. Checks: `npm test`, `npm run typecheck`, review card pictures loaded in My queue. Not checked: the examples inside game screens.
- 2026-12-30, `development`. Claimed for the owner note: more roof at the station's angle, a stocked station example, softer colours.
- 2026-12-30, `development`. 2026-12-30, `development`. Owner note: roofs at the station's angle (deeper blocks, tanks, domes, parapets and roof plant), a mart quay under the station example, softer colours, `yard.ts` and `soften` shared with the Star Stop, art-style.md updated, five pictures redrawn and the card rewritten. Checks: `npm test` (902), `npm run typecheck`, the shop in muted headless Chrome, card pictures in My queue. Not checked: the examples inside game screens.
- 2026-12-30, `development`. Refine the guide around positive references, site layout, scale and integrated signs. Keep the two event studies for T291.
- 2026-12-30, `development`. Limited references to the ship and station generators and their alloys. Added layout, sign placement and practical scale checks. T291 already covers the two event studies and the toll line. AGENTS.md points to the draft. Typecheck and 909 tests passed. No new graphics. Awaiting acceptance.
