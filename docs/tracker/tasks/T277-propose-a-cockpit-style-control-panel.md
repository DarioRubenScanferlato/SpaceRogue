---
id: T277
title: Propose a cockpit style control panel
epic: E9
kind: build
status: todo
depends_on: []
version: beta
---

## Goal

You can choose how the controls start to feel like the cockpit of your ship.

## Requirements

- Owner request (2026-12-30): "Take steps to start making the UI control panel like the cockpit of a ship. Make different proposals and we will choose which ones to implement."
- Make several different proposals for the panel. Suggested: four.
- Show each as a picture of the combat screen at play size, and how the same panel appears in the ship panel.
- Keep every control and reading that is there today. Show where energy, weapons, shields, supplies, Pause and Speed go, with two reactors and a full load of modules.
- Break each proposal into pieces that can be built one at a time, with a suggested first step, so the owner can take some pieces and leave others.
- Say what each costs to build and what it does to readability. Recommend one.
- These are pictures of interface designs for review. Leave the shipped screens unchanged. Keep any drawing code under `tools/`.
- Related: T264 studies dark glass surfaces, T274 offers energy bar designs and T276 shortens combat texts. Say how each proposal sits with them.

## Done when

- The review card shows the proposals with pictures, pieces, trade-offs and a recommendation, readable without opening another page.
- Run `npm test` and `npm run typecheck`.
