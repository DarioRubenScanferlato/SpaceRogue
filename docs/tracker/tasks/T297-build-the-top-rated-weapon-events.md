---
id: T297
title: Build the top rated weapon events
epic: E5
kind: build
status: todo
depends_on: []
version: beta
---

## Goal

Up to three events you rated 4 change what you carry and how your guns work.

## Requirements

- Owner request (2026-12-31): implement batches of the items you reviewed with a high score. This is the weapon and loadout event batch.
- Build each entry as written below. Exact numbers live in `src/content/`. Mark it “In game”, keep its review fields and run `npm run docs`.
- Before building, recheck each entry's verdict, rating, flags and comments (T261). An entry with feedback that still asks for changes is revised and reissued, not built.
- Every outcome is fixed and shown before the player chooses. Keep the text short.
- An event is offered only when the ship can take what it gives or costs.
- Backdraft is the only Legendary module in the game today, so the clerk in Loaned legend lends it until there are more. Say so in the review brief.

| Event | Situation and choices | State |
| --- | --- | --- |
| Vow of one gun | A gunnery monk tunes one weapon to deal 60% more damage. Your other weapons come off the deck and no other weapon can be fitted this run. Or decline. | Approved |
| Loaned legend | Borrow the displayed Legendary module if it fits, or leave. Pay 30 credits at any shop this act to keep it. Otherwise the clerk collects it at the station. | Approved |
| The grafting table | A ship surgeon grafts one trait to a weapon for 4 maximum hull. Splinter: each volley also hits every enemy ship and drone you aren’t targeting for half damage. Leech: a kill repairs 3 hull. Spark: the gun starts each fight charged. Or leave. | Build only if you approve the T293 revision |

## Done when

- Each event built here is playable in beta, with fixed-seed tests of its effect and limits.
- Any entry left out is named in the review brief with the reason.
- The simulator runs with them, and the brief reports anything far too strong or too weak.
- The brief has in-game screenshots from the beta browser build showing how each is offered and what it does.
- `npm test` and `npm run typecheck` pass.
