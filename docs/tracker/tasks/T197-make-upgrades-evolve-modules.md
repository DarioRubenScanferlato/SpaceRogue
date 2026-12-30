---
id: T197
title: Make upgrades evolve modules, with balanced value
epic: E4
kind: build
status: done
depends_on: [T203]
version: beta
priority: high
---

## Review brief

**Check the cooldown bar on the selected module.** A violet segment and ↓ show how much disappears. A blue segment and ↑ show how much is added. The arrows describe direction, so a shorter cooldown is a benefit. Hovering over Upgrade shows the numbers alongside the bars and leaves both visible. I recommend keeping both cues. Can you spot the change before clicking?

![Rail driver · cooldown falls from 8 to 7.7 seconds](../../design/pictures/t197-bars-railcost.png)
![Long rail · 7.7 to 7.5 seconds](../../design/pictures/t197-bars-rail.png)
![Shield recharge](../../design/pictures/t197-bars-shieldcost.png)
![Jets and energy demand](../../design/pictures/t197-bars-jetscost.png)
![Reactor output](../../design/pictures/t197-bars-corecost.png)
![Cargo space](../../design/pictures/t197-bars-podcost.png)
![Repair interval and cost](../../design/pictures/t197-bars-repaircost.png)
![Upgraded gun in the staged fight](../../design/pictures/t197-bars-hover.png)
![Six refitted modules in combat](../../design/pictures/t197-bars-firing.png)

Both upgrades now have distinct names, visible rails on the fitted part, and stats matched to its role. Rail driver hits harder. Needle laser cycles faster and draws less power. Disruptor suppresses shield recovery longer. The price stays at 50 credits per step. Free grants use the same forms.

Across 73 modules and two levels, the median gain rose from 1.90 to 4.48 percentage points. The largest gain fell from 26.21 to 7.59. **67 of 146** steps meet the suggested 3.36–5.60 band. 25 steps changed no wins, down from 58. Cargo and route bonuses need a separate economic comparison.

**Review**. Accept these two levels for beta playtesting? I recommend keeping the common price until we measure cargo savings over a route. [Forms and costs](../../content/upgrades.md) · [Method and every exception](../../design/upgrade-study.md).

In Chrome I staged a six-module beta deck and 600 credits, bought each upgrade twice through the normal controls, and fought the Corsair cutter. Click a fitted part to preview the next name and stats. Hover the gun in combat for its effective numbers. Event grants and a discounted configuration were checked through the shared rules. The Derelict tender UI belongs to T210. Whole-run economy remains unverified.

Each row below gives the win-rate gain in percentage points over the previous rank, using the same 290 generated opponents and starting conditions. An asterisk marks a result outside the band.

| Module | Old I | New I | Old II | New II |
| --- | ---: | ---: | ---: | ---: |
| Fission core | 11.38 | 6.90 ∗ | 7.59 | 4.48 |
| Lean burner | 11.38 | 6.90 ∗ | 7.59 | 4.48 |
| Surge core | 11.38 | 6.90 ∗ | 7.59 | 4.48 |
| Pulse laser | 9.65 | 5.17 | 7.93 | 6.21 ∗ |
| Ion cannon | 4.48 | 4.48 | 5.52 | 5.52 |
| Rail driver | 4.83 | 5.52 | 4.48 | 5.86 ∗ |
| Ember needle | 8.97 | 5.86 ∗ | 6.90 | 5.52 |
| Split beam | 15.17 | 5.86 ∗ | 10.00 | 5.86 ∗ |
| Cargo pod | 0.00 | 0.00 ∗ | 0.00 | 0.00 ∗ |
| Cargo hold | 0.00 | 0.00 ∗ | 0.00 | 0.00 ∗ |
| Cargo rack | 0.00 | 0.00 ∗ | 0.00 | 0.00 ∗ |
| Twin-loop core | 6.21 | 6.21 ∗ | 2.41 | 2.41 ∗ |
| Breeder core | 8.97 | 4.48 | 6.21 | 7.59 ∗ |
| Blast core | 1.38 | 1.38 ∗ | 0.00 | 0.00 ∗ |
| Deep-well core | 8.97 | 4.48 | 6.21 | 7.59 ∗ |
| Twin pulse | 7.59 | 5.86 ∗ | 4.14 | 4.14 |
| Slug cannon | 5.17 | 5.86 ∗ | 3.10 | 5.86 ∗ |
| Flechette rack | 11.72 | 5.17 | 3.10 | 5.86 ∗ |
| Disruptor | 7.59 | 4.83 | 7.93 | 5.86 ∗ |
| Needle laser | 26.21 | 6.55 ∗ | 13.10 | 3.79 |
| Siege lance | 2.76 | 4.83 | 1.03 | 7.24 ∗ |
| Plasma thrower | 16.55 | 6.55 ∗ | 11.38 | 5.86 ∗ |
| Spike driver | 5.86 | 3.45 | 5.52 | 5.52 |
| Ward hammer | 1.72 | 3.79 | 2.07 | 2.41 ∗ |
| Flash boiler | 4.83 | 5.52 | 5.17 | 6.90 ∗ |
| Cascade beam | 1.38 | 6.21 ∗ | 5.17 | 3.79 |
| Side pod | 0.00 | 0.00 ∗ | 0.00 | 0.00 ∗ |
| Bulk hold | 0.00 | 0.00 ∗ | 0.00 | 0.00 ∗ |
| Armoured hold | 0.00 | 6.90 ∗ | 0.00 | 5.86 ∗ |
| Compressed hold | 0.00 | 0.00 ∗ | 0.00 | 0.00 ∗ |
| Trade hold | 0.00 | 0.00 ∗ | 0.00 | 0.00 ∗ |
| Fuel bladder | 0.00 | 0.00 ∗ | 0.00 | 0.00 ∗ |
| Ammo magazine | 0.00 | 5.86 ∗ | 0.00 | 5.17 |
| Vector jets | 5.17 | 4.83 | 4.14 | 3.45 |
| Combat thrusters | 7.93 | 3.45 | 0.00 | 4.48 |
| Afterburner | 0.00 | 4.14 | 0.00 | 6.55 ∗ |
| Fuel-injected thrusters | 4.14 | 3.45 | 6.21 | 4.83 |
| Feint jets | 8.62 | 4.83 | 4.14 | 6.21 ∗ |
| Micro-jets | 5.17 | 5.17 | 3.79 | 3.45 |
| Drift fins | 1.38 | 3.79 | 2.41 | 6.21 ∗ |
| Hull bracing | 3.45 | 5.86 ∗ | 2.41 | 5.52 |
| Capacitor bank | 0.00 | 0.00 ∗ | 0.00 | 0.00 ∗ |
| Fuel recycler | 0.00 | 0.00 ∗ | 0.00 | 0.00 ∗ |
| Shield amplifier | 1.72 | 3.79 | 0.00 | 1.72 ∗ |
| Keel frame | 0.00 | 6.21 ∗ | 0.00 | 6.21 ∗ |
| Salvage arm | 0.00 | 0.00 ∗ | 0.00 | 0.00 ∗ |
| Kindling injector | 11.38 | 3.45 | 5.17 | 7.24 ∗ |
| Rhythm counter | 2.07 | 4.83 | 2.76 | 5.17 |
| Emergency vent | 0.00 | 6.55 ∗ | 0.00 | 5.52 |
| Targeting array | 7.59 | 7.59 ∗ | 4.14 | 4.14 |
| Damage control | 0.00 | 5.86 ∗ | 0.00 | 4.48 |
| Repair gantry | 0.34 | 4.83 | 0.00 | 5.17 |
| Ammo fabricator | 0.00 | 0.00 ∗ | 0.00 | 0.00 ∗ |
| Deflector screen | 1.03 | 2.76 ∗ | 0.00 | 3.79 |
| Heavy screen | 0.00 | 4.14 | 0.00 | 4.83 |
| Flicker screen | 1.38 | 2.76 ∗ | 0.00 | 3.79 |
| Pip screen | 10.69 | 1.72 ∗ | 1.72 | 2.07 ∗ |
| Bastion lattice | 0.00 | 6.21 ∗ | 0.00 | 3.45 |
| Idle-charge screen | 0.00 | 3.79 | 0.00 | 5.86 ∗ |
| Fuel-fed barrier | 0.00 | 3.79 | 0.00 | 3.45 |
| Ablative shell | 6.21 | 6.21 ∗ | 3.79 | 6.55 ∗ |
| Emergency bubble | 7.24 | 5.86 ∗ | 3.45 | 4.83 |
| Mirror veil | 0.34 | 4.14 | 0.00 | 5.52 |
| Siphon screen | 0.00 | 3.45 | 0.00 | 3.79 |
| Hardened screen | 0.00 | 4.83 | 0.00 | 2.41 ∗ |
| Escape burner | 1.38 | 5.52 | 2.41 | 6.55 ∗ |
| Tar launcher | 3.10 | 3.79 | 2.41 | 4.48 |
| Leech beam | 4.14 | 5.52 | 1.72 | 5.52 |
| Arc net | 2.41 | 5.17 | 4.14 | 4.48 |
| Painter laser | 8.97 | 3.79 | 2.41 | 6.55 ∗ |
| Damper screen | 1.03 | 3.45 | 0.00 | 6.21 ∗ |
| Surge lattice | 0.00 | 3.10 ∗ | 0.00 | 3.79 |
| Opportunist targeter | 1.72 | 3.79 | 2.07 | 2.07 ∗ |
| Overdrive core | — | 4.83 | — | 1.03 ∗ |
| Flywheel barrier | — | 2.41 ∗ | — | 12.76 ∗ |

The two T217 additions have no pre-refit baseline. Overdrive wins 247 of 290 fights by rank I, leaving little room for extra generation to help. Flywheel needs a slow volley. With Rail driver it wins 191, 198 and 235 fights. The first upgrade extends shield life by one second. The second also adds a point per volley, crossing damage thresholds. The Pulse laser control never activates it. Test other slow guns before changing the price.

## Goal

Make an upgrade feel like getting a clearly better module, and worth about the same whichever module it goes into. The owner finds the current `+1` style weak and uneven between modules.

## Requirements

- An upgrade changes a module significantly: a visible step up in quality, such as a new behaviour or a large change to how it plays, not only one more point.
- Owner clarification (28 December). Match each upgrade to the module’s theme. Compare sustained output, cooldown, resource demand and breakpoints. A flat +1 per hit systematically favours short cooldowns. Change different stats or combine them where that better fits the module.
- Every upgradeable module of every type has its own upgraded form at each level. Today a module can be upgraded twice.
- Upgrades raise win rate by roughly the same amount across modules. Measure this with `npm run sim -- --upgrades`, extending it to every module and level, on fixed seeds and matched fights.
- Suggestion: aim for every upgrade within about a quarter of the median win-rate gain, and report the ones that can't get there. Price may differ only if the gain does.
- Cover upgrades from the port, rewards, events and discounts. The name, art and hover details show what an upgraded module became.
- Update `docs/design/run-start.md` and the generated catalogues.

## Done when

- The review brief has a table of win-rate gain for each module and level, before and after.
- No upgrade is only a small numeric bump, and the spread of gains is within the target or each exception is explained.
- Buying each kind of upgrade and using it in a fight works in the browser, with screenshots.
- `npm test` and `npm run typecheck` pass.

## Owner note

you still can't see when a stat decreases, only when it increases

## Progress log

- 2026-12-28, `main`. Started implementation.
- 2026-12-28, `main`. Implemented both forms across 73 modules and scaling for recovered equipment. Measured 63,510 fixed fights per pass. Verified twelve purchases, rank previews, hover and live combat in staged Chrome. Docs, build (existing chunk warning), typecheck and tests passed. Outliers listed in review. T228 covers whole-run value and T210 owns the event interaction.
- 2026-12-29, `main`. Show every changed stat on Upgrade hover, including cooldown reductions.
- 2026-12-29, `main`. Added the Upgrade hover comparison and tested both ranks across stock modules. Chrome verified twelve staged purchases and combat. Replayed 75 modules with a slow partner for Flywheel. Typecheck and 679 tests passed. T228 still covers campaign value. Owner to judge readability.
- 2026-12-29, `main`. Show decreases in the actual preview bars and keep them visible while hovering.
- 2026-12-29, `main`. Replaced the positive-only bar with a highlighted interval and direction arrows. Moved hover details beside the bars. Verified both ranks for six module types and combat in staged Chrome. Build, typecheck and all 680 tests passed. Owner to confirm the new indicators.
