---
id: T252
title: Set opening power in the ship modal
epic: E9
kind: build
status: done
depends_on: [T253]
version: beta
---

## Review brief

Open the ship and choose **Power**. The totals show output, draw and the balance for the next fight. Each reactor lists its store and modules. Use − and + to adjust a setting by 0.5/s. The blue bar shows the fraction of the module’s maximum. Draw can be lower than allocation when equipment is idle.

On seed 54 take the first ship and first bonus, then buy the Deflector screen. Raise its allocation from 0.5 to 1. The Pulse laser keeps 2.5. Close the panel, reopen Power, then leave for the Cinder moth. The paused fight should show the same 0.5/s shortfall. On seed 23 the first ship can also buy a Twin-loop core after taking the first refit.

**Accept this power layout and storage behavior?** I recommend keeping the separate tab so the inventory stays compact. A planned shortfall saves the other active settings on that reactor so automatic allocation won't undo the choice. This can leave less power for later purchases. The preview uses current cargo and loadout. I checked the port, map and battle opening in Chrome. Very long lists and fight rewards haven't been checked visually.

![Balanced power after buying the Deflector screen](../../design/pictures/t252-base.png)

![Reopened panel after raising shield power](../../design/pictures/t252-reopen.png)

![The same two settings before the first combat step](../../design/pictures/t252-opening.png)

![Seed 23 with two reactors and the Plasma spark on the second](../../design/pictures/t252-multi.png)

## Goal

Show ship stats and let the player prepare the next fight in the ship modal.

## Requirements

Show energy produced and drawn, the surplus or shortfall and how much each module draws from its reactor. Let the player adjust allocations outside combat with the same limits as battle, including demand above generation when storage allows. Update totals immediately and use T253’s saved settings.

## Done when

Test balanced and excess demand, multiple reactors and a loadout change. In the browser, change power, reopen the panel and start a fight. Capture the breakdown and matching opening controls before combat advances. Run npm test and npm run typecheck.

## Progress log
- 2026-12-30, `main`. Share the opening power calculation between the ship panel and combat. Verify stored energy, reactor totals and loadout edits.
- 2026-12-30, `main`. Added Power beside Inventory, using shared step-zero demand and validation. Chrome seed 54 kept laser 2.5/s plus screen 1/s when reopened and at combat step zero. Seed 23 updated two separate reactors at the port and changed power again on the map. Typecheck and 822 tests passed, including empty reserve, event charge, loadout edits and per-reactor limits. Long lists and reward screens were not exercised in Chrome. Owner to review the tab and planned shortfall.
