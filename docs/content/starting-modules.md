# Starting modules

<!-- Generated from src/content/modules/ by `npm run docs`. Edit that file, not this one. -->

Each starting ship gets one reactor, one weapon and one cargo bay from these pools. Starting modules are slightly weaker than the modules found later in a run. The space port also sells some later modules. [Modules](modules/README.md) holds the proposals.

In a shape, `#` is a cell and `.` is empty. Rows are separated by `/`.

## Reactors

The reactor burns fuel only in combat, and stops while stored energy is at the cap.

| Reactor | Energy per second | Energy cap | Energy at battle start | Burns 1 fuel every | Cells | Shape |
| --- | --- | --- | --- | --- | --- | --- |
| Fission core | 3 | 12 | 2 | 11 s | 4 | `## / ##` |
| Lean burner | 3 | 8 | 1 | 17 s | 3 | `###` |
| Surge core | 3 | 16 | 3 | 7 s | 4 | `### / .#.` |

## Weapons

Starting weapons use energy from the reactor, not ammo.

| Weapon | Direct damage | Overheat | Cooldown | Direct DPS | Energy per volley | Energy per second | Cells | Shape |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Pulse laser | 1 × 3 | 0 | 3 s | 1 | 7.5 | 2.5 | 2 | `##` |
| Ion cannon | 1 × 5 | 0 | 5 s | 1 | 12.5 | 2.5 | 3 | `###` |
| Rail driver | 1 × 8 | 0 | 8 s | 1 | 20 | 2.5 | 4 | `####` |
| Ember needle | 1 × 1 | 2 | 4 s | 0.25 | 10 | 2.5 | 3 | `###` |
| Split beam | 2 × 2 | 0 | 4 s | 1 | 10 | 2.5 | 2 | `##` |

## Cargo bays

Cargo space holds fuel, ammo and trade goods. One unit of fuel or ammo takes one unit of cargo space. Capacity is not the number of grid cells, but a bay with more cells holds more.

| Cargo bay | Capacity | Cells | Capacity per cell | Shape |
| --- | --- | --- | --- | --- |
| Cargo pod | 45 | 2 | 22.5 | `# / #` |
| Cargo hold | 50 | 3 | 16.67 | `## / #.` |
| Cargo rack | 60 | 4 | 15 | `## / ##` |
