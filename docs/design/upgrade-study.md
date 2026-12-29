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
