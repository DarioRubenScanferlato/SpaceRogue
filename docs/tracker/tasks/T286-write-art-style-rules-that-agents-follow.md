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

Revised for your note. Two things to judge: the rules in [art-style.md](../../design/art-style.md), and these examples.

- **More roof.** Buildings, tanks and domes now show their roofs at the station's angle, with parapets and roof plant.
- **A stocked station.** Below the station: fuel pumps, ammo boxes, trade containers, ship parts, drones and a ship filling up.
- **Softer colour.** Less saturation and contrast, and darker shades for edges instead of black.

**1. Objects to build scenery from.** 1 control tower, 2 fuel tanks, 3 relay with dish, 4 habitat dome, 5 greenhouse, 6 tower block, 7 noodle bar, 8 freight stack, 9 gantry crane, 10 snack kiosk.

![Ten scenery objects](../../design/pictures/t286-objects.png)

**2. The station** (as now, then with a control tower, a dish and a mart quay in its own metal).

![Station before and after](../../design/pictures/t286-station.png)

**3. A new city scenery.**

![City scenery](../../design/pictures/t286-city.png)

**4. Toll gate** (as now, then redrawn: gate posts, barrier and sign, and the captain still inflating the booth).

![Toll gate before and after](../../design/pictures/t286-toll-gate.png)

**5. Auction pod** (as now, then redrawn: a stage, two sealed lots under lamps, one rattling, an auctioneer and bidders).

![Auction pod before and after](../../design/pictures/t286-auction.png)

**In the game.** None of these examples. The Star Stop uses the same helpers, so its yard changed a little with them: clearer decks and pumps with hoses (see T282).

**Trade-off.** The new pieces are built from a few shapes, so they are simpler than the generated station. The match is closest where they stand beside it, as in picture 2.

**Not checked.** The examples have not been seen inside the game's screens, only over the game's sky in rendered sheets.

**Questions.**

1. Which examples should become tasks? Suggested: the two event pictures first, then the other event pictures to the same scene rule, then the station additions on the port screen. Hold the city until a screen needs it.
2. Is the scene rule in art-style.md (a place, built things, one story detail, a figure for scale) what was wrong with the event pictures? Suggested: accept it.
3. Modules have 8 by 8 art pixels per cell, which limits detail. May they use 16 by 16, finer than the hull? Suggested: yes, after one sample on a real ship.
4. Do item and HUD icons follow these rules? Suggested: colours and surfaces yes, camera no.

**T273 risk.** It asks for faction ship art that follows the T272 studies. As written, it would put the flat style into the game.

Accepting this task means the rules stand as written and the helpers are the way to draw scenery. It does not approve any example for the game.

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

the perspective is off in some elements. For example, the city buildings  should be angled so we see more of the roof. The view angle should match the one of the station. You should expand the station to show all the stuff the mart would sell - a fuel pump, ammo boxes, containers for trade goods, ship parts, and so on. The colors are a tad too contrasty and saturated.

## Progress log

- 2026-12-30, `main`. Started. Compared the ship, port, module, event and faction art and wrote a first draft of the rules for the owner to edit.
- 2026-12-30, `main`. Draft in `docs/design/art-style.md`, waiting on the owner. `npm test` 872 pass before these wording edits; rerun at handoff. No art drawn, no code changed, `AGENTS.md` not yet pointing at the draft.
- 2026-12-30, `development`. Claimed for the owner note: shared scenery helpers and a showcase of example art.
- 2026-12-30, `development`. Added scenery helpers (`structures.ts`, `lettering.ts` shared with the shop front), a study that draws ten objects, a fuller station, a city and two event pictures redrawn, and Scenes and Scenery helpers sections to art-style.md. Nothing changed in the game. Checks: `npm test`, `npm run typecheck`, review card pictures loaded in My queue. Not checked: the examples inside game screens.
- 2026-12-30, `development`. Claimed for the owner note: more roof at the station's angle, a stocked station example, softer colours.
- 2026-12-30, `development`. 2026-12-30, `development`. Owner note: roofs at the station's angle (deeper blocks, tanks, domes, parapets and roof plant), a mart quay under the station example, softer colours, `yard.ts` and `soften` shared with the Star Stop, art-style.md updated, five pictures redrawn and the card rewritten. Checks: `npm test` (902), `npm run typecheck`, the shop in muted headless Chrome, card pictures in My queue. Not checked: the examples inside game screens.
