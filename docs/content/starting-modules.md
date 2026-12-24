# Starting modules

<!-- Generated from src/content/modules.ts by `npm run docs`. Edit that file, not this one. -->

Each starting ship gets one reactor, one weapon and one cargo bay from these pools. Starting modules are slightly weaker than the modules found later in a run. Other module types and the later modules aren't in the game yet. [Modules](modules.md) holds the proposals.

In a shape, `#` is a cell and `.` is empty. Rows are separated by `/`.

## Reactors

The reactor burns fuel only in combat, and stops while stored energy is at the cap.

| Reactor | Energy per second | Energy cap | Energy at battle start | Burns 1 fuel every | Cells | Shape |
| --- | --- | --- | --- | --- | --- | --- |
| Fission core | 3 | 12 | 6 | 5 s | 4 | `## / ##` |
| Lean burner | 3 | 8 | 4 | 8 s | 3 | `###` |
| Surge core | 3 | 16 | 10 | 3 s | 4 | `### / .#.` |

## Weapons

Starting weapons use energy from the reactor, not ammo.

| Weapon | Damage | Cooldown | Damage per second | Energy per shot | Energy per second | Cells | Shape |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Pulse laser | 3 | 3 s | 1 | 3 | 1 | 2 | `##` |
| Ion cannon | 5 | 5 s | 1 | 4 | 0.8 | 3 | `###` |
| Rail driver | 8 | 8 s | 1 | 5 | 0.63 | 4 | `####` |

## Cargo bays

Cargo space holds fuel, ammo and trade goods. One unit of fuel or ammo takes one unit of cargo space. Capacity is not the number of grid cells, but a bay with more cells holds more.

| Cargo bay | Capacity | Cells | Capacity per cell | Shape |
| --- | --- | --- | --- | --- |
| Cargo pod | 45 | 2 | 22.5 | `# / #` |
| Cargo hold | 50 | 3 | 16.67 | `## / #.` |
| Cargo rack | 60 | 4 | 15 | `## / ##` |
