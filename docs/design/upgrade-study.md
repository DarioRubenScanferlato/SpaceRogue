# Upgrade comparison (T197)

Both upgrades now have distinct names, visible rails on the fitted part, and stats matched to its role. Rail driver hits harder. Needle laser cycles faster and draws less power. Disruptor suppresses shield recovery longer. The price stays at 50 credits per step. Free grants use the same forms.

Across 73 modules and two levels, the median gain rose from 1.90 to 4.48 percentage points. The largest gain fell from 26.21 to 7.59. **67 of 146** steps meet the suggested 3.36–5.60 band. 25 steps changed no wins, down from 58. Cargo and route bonuses need a separate economic comparison.

Each row below gives the win-rate gain in percentage points over the previous rank, using the same 290 generated opponents and starting conditions. An asterisk marks a result outside the band.

## Method

Run `npm run sim -- --upgrades`. The opening section retains T128’s starter comparison. The second section lists the partners and raw wins for each rank. Baseline measurements used the previous upgrades after T203. The new pass used identical ship and opponent seeds. Each pass simulates 63,510 battles across 29 non-boss templates drawn from all three acts, with ten seeds per template. No random ship mods, manual changes, targeted drones or escape. A timeout at 180 seconds counts as a non-win.

Start with a 22-hull deck, preserving the same damage (seed × 7 modulo 16), 20 fuel and 15 ammo, or 3 ammo for the fabricator. A Twin-loop core and Pulse laser anchor most trials. Reactors drive three guns. Conditional modules have fixed partners such as Ember needle for the injector. Partners stay fixed across ranks and versions. These are tuning encounters. The same seeds were used to tune and measure, so the results need independent playtests. Individual generated salvage rolls have no fixed catalogue row.

## Results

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

## Why some steps miss the target

These are likely explanations from the rules and test loadouts. A single additional win moves the result by 0.345 points. The target is a guide to tuning and does not establish a statistically significant difference.

| Module | Interpretation |
| --- | --- |
| Fission core | Output crosses a half-unit allocation step shared by three guns. Unused power cannot shorten a full-rate cycle. |
| Lean burner | Output crosses a half-unit allocation step shared by three guns. Unused power cannot shorten a full-rate cycle. |
| Surge core | Output crosses a half-unit allocation step shared by three guns. Unused power cannot shorten a full-rate cycle. |
| Pulse laser | Shorter cycles sometimes fit an extra volley before the enemy fires. Saving energy alone adds no shots at full allocation. |
| Rail driver | Heavy volleys cross whole-hit kill thresholds. A small timing change can also preempt a lethal shot. |
| Ember needle | Earlier hits can apply heat before the next decay tick. |
| Split beam | Each earlier volley moves several hits across the kill threshold. |
| Cargo pod | Same supplies at all ranks. Space, trade and jump savings only change the route. |
| Cargo hold | Same supplies at all ranks. Space, trade and jump savings only change the route. |
| Cargo rack | Same supplies at all ranks. Space, trade and jump savings only change the route. |
| Twin-loop core | Output crosses a half-unit allocation step shared by three guns. Unused power cannot shorten a full-rate cycle. |
| Breeder core | Output crosses a half-unit allocation step shared by three guns. Unused power cannot shorten a full-rate cycle. |
| Blast core | Six output nearly powers all three guns already. Extra fuel endurance falls outside this test. |
| Deep-well core | Output crosses a half-unit allocation step shared by three guns. Unused power cannot shorten a full-rate cycle. |
| Twin pulse | Each earlier volley moves several hits across the kill threshold. |
| Slug cannon | Shorter cycles sometimes fit an extra volley before the enemy fires. Saving energy alone adds no shots at full allocation. |
| Flechette rack | Each earlier volley moves several hits across the kill threshold. |
| Disruptor | Shorter cycles sometimes fit an extra volley before the enemy fires. Saving energy alone adds no shots at full allocation. |
| Needle laser | Shorter cycles sometimes fit an extra volley before the enemy fires. Saving energy alone adds no shots at full allocation. |
| Siege lance | Heavy volleys cross whole-hit kill thresholds. A small timing change can also preempt a lethal shot. |
| Plasma thrower | Earlier hits can apply heat before the next decay tick. |
| Ward hammer | This shield pairing already wins 250 of 290 fights. Some shots land without enough stored points to use the raised ceiling. |
| Flash boiler | Heavy volleys cross whole-hit kill thresholds. A small timing change can also preempt a lethal shot. |
| Cascade beam | Shorter cycles sometimes fit an extra volley before the enemy fires. Saving energy alone adds no shots at full allocation. |
| Side pod | Same supplies at all ranks. Space, trade and jump savings only change the route. |
| Bulk hold | Same supplies at all ranks. Space, trade and jump savings only change the route. |
| Armoured hold | The permanent hull increase buys an extra enemy hit on damaged starts. |
| Compressed hold | Same supplies at all ranks. Space, trade and jump savings only change the route. |
| Trade hold | Same supplies at all ranks. Space, trade and jump savings only change the route. |
| Fuel bladder | Same supplies at all ranks. Space, trade and jump savings only change the route. |
| Ammo magazine | Fifteen rounds keep the improved feed active for more volleys. |
| Afterburner | A dodge must prevent a lethal hit or buy a final shot. The sample uses the same seeded dodge rolls. |
| Feint jets | A dodge must prevent a lethal hit or buy a final shot. The sample uses the same seeded dodge rolls. |
| Drift fins | A dodge must prevent a lethal hit or buy a final shot. The sample uses the same seeded dodge rolls. |
| Hull bracing | The additional hull often survives a complete extra volley. |
| Capacitor bank | Opening allocation caps gun demand at generation. The player would need to allocate above output to spend the reserve. |
| Fuel recycler | Twenty fuel already covers these fights. Travel savings accrue between fights. |
| Shield amplifier | The single Pip fills before another hit. More shields would also benefit from the global bonus. |
| Keel frame | Lowering the cell threshold counts more of this deck at once. |
| Salvage arm | The reward arrives after victory. |
| Kindling injector | Faster Ember volleys stack heat before the next decay tick. |
| Emergency vent | Extra hull keeps a damaged ship alive through another volley. |
| Targeting array | The pilot can sustain the bonus on every Pulse shot here. Multiple guns can benefit too. |
| Damage control | Hull works against every opponent. Cooling matters only against heat. |
| Ammo fabricator | Three starting rounds and the stock mill already sustain this single cannon through most fights. |
| Deflector screen | Recovery has to beat the next enemy shot. Extra points help only when the old cap filled, and piercing bypasses ordinary screens. |
| Flicker screen | Recovery has to beat the next enemy shot. Extra points help only when the old cap filled, and piercing bypasses ordinary screens. |
| Pip screen | A single cell can still hold only one point. Fast recovery cannot absorb more of a single volley. |
| Bastion lattice | Recovery has to beat the next enemy shot. Extra points help only when the old cap filled, and piercing bypasses ordinary screens. |
| Idle-charge screen | Recovery has to beat the next enemy shot. Extra points help only when the old cap filled, and piercing bypasses ordinary screens. |
| Ablative shell | Recovery has to beat the next enemy shot. Extra points help only when the old cap filled, and piercing bypasses ordinary screens. |
| Emergency bubble | A cheaper trigger works earlier on damaged starts. |
| Hardened screen | Recovery has to beat the next enemy shot. Extra points help only when the old cap filled, and piercing bypasses ordinary screens. |
| Escape burner | The trial counts dodges only. Escaping forfeits victory. |
| Painter laser | Shorter cycles sometimes fit an extra volley before the enemy fires. Saving energy alone adds no shots at full allocation. |
| Damper screen | Recovery has to beat the next enemy shot. Extra points help only when the old cap filled, and piercing bypasses ordinary screens. |
| Surge lattice | Recovery has to beat the next enemy shot. Extra points help only when the old cap filled, and piercing bypasses ordinary screens. |
| Opportunist targeter | Tar and Needle already win 270 of 290 starts. Only a few fights can still flip. |

## Later additions (T217)

| Module | Old I | New I | Old II | New II |
| --- | ---: | ---: | ---: | ---: |
| Overdrive core | — | 4.83 | — | 1.03 ∗ |
| Flywheel barrier | — | 2.41 ∗ | — | 12.76 ∗ |

The two T217 additions have no pre-refit baseline. Overdrive wins 247 of 290 fights by rank I, leaving little room for extra generation to help. Flywheel needs a slow volley. With Rail driver it wins 191, 198 and 235 fights. The first upgrade extends shield life by one second. The second also adds a point per volley, crossing damage thresholds. The Pulse laser control never activates it. Test other slow guns before changing the price.

## Upgrades over whole runs (T228)

Run `npm run sim -- --upgrade-runs`. Seeds 9000–9199, all three offered ships, 600 runs per row, three acts. Each pair shares the seed, ship, lane and starting supplies, and is identical until the purchase. The pilot takes cautious routes and moves power by hand twice a second. **First call** buys the upgrade ahead of repairs and new modules. **Spare** buys it with what they leave. Both levels cost 50.

| Purchase | When | Paid runs | Left for Act 2 / 3 / won | Wins, points | Jumps | Credits at Act 2 | Fuel | Ammo | Free cargo | Trade credits | No room per run |
| --- | --- | ---: | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Save the credits | - | - | 40% / 16% / 8% | | | | | | | | 0.5 |
| Save, fitting thrusters | - | - | 37% / 15% / 8% | | | | | | | | 0.5 |
| weapon to level 1 | First call | 153 | 38% / 14% / 7% | -3.9 ± 5.1 | -3.8 ± 1.8 | -13.1 | -3.1 | -2.6 | +6.1 | -1.2 | 0.3 |
| weapon to level 1 | Spare | 89 | 40% / 16% / 9% | +2.2 ± 7.0 | -0.2 ± 1.8 | -15.9 | -1.6 | -1.0 | +3.2 | +0.3 | 0.4 |
| weapon to level 2 | First call | 185 | 37% / 13% / 7% | -5.4 ± 4.7 | -3.7 ± 1.5 | -19.3 | -2.5 | -2.0 | +4.7 | -1.3 | 0.3 |
| weapon to level 2 | Spare | 115 | 40% / 16% / 9% | +0.9 ± 5.7 | -0.3 ± 1.4 | -20.8 | -1.1 | -0.6 | +2.0 | +0.0 | 0.4 |
| reactor to level 1 | First call | 185 | 35% / 12% / 6% | -7.0 ± 4.3 | -5.5 ± 1.5 | -20.7 | -1.4 | -2.5 | +3.9 | -2.0 | 0.3 |
| reactor to level 1 | Spare | 114 | 39% / 15% / 8% | -2.6 ± 4.5 | -2.1 ± 1.2 | -22.4 | -0.5 | -0.7 | +1.2 | -0.6 | 0.4 |
| reactor to level 2 | First call | 185 | 35% / 12% / 6% | -6.5 ± 4.1 | -5.5 ± 1.5 | -21.1 | -1.4 | -2.3 | +3.7 | -2.0 | 0.3 |
| reactor to level 2 | Spare | 115 | 39% / 15% / 8% | -1.7 ± 4.2 | -2.0 ± 1.2 | -23.2 | -0.5 | -0.7 | +1.2 | -0.5 | 0.4 |
| shield to level 1 | First call | 52 | 41% / 18% / 10% | +21.2 ± 13.5 | +4.2 ± 3.2 | -20.1 | -1.3 | -1.4 | +3.1 | +1.5 | 0.4 |
| shield to level 1 | Spare | 39 | 41% / 17% / 10% | +23.1 ± 13.4 | +4.7 ± 3.4 | -20.1 | +0.1 | 0.0 | -0.1 | +3.4 | 0.4 |
| shield to level 2 | First call | 53 | 41% / 18% / 10% | +20.8 ± 13.3 | +4.1 ± 3.1 | -19.5 | -1.2 | -1.4 | +3.0 | +1.8 | 0.4 |
| shield to level 2 | Spare | 40 | 41% / 17% / 10% | +22.5 ± 13.1 | +4.6 ± 3.3 | -19.3 | +0.1 | 0.0 | -0.1 | +3.8 | 0.4 |
| thrusters to level 1 | First call | 25 | 37% / 15% / 8% | 0.0 ± 16.0 | -1.6 ± 4.0 | -15.8 | 0.0 | 0.0 | 0.0 | +0.1 | 0.5 |
| thrusters to level 1 | Spare | 19 | 37% / 15% / 8% | +10.5 ± 14.2 | +1.1 ± 3.6 | -20.0 | 0.0 | 0.0 | 0.0 | +0.9 | 0.5 |
| thrusters to level 2 | First call | 25 | 37% / 14% / 8% | -4.0 ± 13.8 | -3.4 ± 4.1 | -16.7 | 0.0 | 0.0 | 0.0 | -3.0 | 0.5 |
| thrusters to level 2 | Spare | 19 | 37% / 15% / 8% | +10.5 ± 14.2 | +1.1 ± 3.6 | -20.0 | 0.0 | 0.0 | 0.0 | +0.9 | 0.5 |
| cargoBay to level 1 | First call | 185 | 35% / 12% / 6% | -7.0 ± 3.7 | -5.8 ± 1.4 | -20.5 | -1.8 | -2.8 | +24.2 | -1.9 | 0.3 |
| cargoBay to level 1 | Spare | 115 | 39% / 15% / 8% | -1.7 ± 3.4 | -2.1 ± 1.1 | -23.1 | -0.6 | -1.0 | +18.0 | -0.5 | 0.4 |
| cargoBay to level 2 | First call | 185 | 34% / 11% / 6% | -8.1 ± 3.9 | -6.0 ± 1.5 | -21.4 | -1.8 | -2.3 | +23.6 | -2.0 | 0.3 |
| cargoBay to level 2 | Spare | 115 | 39% / 15% / 8% | -2.6 ± 3.8 | -2.2 ± 1.1 | -23.1 | -0.6 | -1.0 | +18.0 | -0.6 | 0.4 |

- **Shield upgrades pay.** About 22 more wins in 100 among runs that fitted a shield and could afford it (±13, 39 to 53 runs).
- **Weapon upgrades break even with spare credits** (+2 ±7) and lose slightly ahead of repairs.
- **Reactor and cargo bay upgrades do not pay.** Ahead of repairs they cost 6 to 8 wins in 100 (±4) and about 6 jumps. With spare credits they still cost about 2 jumps.
- **Thrusters are unclear.** 19 to 25 runs, and every interval includes zero.
- Level II rarely differs from level I, since few runs can afford the second step.

Suggested change for the owner to judge: price reactor and cargo bay upgrades at 30, keep the others at 50, and run this again. No numbers were changed.

Limits: the pilot wins only 8 in 100, so read differences and not totals. It buys no trade goods, so the trading value of a bigger bay is untested and that row is a floor. It upgrades one named module, keeps free grants, and never rearranges cargo to make room. Restricted bays appear as the generated decks have them.

