---
id: T304
title: Propose ten ship parts and the events that give them
epic: E10
kind: build
status: in_review
depends_on: [D64]
version: beta
---

## Review brief

Ten new ship parts and four events are waiting in [batch 13](http://localhost:5180/#/approvals/batch-13). Text only; nothing is drawn or built. Numbers are first drafts and not simulated.

| Part | Type | Cells | Bonus |
| --- | --- | --- | --- |
| Gull wings | Wings | 4 | Thrusters use half the energy |
| Lattice sails | Wings | 2 | Shields recharge 25% faster |
| Long-haul nacelles | Thrusters | 2 | Every jump costs 1 less fuel, never below 1 |
| Afterburner cluster | Thrusters | 2 | 25% more evasion for the first 10 seconds of a fight |
| Broadside racks | Weapon racks | 4, guns only | A gun on a rack recharges 20% faster |
| Magazine pylons | Weapon racks | 2 | The first two ammo volleys of a fight are free |
| Broker’s bridge | Cockpit | 2 | Shops charge 20% less for modules, mods and upgrades |
| Field surgery | Cockpit | 1 | Each fight won repairs 2 hull |
| Dazzle paint | Paint | 0 | Enemy guns start 2 seconds behind |
| Sunburst gold | Paint | 0 | Reactors burn 25% less fuel |

| Event | Gives | Terms |
| --- | --- | --- |
| The paint booth | Either paint | 35 credits, or leave |
| Racer’s wreck | Wings or thrusters | 5 hull, or leave |
| Breaker’s yard | A weapon rack or cockpit | 60 credits or 6 ore, or leave |
| The welder’s new stock | Any new part but paint | As the welder charges today |

Questions:

1. Ten station upgrades you approved in [batch 11](http://localhost:5180/#/approvals) have no type and no build task. Add one, after T306? Suggested: yes, with these types. Weapon racks: Firing chain, Overvolt rails, Point-defence turret, Prow lance. Wings: Charged emitters. Thrusters: Reclaimer, Spite dynamo. Cockpit: Overhaul gantry, Dock crane, Salvage boom.

## Goal

You can approve, reject or rework each new ship part, and each event that gives one, before anything is built or drawn.

## Requirements

- Owner request (2026-12-31): "Add 10 new ship parts", earned "along with a bonus after a boss, or in particular events".
- Propose at least ten parts, spread over the types in D64. Include paint parts, which add no cells.
- Each says its name, type, how it changes the look, which cells it adds and where, its bonus and what it works with. The owner's example: Gull Wings, with cells on the wings and "thrusters consume 50% energy".
- No significant drawbacks (D60). Each bonus fits in one sentence and matters in ordinary play (T219, T220).
- Say which events give ship parts, new or existing, and on what terms.
- Text only, listed in Content approvals. No art or game code.

## Done when

- The proposals appear in Content approvals and the review card lists them all.
- Run `npm test` and `npm run typecheck`.

## Progress log

- 2026-12-31: started on `development`.
- 2026-12-31: wrote ten parts and four events in `docs/content/ship-parts.md` (batch 13), and listed the file in the content README. All 14 show in Content approvals. `npm test` 1035 passed, `npm run typecheck` clean. Not checked: balance, and whether each look reads at fight scale.
