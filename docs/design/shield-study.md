# Shield comparison (T203)

## Before the change

Rechargeable shields started full. Each shield filled **one point at a time** after taking damage. Two limits applied together. A Deflector screen needed 10 energy for one point and could take at most 1 energy per second, even with a full reactor. At half power the same point took 20 seconds. Weapons got first pick of automatic power, so some shields had no power at all. Slow, Stun and an empty reactor could delay them further. An enemy shield instead ran on a free timer, independent of its guns.

| Shield | Opening points | Time and cost per point | What made it different |
| --- | ---: | --- | --- |
| Deflector screen | 2 | 10 s, 10 energy | Basic two-cell shield |
| Heavy screen | 5 | 10 s, 10 energy | Larger buffer, same recovery |
| Flicker screen | 1 | 4 s, 6 energy | Quick, but could only stop one damage at a time |
| Pip screen | 1 | 12 s, 6 energy | One cell, only half an energy per second |
| Bastion lattice | 2 plus one per other shield | 10 s, 10 energy | Benefits from a shield-heavy deck |
| Idle-charge screen | 3 | 5 s at full reactor storage | Stops charging whenever stored energy drops below full |
| Fuel-fed barrier | 3 | 6 s, one fuel buys two points | No power needed, waits for fuel to finish |
| Ablative shell | 6 | Never | A disposable buffer for each battle |
| Emergency bubble | 0 | Never | Once below half hull, spends 5 stored energy for 5 points |
| Mirror veil | 2 | 10 s, 10 energy | Reflects one damage when it catches the entire hit |
| Siphon screen | 3 | 10 s, 10 energy | Returns one energy per damage stopped |
| Hardened screen | 3 | 10 s, 10 energy | Blocks piercing and resists breakers |
| Damper screen | 2 | 10 s, 10 energy | Weakens the attacker for two seconds when hit |
| Surge lattice | 3 | 8 s, 4 energy | Overclocking took 4 s and 8 energy, costing one hull every third point |

## What changed

Rechargeable shields open empty. A Deflector makes a point in three seconds for three energy. Heavy makes one in two seconds at the same power but twice the space. Flicker packs faster recovery into two cells at 1.5 energy/s. Only Ablative opens full. Its four points have to last the whole fight. Emergency bubble waits for low hull. Enemy screens now compete with guns for reactor power and open empty too.

## Matched fights

Run `npm run sim -- --shields` for current numbers. Each column gives **win rate / mean hull lost** over 100 fights per row, including losses. Ten Act 1 enemy types each use seeds 1–10. Each pass covers 4,200 fights. Both sides use the rules of their column, so the control changes too.

The trial ship has 22 hull, a Cargo hold, a Pulse laser, 35 fuel, no ammo and the listed addition. Use opening beta allocation with no further inputs. Count timeouts at 180 seconds as non-wins. Fission leaves 0.5 energy/s after the laser. Devices needing a whole unit stay idle. Twin-loop leaves 2 energy/s. The trial measures single battles, excludes bosses and does not price fuel over a route or optimise placement and manual power shifts.

| Addition | Cells | Fission before | Fission after | Twin-loop before | Twin-loop after |
| --- | ---: | ---: | ---: | ---: | ---: |
| None | 0 | 81% / 9.71 | 80% / 9.91 | 81% / 9.71 | 80% / 9.91 |
| Deflector screen | 2 | 87% / 7.68 | 90% / 7.53 | 88% / 6.73 | 90% / 4.62 |
| Heavy screen | 4 | 90% / 4.33 | 90% / 4.67 | 90% / 3.99 | 90% / 3.01 |
| Flicker screen | 2 | 84% / 8.65 | 90% / 5.79 | 84% / 7.66 | 90% / 4.08 |
| Pip screen | 1 | 84% / 8.65 | 80% / 8.03 | 84% / 8.65 | 80% / 8.03 |
| Bastion lattice | 2 | 87% / 7.68 | 90% / 7.53 | 88% / 6.73 | 90% / 4.62 |
| Idle-charge screen | 3 | 90% / 5.69 | 90% / 8.15 | 90% / 4.22 | 90% / 3.71 |
| Fuel-fed barrier | 3 | 90% / 4.44 | 90% / 4.67 | 90% / 4.44 | 90% / 4.67 |
| Ablative shell | 3 | 90% / 4.05 | 90% / 6.18 | 90% / 4.05 | 90% / 6.18 |
| Emergency bubble | 2 | 90% / 9.37 | 90% / 9.37 | 90% / 9.37 | 90% / 9.37 |
| Mirror veil | 3 | 87% / 7.11 | 90% / 6.81 | 90% / 6.16 | 90% / 4.18 |
| Siphon screen | 3 | 90% / 6.27 | 90% / 6.97 | 90% / 5.40 | 90% / 3.76 |
| Hardened screen | 4 | 90% / 5.97 | 90% / 6.74 | 90% / 5.10 | 90% / 3.24 |
| Damper screen | 3 | 87% / 7.68 | 90% / 7.53 | 88% / 6.73 | 90% / 4.62 |
| Surge lattice | 3 | 90% / 4.74 | 90% / 4.67 | 90% / 4.74 | 90% / 4.67 |
| Needle laser | 1 | 85% / 8.36 | 87% / 8.19 | 90% / 6.24 | 90% / 6.37 |
| Disruptor | 3 | 90% / 7.54 | 87% / 7.78 | 100% / 5.23 | 100% / 5.57 |
| Vector jets | 2 | 81% / 9.71 | 80% / 9.91 | 86% / 7.61 | 86% / 7.90 |
| Combat thrusters | 3 | 81% / 9.71 | 80% / 9.91 | 91% / 6.82 | 91% / 7.21 |
| Repair gantry | 4 | 84% / 9.39 | 80% / 9.62 | 84% / 8.49 | 80% / 8.80 |
| Targeting array | 3 | 81% / 9.71 | 80% / 9.91 | 90% / 7.82 | 87% / 7.93 |

Deflector saved 0.15 more hull per Fission fight and 2.11 more on Twin-loop. Heavy protects more hull on both reactors. Disruptor won every Twin-loop trial, while Heavy lost less hull on average. A 90% tie hides differences in hull cost. Keep an eye on Surge versus Deflector, and on Pip’s inability to change wins here. Fuel-fed competes well on hull but spends route fuel. Test these trade-offs over full runs before further tuning.

## Slow volleys and reactor wear (T217)

The current `npm run sim -- --shields` report covers 9,000 fights. Each cell below shows **wins out of 100 / mean hull lost / mean fuel used**. Use ten generated variants of each Act 1 enemy, seeds 1–10, a 22-hull trial ship, Cargo hold and 35 fuel. Both sides start fresh. All fights count, including losses and any still unresolved after 180 seconds. Each row uses stock modules with automatic opening power, no targeting or manual adjustments. The deck is deliberately large enough to remove fit as a variable.

| Weapons | Shield | Fission | Twin-loop | Overdrive |
| --- | --- | ---: | ---: | ---: |
| Pulse laser | Flywheel or none | 80 / 9.91 / 2.47 | 80 / 9.91 / 2.19 | 80 / 10.82 / 1.88 |
| Ion cannon | Flywheel | 87 / 7.26 / 2.60 | 87 / 7.26 / 2.34 | 85 / 8.39 / 1.86 |
| Ion cannon | Heavy | 90 / 4.91 / 2.69 | 90 / 3.21 / 2.58 | 90 / 4.45 / 2.41 |
| Ion cannon and Rail driver | None | 82 / 9.32 / 2.62 | 96 / 6.61 / 2.34 | 100 / 6.32 / 1.52 |
| Ion cannon and Rail driver | Flywheel | 90 / 6.67 / 2.65 | 100 / 3.11 / 2.34 | 100 / 2.80 / 1.52 |

Overdrive saves fuel, but a lone Pulse laser cannot use all that output. It loses more hull than Twin-loop for the same wins. With both slow weapons, automatic allocation leaves no power for Heavy or Deflector. Both match the unshielded result. The Flywheel works without that power. A human pilot could give up some weapon speed to change this comparison. Try that before adjusting prices or recharge rates. The runs do not measure purchase cost, deck pressure or later acts.
