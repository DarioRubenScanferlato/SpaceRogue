---
id: T274
title: Offer four designs for the energy allocation bars
epic: E9
kind: build
status: in_review
depends_on: []
version: beta
---

## Review brief

**A, updated across both screens.** Module charge, reactor storage and allocation now share rectangular half-unit cells across all four designs. Light blue means filled and dark blue means empty. The thin bar shows charge. The larger cells beside the power switch set the rate. Stripes mark settings the reactor cannot supply. A stunned or dry module keeps its setting visible while its draw stops.

**Does A now read clearly enough to build?** I recommend A. Click once to set any rate, with a separate off switch. Accepting sends this version to T275 for implementation. The game is unchanged.

Each study shows combat on the left and Power on the right at play size. Check the first reactor’s shortfall and the second reactor’s shield timer. Power also shows the no-fuel case and a read-only combat snapshot.

### A. Power cells

One cell for each 0.5 of energy, with an off switch. Cells the reactor can't feed are striped.

- **Set it:** click a cell, or the switch for off. The mouse wheel moves one step. Same in both screens.
- **Cost:** small. One drawing shared by both screens, replacing the slider and the − + buttons.
- **Gives up:** the cells and the half-unit marks on the charge bar are both rows of blocks. Size, position and the off switch distinguish the control.

![A, power cells: fight and ship panel](../../design/pictures/t274-a-cells.png)

### B. Throttle levers

A lever for each module, grouped under its reactor, with charge filling beside it.

- **Set it:** drag the handle or click a notch. Same in both screens.
- **Cost:** large. Both screens get a new layout. A crowded ship needs narrower levers or a second page.
- **Gives up:** the line of weapon numbers under each charge bar moves to hover, and names get little room. It is the most like a cockpit.

![B, throttle levers: fight and ship panel](../../design/pictures/t274-b-levers.png)

### C. Switch keys

OFF, −, + and MAX around a lit readout.

- **Set it:** press a key. Same in both screens.
- **Cost:** small. The panel's buttons move into the fight and gain OFF and MAX.
- **Gives up:** a middle setting takes several presses, and four keys on every row add clutter, which T276 is trying to remove.

![C, switch keys: fight and ship panel](../../design/pictures/t274-c-keys.png)

### D. Reactor bar

Each reactor's output is one bar and every module takes a block of it. Anything past the output mark is the shortfall.

- **Set it:** drag a block's edge, or press off, − or + on the module's row. Same in both screens.
- **Cost:** medium to large. A new bar, dragging its blocks and keeping small ones readable.
- **Gives up:** a small draw is a sliver, and an off module has no block. It explains a shortfall best.

![D, reactor bar: fight and ship panel](../../design/pictures/t274-d-bar.png)

### With dark glass and the shelved cockpit proposal

| Design | Dark glass (T264) | Cockpit (T277) |
| --- | --- | --- |
| A | Lit cells glow well. Empty cells need a solid dark fill. | Reads as indicator lamps and fits any panel. |
| B | Slots and handles must stay solid. | A throttle quadrant. Would shape the whole cockpit. |
| C | Small glass keys would lose contrast. | A switch panel. |
| D | The bar's track must stay solid. | An engineer's power bus. |

### Not checked

Nobody has clicked these: they are pictures. I did not draw a ship with more than five powered modules, a Release or Overclock button beside the control, or the two-ship fight layout.

## Goal

You can choose one good-looking way to set energy that works the same in a fight and in the ship panel.

## Requirements

- Owner request (2026-12-30): "in combat and ship ui, make the energy allocation bars better looking and consistent across the 2 screen. Offer me 4 design options."
- Today the two screens differ. A fight has a slider with setting marks and a round knob. The Power tab of the ship panel (T252) has − and + buttons with a thin bar under the module's name.
- Offer four clearly different designs. Each is one design for both screens, including how the player changes a setting on each.
- Show each at play size in both screens, in these states: off, part power, full, more asked than the reactor can give, and unable to draw (stunned or no fuel). Include the timed-defence countdown (T223) and two reactors.
- Say what each costs to build and what it gives up. Recommend one.
- These are pictures of interface designs for review. Leave the shipped screens unchanged. Keep any drawing code under `tools/`.
- Related: T264 studies dark glass surfaces and T277 proposes a cockpit panel. Say how each design sits with them.

## Done when

- The review card shows the four designs in both screens with pictures, their trade-offs and a recommendation, readable without opening another page.
- Run `npm test` and `npm run typecheck`.

## Owner note

The design of different bars still looks inconsistent, and your last edit looks bad. Apply a consistent style for energy with blue rectangles for all modules, as well as the energy allocation bars. They should be light blue when full, and dark blue when empty

## Progress log
- 2026-12-30, `development`. Draw four energy control designs as study pictures under tools/art; shipped screens unchanged.
- 2026-12-30, `development`. Added tools/art/energyStudy.mjs and four 1280x720 mock-ups (docs/design/pictures/t274-*.png); shipped screens unchanged. Recommended A. Did not draw crowded ships, Release/Overclock buttons or the two-ship layout.
- 2026-12-30, `development`. Claimed for the owner note: redraw design A with blue allocation and stored energy.
- 2026-12-30, `development`. Owner note: design A redrawn with blue allocation cells and a blue stored-energy bar; the other three pictures are unchanged; card asks to accept so T275 can build. npm test and typecheck pass. Pictures only, no shipped screen changed.
- 2026-12-30, `development`. Revise all four studies to use matching blue rectangular cells for charge, storage and allocation.
- 2026-12-30, `development`. All four 1280 × 720 Chrome studies now use the same half-unit rectangles for allocation, storage and charge. Updated defence timers and review card. Typecheck and 906 tests passed. Static designs only. Review A before T275.
