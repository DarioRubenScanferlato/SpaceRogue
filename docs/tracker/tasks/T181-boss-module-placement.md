---
id: T181
title: Implement approved edge-mounted boss rewards
epic: E6
kind: build
status: done
depends_on: [T133]
version: beta
---

## Review brief

**Keep these placement controls and trial values?** I recommend testing the current rotation and position buttons. Every first or second station clear offers the Outrigger battery, Keel bunker and Vane reactor. Confirm to add exactly the highlighted cells. They stay after moving, packing or selling. Cancel changes nothing. Skip still opens the shop. Starting bonuses and final victory are unchanged.

[Try the Act 2 reward](http://localhost:5173/?scenario=reward). Preview the battery, rotate and cancel, then preview the reactor and step through positions. Each module has a provisional resale value of 15 credits. The reactor opens empty. The bunker adds four current and maximum hull while installed. I recommend keeping those values for a balance trial.

The support widens only the central body and keeps a gap to the weapon bays. Across 3,000 offers each of the nine pairs fit after taking the first legal placement for the first reward. This does not exhaust every prior expansion or manual position. The new rewards change seeded campaign outcomes. The campaign pilot takes the bunker, while the simple run pilot skips. Balance remains untested.

![Act 2 after the local boss shortcut](../../design/pictures/t181-choices.png)
![Battery preview](../../design/pictures/t181-battery.png)
![Rotated footprint](../../design/pictures/t181-rotated.png)
![Reactor after changing position](../../design/pictures/t181-next.png)
![Confirmed reactor and the same ship in the shop](../../design/pictures/t181-installed.png)

## Goal

Deliver the approved T133 choice after boss victories between acts.

## Requirements

Follow the approved reward list and connection rules. Preview rotation, confirm the first placement and preserve permanent cells on removal, relocation and sale. Keep the final victory intact.

## Done when

Test full decks, cancellation, invalid placements, permanent cells and replay. Verify the reward in a browser and put screenshots in the queue.

## Progress log

- 2026-12-29, `main`. Check structural reach on full decks and preview the three confirmed inter-act choices.
- 2026-12-29, `main`. Implemented the three permanent extensions, rotation, confirmation and skip. Chrome reward shortcut showed pixel-identical cancellation and confirmed installation. Tested full decks, replay, invalid positions, removal and sale. Checked 27,000 ordered pairs using the first legal placement. Updated the winning dealer fixture from seed 5 to 7 after the reward change. Docs, typecheck and 673 tests passed. Owner to assess controls and balance.
