---
id: T296
title: Build the top rated deck events
epic: E5
kind: build
status: in_review
depends_on: []
version: beta
---

## Review brief

All four deck events are in beta: **Foundry twins**, **Sealed gallery**, **Shipwright’s crate** and **The stowaway tinker**. All were approved when I built them, so none is left out. Each has its own picture.

- **Foundry twins:** the gun with more cells keeps its place, the other comes off the deck. The pair charges once, at the slower cooldown, with both costs, and fires one volley after the other.
- **Sealed gallery:** the Rare module is named before you choose. You pick the two cells to weld, and only cells that still leave room for it light up. Last gun (Unique) and Backdraft (Legendary) are never behind the door.
- **Shipwright’s crate:** the three new cells are placed at the port after the act reward. Not met in Act 3.
- **The stowaway tinker:** every third fight won opens a pick of one free upgrade.

**Strength in the simulator** (900 runs, taking the event against refusing it, a simple bot): nothing far too strong or too weak, but the samples are small and the bot barely plans its deck.

| Event | Runs that met it | Jumps reached, taken / refused |
| --- | --- | --- |
| Foundry twins | 16 | 24.5 / 26.8 |
| Sealed gallery | 84 | 24.8 / 24.8 |
| Shipwright’s crate | 48 | 14.9 / 15.5 |
| The stowaway tinker | 92 | 19.0 / 18.6 |

### Questions

1. **An event your ship can't take up is swapped for another on arrival**, so sensors can show one that doesn't happen. Suggested: keep it, it is rare.
2. **A fused gun can't be upgraded** afterwards. Each half keeps the upgrades it had. Suggested: keep it.
3. **The crate only pays if it is on the deck** at the station. Packed in cargo, it is collected and you get nothing. Suggested: keep it, so the cost stays deck space.

![Foundry twins](../../design/pictures/t296-foundry-twins.png)
![Picking the pair to fuse](../../design/pictures/t296-foundry-twins-pick.png)
![The fused gun in a fight](../../design/pictures/t296-foundry-twins-fight.png)
![Sealed gallery, picking the second cell](../../design/pictures/t296-sealed-gallery-second.png)
![The module behind the door](../../design/pictures/t296-sealed-gallery.png)
![Shipwright’s crate](../../design/pictures/t296-shipwrights-crate.png)
![The stowaway tinker](../../design/pictures/t296-stowaway-tinker.png)
![A deck with the crate, two welded cells and a two-cell workshop](../../design/pictures/t296-deck.png)
![The tinker's free upgrade](../../design/pictures/t296-tinker-pick.png)
![Placing the crate's three cells at the next port](../../design/pictures/t296-gift.png)

**Not checked:** a whole run by hand, and window sizes other than 1280×720.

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

## Progress log

- 2026-12-31 (development): built all four. Rules in `src/game/deckEvents.ts`, `fuse.ts`, `event.ts`, `run.ts`, `ship.ts` and `battle.ts`, content in `src/content/`, screens in `EventScene.ts`, 12 fixed-seed tests in `src/game/t296.test.ts`, four event pictures. Marked “In game” and ran `npm run docs`. The simulator bot now picks cells and gun pairs. Staged each event in headless Chrome. Two campaign test seeds moved with the larger event deck.
