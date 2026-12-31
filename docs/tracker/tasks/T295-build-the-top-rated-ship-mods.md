---
id: T295
title: Build the top rated ship mods
epic: E7
kind: build
status: todo
depends_on: []
version: beta
---

## Goal

Up to four ship mods you rated 4 are playable.

## Requirements

- Owner request (2026-12-31): implement batches of the items you reviewed with a high score. This is the ship mod batch.
- Build each entry as written below. Exact numbers live in `src/content/`. Mark it “In game”, keep its review fields and run `npm run docs`.
- Before building, recheck each entry's verdict, rating, flags and comments (T261). An entry with feedback that still asks for changes is revised and reissued, not built.
- Each is limited to one per ship.
- Overflow coil deliberately breaks the rule that a reactor stops burning fuel at its storage cap. Say in the review brief what its damage does against shields and which enemy it hits.

| Ship mod | Text | State |
| --- | --- | --- |
| Dead man’s switch | Rare, 38 credits. Once per run, a killing hit leaves you at 1 hull and fully charges your weapons. | Approved |
| Overflow coil | Uncommon, 27 credits. While storage is full, the reactor keeps running, and every 4 surplus energy deals 1 damage. | Approved |
| Chain reaction | Rare, 36 credits. Destroying a ship or drone adds half a charge to all your weapons. | Build only if you approve the T293 revision |
| Scar tissue | Rare, 34 credits. The first time each fight your hull drops below half, gain 4 maximum hull for the run and repair 4 hull. | Build only if you approve the T293 revision |

## Done when

- Each ship mod built here is playable in beta, with fixed-seed tests of its effect and limits.
- Any entry left out is named in the review brief with the reason.
- The simulator runs with them, and the brief reports anything far too strong or too weak.
- The brief has in-game screenshots from the beta browser build showing how each is offered and what it does.
- `npm test` and `npm run typecheck` pass.
