---
id: T275
title: Build the chosen energy bars in combat and the ship panel
epic: E9
kind: build
status: in_review
depends_on: [T274]
version: beta
---

## Review brief

**Design A is in the game.** Each powered module has an off switch and one cell per 0.5 energy a second. Click a cell, or turn the mouse wheel for one step. The fight and the Power tab draw the same control. Stored energy and charge bars use the same blue cells.

**Questions.**
1. Dragging along the control no longer works, only clicking and the wheel. Is that right? Suggested: yes, one click sets any rate.
2. Bars that count time rather than energy keep their old colours (a gun that only waits, a flying drone). Should they turn blue too? Suggested: no, so blue always means energy.

**Changes from the study.** The countdown of a timed defence sits under its cells in green. In a fight, the read-only Power tab also names a stun or the countdown.

Accepting means the control reads and works as you wanted.

![A fight with two reactors: part and full settings](../../design/pictures/t275-fight.png)

![A shortfall: striped cells, and a stunned gun with a faded switch](../../design/pictures/t275-short.png)

![The Power tab between fights, two reactors](../../design/pictures/t275-panel.png)

![The Power tab opened during a fight](../../design/pictures/t275-panel-fight.png)

To try it, start a fight, click cells and the switch, roll the wheel over a control, then click the ship and open Power. The pictures use a staged ship so that one screen shows every state.

## Goal

Setting energy looks and works the same in a fight and in the ship panel.

## Requirements

- Build the design the owner picks on T274, with any changes written there. Ask if no choice is recorded.
- Both screens use the same drawing and the same way of changing a setting.
- Keep today's rules: the same settings and steps, the reactor's limit, the last setting carrying into the next fight (T253) and timed defences (T223). No change to `src/game/`.
- A setting can still be changed while a fight is paused, and the tutorial's first power adjustment (T185) still works.

## Done when

- In the browser, set power in a fight and in the Power tab: zero, part, full, a shortfall and two reactors. Include screenshots of both screens.
- Run `npm test` and `npm run typecheck`.

## Progress log

- 2026-12-31, `development`. Claimed. Building design A, the power cells the owner picked on T274.
- 2026-12-31, `development`. Replaced the sliders and the − + buttons with src/scenes/powerCells.ts in both screens; stored energy and charge bars use the same cells; updated the tutorial hint, combat.md and the browser driver. npm test 917 pass, typecheck clean. Muted headless Chrome in a throwaway copy with staged ships: off, part, full, shortfall with a refusal, stun, two reactors, timed countdown, Power tab clicked and wheeled, its read-only fight view, the tutorial hint. No change to src/game/. Not checked: other window sizes, a full fight played by hand. Found: rows overlap on a ship with eight powered modules, as before; see T300.
