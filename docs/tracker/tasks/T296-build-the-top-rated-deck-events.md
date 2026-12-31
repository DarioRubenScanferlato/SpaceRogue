---
id: T296
title: Build the top rated deck events
epic: E5
kind: build
status: todo
depends_on: []
version: beta
---

## Goal

Four events you rated 4 change the shape and use of your deck.

## Requirements

- Owner request (2026-12-31): implement batches of the items you reviewed with a high score. This is the deck event batch.
- Build each entry as written below. Exact numbers live in `src/content/`. Mark it “In game”, keep its review fields and run `npm run docs`.
- Before building, recheck each entry's verdict, rating, flags and comments (T261). An entry with feedback that still asks for changes is revised and reissued, not built.
- Every outcome is fixed and shown before the player chooses. Keep the text short (your note on Foundry twins).
- A new edge cell joins the deck and stays within the main hull body, clear of wings. A sealed cell can never hold a module again. Both last for the run.
- An event is offered only when the ship can take what it gives or costs.

| Event | Situation and choices |
| --- | --- |
| Foundry twins | “Two guns. One trigger.” Fuse two fitted guns or leave. Keep the larger footprint, both guns’ damage and costs, and the slower cooldown. |
| Sealed gallery | A vault door is wedged into a station wreck. Weld two of your empty cells shut to brace it open and take a shown Rare module, or leave the door. |
| Shipwright’s crate | Haul a crate occupying three deck cells to the act’s station. Deliver it and it unfolds into three new edge cells of your choosing. Refuse, or dump it later for nothing. |
| The stowaway tinker | A mechanic is living in your vents. Give up two adjacent empty cells as a workshop: after every third victory the tinker upgrades one module of your choice free. Or drop them at the next dock. |

## Done when

- Each event built here is playable in beta, with fixed-seed tests of its effect and limits.
- Any entry left out is named in the review brief with the reason.
- The simulator runs with them, and the brief reports anything far too strong or too weak.
- The brief has in-game screenshots from the beta browser build showing how each is offered and what it does.
- `npm test` and `npm run typecheck` pass.
