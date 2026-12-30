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

**You chose A with blue bars, and here it is.** The allocation cells and the stored-energy bar are now blue, a deeper blue than the shields' cyan so the two don't read as one. The charge bars keep their module colours, since they show a module's charge and not energy set aside or stored. **Accept this and T275 builds it.** Send it back to change the blue.

The four designs, as before apart from A's colour. Each picture shows the fight on the left and the ship panel's Power tab on the right, at play size, with two reactors. All show the same moment: reactor 1 is asked for 1 energy a second more than it makes and has nothing stored, one module is off with its timed-defence countdown, one is at full, one is stunned, and the panel's second reactor has no fuel. These are drawn mock-ups. The game has not changed.

A is the smallest change that makes both screens the same, shows every step the rules allow (no module takes more than six cells), and reaches any setting, including off, in one click.

### A. Power cells

One cell for each 0.5 of energy, with an off switch. Cells the reactor can't feed are striped.

- **Set it:** click a cell, or the switch for off. The mouse wheel moves one step. Same in both screens.
- **Cost:** small. One drawing shared by both screens, replacing the slider and the − + buttons.
- **Gives up:** the cells and the half-unit marks on the charge bar are both rows of blocks. The slant and the blue keep them apart, but check that in the pictures.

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
- **Gives up:** a middle setting takes several presses, and five keys on every row add clutter, which T276 is trying to remove.

![C, switch keys: fight and ship panel](../../design/pictures/t274-c-keys.png)

### D. Reactor bar

Each reactor's output is one bar and every module takes a block of it. Anything past the output mark is the shortfall.

- **Set it:** drag a block's edge, or press off, − or + on the module's row. Same in both screens.
- **Cost:** medium to large. A new bar, dragging its blocks and keeping small ones readable.
- **Gives up:** a small draw is a sliver, and an off module has no block. It explains a shortfall best.

![D, reactor bar: fight and ship panel](../../design/pictures/t274-d-bar.png)

### With the other UI tasks

| Design | Dark glass (T264) | Cockpit (T277) |
| --- | --- | --- |
| A | Lit cells glow well. Empty cells need a solid dark fill. | Reads as indicator lamps and fits any panel. |
| B | Slots and handles must stay solid. | A throttle quadrant. Would shape the whole cockpit. |
| C | Small glass keys would lose contrast. | A switch panel. |
| D | The bar's track must stay solid. | An engineer's power bus. |

### Not checked

Nobody has clicked these: they are pictures. I did not draw a ship with more than five powered modules, a Release or Overclock button beside the control, or the two-ship fight layout.

### Question

**Is this the blue you meant?** Suggested: yes, accept.

Accepting this task means T275 builds design A with blue energy, and the charge bars left as they are.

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

A, but the bars need to be blue, both in the energy allocation and energy stored

## Progress log
- 2026-12-30, `development`. Draw four energy control designs as study pictures under tools/art; shipped screens unchanged.
- 2026-12-30, `development`. Added tools/art/energyStudy.mjs and four 1280x720 mock-ups (docs/design/pictures/t274-*.png); shipped screens unchanged. Recommended A. Did not draw crowded ships, Release/Overclock buttons or the two-ship layout.
- 2026-12-30, `development`. Claimed for the owner note: redraw design A with blue allocation and stored energy.
- 2026-12-30, `development`. Owner note: design A redrawn with blue allocation cells and a blue stored-energy bar; the other three pictures are unchanged; card asks to accept so T275 can build. npm test and typecheck pass. Pictures only, no shipped screen changed.
