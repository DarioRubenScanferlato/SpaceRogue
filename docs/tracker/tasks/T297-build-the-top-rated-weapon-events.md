---
id: T297
title: Build the top rated weapon events
epic: E5
kind: build
status: done
depends_on: []
version: beta
---

## Review brief

All three events are in beta: **Vow of one gun**, **Loaned legend** and **The grafting table**. All were approved when I built them, so none is left out. Each has its own picture. **Backdraft is the only Legendary module today, so the clerk always lends that.**

- **Vow of one gun:** you pick the gun and see its damage before and after. The others are packed, so it is only offered when the hold has room. The vowed gun can't be removed or sold, and no other weapon can be fitted.
- **Loaned legend:** the module's numbers are shown before you borrow. Any shop then offers **Keep it (30 credits)** in its panel. Until you pay, it can't be sold, upgraded or handed over at a toll.
- **The grafting table:** pick the trait, then the weapon. **Splinter** hits every ship and drone you aren't aiming at for half damage. Against a single ship with no drones it does nothing.

**Fixed on the way:** moving or packing a module used to drop everything but its upgrades, so a grown Heirloom gun lost its kills and a Glass gunner gun its doubling.

**Strength in the simulator** (1,800 runs each way, on the runs that met the event, a simple bot):

| Event | Runs | Wins, taken / refused | Jumps, taken / refused |
| --- | --- | --- | --- |
| Vow of one gun | 188 | **23.9% / 10.6%** | 29.9 / 23.6 |
| Loaned legend | 96 | 2.1% / 3.1% | 20.1 / 18.2 |
| Grafting table, Splinter | 169 | 8.3% / 10.7% | 21.1 / 21.7 |
| Grafting table, Leech | 169 | 10.7% / 10.7% | 22.0 / 21.7 |
| Grafting table, Spark | 169 | 8.9% / 10.7% | 22.1 / 21.7 |

**The vow is far too strong:** it more than doubles the win rate. The other two are close to even.

### Questions

1. **The vow's 60% is far too strong in the simulator.** Lower it? Suggested: try 40%.
2. **A borrowed module works in the station fight** and is collected only once you clear the act. Suggested: keep it, so borrowing is worth something without paying.
3. **The vow needs hold room for your other guns**, or it isn't offered. Suggested: keep it, rather than throwing guns away.

![Picking the gun for the vow](../../design/pictures/t297-vow-pick.png)
![The vowed gun at a shop](../../design/pictures/t297-vow-shop.png)
![Loaned legend](../../design/pictures/t297-loan.png)
![Keeping the loan at a shop](../../design/pictures/t297-loan-shop.png)
![The grafting table](../../design/pictures/t297-graft.png)
![Splinter hitting the other ship and the drones](../../design/pictures/t297-splinter.png)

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

## Owner note

I see a screenshot with a ship with a 5x8 grid, isn't that a bug? If so, open a separate task to fix it and mark this task as done

## Progress log

- 2026-12-31: started on `development`. All three entries read Approved, rating 4; the grafting table's T293 revision is approved, so it is built.
- Found on the way: moving or packing a module dropped everything but its upgrades, so a grown Heirloom gun lost its kills and a Glass gunner gun its doubling. A failing test came first (`src/game/t297.test.ts`), then the fix in `placeModule` and `stowModule`.
- 2026-12-31: built all three. Rules in `src/game/event.ts`, `deckEvents.ts`, `battle.ts` (grafts), `port.ts` (vow, loan); content in `src/content/events.ts`; pictures in `eventArt.ts`. Campaign test seeds moved because the event deck grew.
- Verified: `npm test` (998 passed) and `npm run typecheck`; played the three events, a shop with each result and a Splinter fight in muted headless Chrome. The simulator (1,800 runs each way) finds the vow far too strong.
- Not checked: a whole run by hand with a loan collected at a real station fight (covered by a test), and the sound of the new fight.
- 2026-12-31: owner note on the 5×8 grid. Not a game bug, so no task was opened: my screenshot script swapped in a blank 8 by 5 deck to have room for test modules (`widen` in the throwaway harness). Ships in the game don't get that deck. Marked done as the note asks. The vow stays at 60% damage; the card's question on lowering it was not answered.
