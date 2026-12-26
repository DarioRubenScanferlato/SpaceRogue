# Cargo bays

Proposed cargo bays. [Modules](README.md) covers the fields and the mechanics these assume.

Three cargo bays are starting modules. The others add capacity on top of the starting bay. The starting bays hold 15 to 22.5 cargo units a cell. A bay with more cells always holds more than a smaller one.

### Cargo pod

- Status: In game
- Review: Approved
- Cost: Not sold; comes with a starting ship
- Trade-off: The most capacity per cell, but the least capacity. Cargo space against ship space.
- Type: Cargo bay
- Tier: Starting
- Stats: See [starting cargo bays](../starting-modules.md#cargo-bays).

> **Owner comment:** _none yet_

### Cargo hold

- Status: In game
- Review: Approved
- Cost: Not sold; comes with a starting ship
- Trade-off: The middle bay in capacity and cells. Cargo space against ship space.
- Type: Cargo bay
- Tier: Starting
- Stats: See [starting cargo bays](../starting-modules.md#cargo-bays).

> **Owner comment:** _none yet_

### Cargo rack

- Status: In game
- Review: Approved
- Cost: Not sold; comes with a starting ship
- Trade-off: The most capacity, but the most cells and the least capacity per cell. Cargo space against ship space.
- Type: Cargo bay
- Tier: Starting
- Stats: See [starting cargo bays](../starting-modules.md#cargo-bays).

> **Owner comment:** _none yet_

### Side pod

- Status: In game
- Review: Approved
- Cost: 16 credits
- Trade-off: Fits in one spare cell, but adds little room, and credits spent here don't buy the fuel or ammo to fill it.
- Type: Cargo bay
- Tier: Later
- Shape: `#` (1 cell)
- Stats: +25 cargo space (25 a cell).

> **Owner comment:** _none yet_

### Bulk hold

- Status: In game
- Review: Approved
- Cost: 30 credits
- Trade-off: A lot of room for fuel, ammo or trade goods, for 4 grid cells that a weapon or shield could use.
- Type: Cargo bay
- Tier: Later
- Shape: `## / ##` (4 cells)
- Stats: +80 cargo space (20 a cell).

> **Owner comment:** _none yet_

### Fuel bladder

- Status: In game
- Review: Approved
- Cost: 16 credits
- Trade-off: Cheap, dense room that only fuel can use; ammo and trade goods still compete for the rest.
- Type: Cargo bay
- Tier: Later
- Shape: `##` (2 cells)
- Stats: +40 cargo space, fuel only (20 a cell).

> **Owner comment:** _none yet_

### Ammo magazine

- Status: In game
- Review: Approved
- Cost: 18 credits
- Trade-off: Speeds up kinetic weapons, but only while it holds enough ammo, and that ammo costs credits. Useless without a kinetic weapon.
- Type: Cargo bay
- Tier: Later
- Shape: `# / #` (2 cells)
- Stats: +30 cargo space, ammo only (15 a cell). While it holds at least 10 ammo, kinetic weapons have 10% shorter cooldowns.

> **Owner comment:** _none yet_

### Armoured hold

- Status: In game
- Review: Approved
- Cost: 30 credits
- Trade-off: Adds both cargo space and maximum hull, but takes 4 cells and costs more than either alone.
- Type: Cargo bay
- Tier: Later
- Shape: `### / #..` (4 cells)
- Stats: +65 cargo space. +4 maximum hull.

> **Owner comment:** _none yet_

### Trade hold

- Status: In game
- Review: Approved
- Cost: 20 credits
- Trade-off: Makes trade goods pay better, but only if the player fills cargo space with goods instead of fuel or ammo.
- Type: Cargo bay
- Tier: Later
- Shape: `## / #.` (3 cells)
- Stats: +55 cargo space. Shops pay 1 more credit a unit for trade goods bought somewhere else (3 instead of 2). Goods bought in the same shop get nothing extra (owner's answer, T95).

> **Owner comment:** _none yet_

### Compressed hold

- Status: In game
- Review: Approved
- Cost: 24 credits
- Trade-off: A dense bay, but the extra mass makes every jump cost more fuel.
- Type: Cargo bay
- Tier: Later
- Shape: `##` (2 cells)
- Stats: +50 cargo space (25 a cell). Every jump costs 1 more fuel.

> **Owner comment:** _none yet_

## Build proposals

Written to combine with each other: see [archetypes](../../design/archetypes.md). The numbers are not simulated.

### Feed hopper

- Status: Proposed
- Cost: 22 credits
- Trade-off: Saves ammo for a kinetic ship, but the room it adds takes nothing else.
- Type: Cargo bay
- Tier: Later
- Shape: `# / #` (2 cells)
- Archetype: Ammo
- Stats: +20 cargo space, ammo only. Every fourth kinetic shot costs no ammo.

> **Owner comment:** _none yet_
