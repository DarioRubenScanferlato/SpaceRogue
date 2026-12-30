# Plasma balance study (T245)

D58 asks for the Plasma guns to be balanced against the other weapons by simulation. Run `npm run sim -- --plasma`.

One gun at a time goes on the same 6x3 hull with the first reactor and cargo bay, at the default power, against the Act 1 enemies over 40 seeds each. Ordinary means enemies below the elite rating. The pilot releases a full store, or earlier when that finishes an unshielded ship. A player who times releases better or worse gets different results.

## Changes made from the results

| Gun | First draft | Now | Why |
| --- | --- | --- | --- |
| Plasma spark | 5 damage | 4 damage | It lost less hull than every other starter. It now matches the Pulse laser |
| Plasma scorcher | 3 damage, Overheat 3 | 4 damage, Overheat 2 | It won every elite and boss fight without ammo. It is now level with Twin pulse |

Plasma lance and Plasma scatter were inside the range of the other shop guns and kept their numbers.

## Results

### Starting guns

| Gun | Cells | Ordinary wins | Hull lost | Win s | Fuel | Elite and boss wins | Hull lost | Win s | Fuel |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Pulse laser | 2 | 100% | 6.8 | 21 | 2.4 | 58% | 26.4 | 38 | 3.6 |
| Ion cannon | 3 | 100% | 6.9 | 22 | 2.4 | 58% | 27.1 | 39 | 3.6 |
| Rail driver | 4 | 100% | 7.4 | 23 | 2.6 | 21% | 28.5 | 40 | 3.7 |
| Ember needle | 3 | 97% | 7.8 | 22 | 2.5 | 88% | 24.3 | 35 | 3.9 |
| Split beam | 2 | 100% | 7.2 | 22 | 2.5 | 58% | 26.7 | 39 | 3.7 |
| Plasma spark | 2 | 100% | 6.8 | 21 | 2.3 | 54% | 27.2 | 41 | 3.6 |

### Shop guns

| Gun | Cells | Ordinary wins | Hull lost | Win s | Fuel | Elite and boss wins | Hull lost | Win s | Fuel |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Twin pulse | 3 | 100% | 4.9 | 17 | 2.1 | 67% | 21.2 | 29 | 3.0 |
| Slug cannon | 4 | 100% | 4.1 | 14 | 1.0 | 100% | 16.2 | 25 | 1.0 |
| Flechette rack | 3 | 100% | 3.2 | 12 | 1.0 | 100% | 15.4 | 22 | 1.0 |
| Disruptor | 3 | 100% | 6.4 | 20 | 2.1 | 67% | 26.0 | 36 | 2.7 |
| Needle laser | 1 | 100% | 10.8 | 31 | 2.4 | 0% | 30.0 | — | 2.7 |
| Siege lance | 5 | 100% | 4.6 | 16 | 1.7 | 67% | 22.3 | 32 | 2.3 |
| Plasma thrower | 3 | 100% | 11.4 | 32 | 2.7 | 0% | 30.0 | — | 3.4 |
| Spike driver | 4 | 100% | 6.1 | 20 | 1.0 | 67% | 26.0 | 34 | 1.0 |
| Ward hammer | 4 | 87% | 16.0 | 41 | 3.5 | 0% | 30.0 | — | 4.0 |
| Flash boiler | 3 | 87% | 19.7 | 52 | 4.4 | 0% | 30.0 | — | 4.2 |
| Cascade beam | 4 | 100% | 5.8 | 19 | 2.0 | 67% | 21.5 | 30 | 2.6 |
| Plasma lance | 3 | 100% | 5.0 | 16 | 1.8 | 67% | 24.9 | 35 | 2.7 |
| Plasma scatter | 3 | 100% | 5.0 | 16 | 2.0 | 67% | 22.7 | 29 | 3.1 |
| Plasma scorcher | 3 | 100% | 6.2 | 19 | 2.0 | 63% | 25.5 | 37 | 2.7 |
| Tar launcher | 3 | 97% | 10.5 | 44 | 1.1 | 0% | 30.0 | — | 1.0 |
| Leech beam | 3 | 95% | 13.2 | 57 | 3.7 | 0% | 30.0 | — | 3.7 |
| Arc net | 3 | 33% | 27.7 | 108 | 5.6 | 0% | 30.0 | — | 3.3 |
| Painter laser | 2 | 72% | 20.8 | 50 | 4.6 | 0% | 30.0 | — | 4.2 |

Not covered: later acts, upgrades, boosters, ship mods, several guns at once, and release timing against shields or incoming fire.
