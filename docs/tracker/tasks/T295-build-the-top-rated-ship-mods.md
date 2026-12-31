---
id: T295
title: Build the top rated ship mods
epic: E7
kind: build
status: in_review
depends_on: []
version: beta
---

## Review brief

All four ship mods are in beta: **Dead man’s switch** (38), **Overflow coil** (27), **Chain reaction** (36) and **Scar tissue** (34). All four were approved when I built them, so none is left out. Shops offer them beside the other ship mods, one of each per ship.

**What Overflow coil's damage does.** It hits the ship your first gun is aimed at. Shields absorb it first, plating reduces it, and it can't miss. It keeps burning fuel while storage is full.

**Strength in the simulator** (900 runs each, the same starting ships and routes; a simple bot plays):

| Loadout | Runs won | Jumps reached |
| --- | --- | --- |
| No extra mod | 2.2% | 15.7 |
| Reinforced ribs (for scale) | 3.4% | 16.9 |
| Dead man’s switch | 3.1% | 17.0 |
| Overflow coil | 3.7% | 16.6 |
| Chain reaction | 2.0% | 15.8 |
| Scar tissue | 5.4% | 18.6 |

- **Scar tissue is far too strong:** more than double the win rate, because it grows the hull in almost every hard fight.
- **Chain reaction does nothing measurable** for the bot, which rarely fights two ships or drones. It should be worth more to a player who picks splits.

### Questions

1. **Should Scar tissue be weaker?** Suggested: yes, +2 maximum hull and repair 2 instead of 4 and 4.
2. **I drop the rest of the volley that sets off Dead man’s switch.** Without this, one pellet is stopped and the next one kills you, so the mod is nearly useless against multi-shot guns. Suggested: keep it.
3. **“Gain 4 maximum hull and repair 4”** is read as +4 maximum and +4 current hull in total, not +8. Suggested: keep it.

![The shop offering Dead man’s switch, Overflow coil and Chain reaction](../../design/pictures/t295-offers.png)
![Scar tissue on the shop's shelf](../../design/pictures/t295-offers-scar.png)
![Dead man’s switch and Scar tissue going off in a fight](../../design/pictures/t295-switch.png)
![The result screen saying what changed](../../design/pictures/t295-result.png)

**Not checked:** a whole run by hand, and window sizes other than 1280×720.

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

## Progress log

- 2026-12-31 (development): started. All four entries are approved, the two revisions included, so all four are in scope.
- 2026-12-31 (development): built all four. Rules in `src/game/battle.ts`, `run.ts` and `port.ts`, values in `src/content/port.ts`, 12 fixed-seed tests in `src/game/t295.test.ts`, icons, fight notices and the result line. Marked “In game” and ran `npm run docs`. Simulated as above and played the shop, a fight and the result in headless Chrome. Some campaign test seeds moved because the shop stock grew.
