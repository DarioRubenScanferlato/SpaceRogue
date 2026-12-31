---
id: T294
title: Build the top rated modules
epic: E7
kind: build
status: todo
depends_on: []
version: beta
---

## Goal

Five modules you rated 4 are playable.

## Requirements

- Owner request (2026-12-31): implement batches of the items you reviewed with a high score. This is the module batch.
- Build each entry as written below. Exact numbers live in `src/content/`. Mark it “In game”, keep its review fields and run `npm run docs`.
- Before building, recheck each entry's verdict, rating, flags and comments (T261). An entry with feedback that still asks for changes is revised and reissued, not built.
- Where a card gives no number (a shield's recharge and energy cost, a reactor's cap, starting energy and fuel burn), pick one in line with comparable modules and name it in the review brief.
- Add the Rare ones to the scarce module list.

| Module | Text | State |
| --- | --- | --- |
| Coward’s core | Rare reactor, `##`, 34 credits. 1 energy a second, or 3 while your hull is below half. | Approved |
| Bounce screen | Uncommon shield, `##`, 26 credits. 3 shield points. Each shot it stops deals 1 damage to the shooter. | Approved |
| Jumper cables | Uncommon utility, `#`, 24 credits. When an adjacent weapon fires, every other adjacent weapon gains 1 second of charge. | Approved |
| Echo barrel | Rare weapon, `##`, 40 credits. Charge for 8 seconds using 10 energy, then repeat the last volley another weapon fired. | Approved |
| Blood lance | Rare weapon, `###`, 42 credits. 4 damage every 6 seconds using 14 energy. Hull damage it deals repairs 1 hull. | Build only if you approve the T293 revision |

## Done when

- Each module built here is playable in beta, with fixed-seed tests of its effect and limits.
- Any entry left out is named in the review brief with the reason.
- The simulator runs with them, and the brief reports anything far too strong or too weak.
- The brief has in-game screenshots from the beta browser build showing how each is offered and what it does.
- `npm test` and `npm run typecheck` pass.
