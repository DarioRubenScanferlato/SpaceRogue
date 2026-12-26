---
id: T173
title: Inspect module stats and highlight the module outline
epic: E9
kind: build
status: done
depends_on: []
version: beta
---

## Review brief

Hover an installed module or shop offer for its stats. Click to hold the details and coloured outline as the pointer moves. Click inside the card to keep it open, click elsewhere to dismiss it or choose another module to switch. At the port, selecting an installed module pins its upgrade comparison and keeps editing controls available. Buying still uses the Buy button. In a drone fight the same weapon click also selects the gun for targeting.

Are the outlines and text easy to read at battle size? I recommend keeping the single card so it leaves both ships visible. Acceptance covers module inspection. T175 covers keyword definitions separately. Approved for publication.

These captures use seed 1, ship one and the credits bonus. For combat, buy the Flicker screen and take the first left battle. Hover the Split beam, click the shield and move back over the weapon to check the pin. The rotation example uses the port before buying the shield.

![Red Split beam outline and weapon stats](../../design/pictures/t173-fight.png)

![Pinned cyan Flicker screen after moving the pointer away](../../design/pictures/t173-pin.png)

![Pinned shield offer at the space port](../../design/pictures/t173-offerAfter.png)

![Rotated Split beam in the ship management panel](../../design/pictures/t173-pinnedPanel.png)

## Goal

Identify a module and read its statistics without losing them as the pointer moves.

## Requirements

Hover a module to see its stats and highlight its outside edge. Weapons are red and shields cyan. Give the other types distinct colours. Click to pin both stats and highlight until an outside click. Keep existing ship editing, shopping and targeting controls usable.

## Done when

Check weapon and shield colours, rotated multi-cell shapes, hover exit, pinning and dismissal in game. Show screenshots before publishing.

## Progress log

- 2026-12-27, `main`. Started implementation.
- 2026-12-27, `main`. Added module stats, perimeter highlights and click-to-pin across ship selection, port, shop, ship management and combat. Chrome checked pinning, moving away, inside and outside clicks, a rotated weapon, shield purchase, live battle and staged Act 2 drone targeting. Typecheck, production build and 526 tests passed. Vite still warns about chunk size. No deployment or exhaustive every-module playthrough.
- 2026-12-27, `main`. Owner approved publication after reviewing the ship management modal.
