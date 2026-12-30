---
id: T274
title: Offer four designs for the energy allocation bars
epic: E9
kind: build
status: todo
depends_on: []
version: beta
---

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
