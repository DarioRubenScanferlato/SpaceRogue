# Cargo bays

Proposed cargo bays. [Modules](README.md) covers the fields and the mechanics these assume.

Three cargo bays are starting modules. The others add capacity on top of the starting bay. The starting bays hold 15 to 22.5 cargo units a cell. A bay with more cells always holds more than a smaller one.

### Cargo pod

- Status: In game
- Review: Approved
- Rating: 3
- Rarity: Common
- Cost: Not sold; comes with a starting ship
- Trade-off: The most capacity per cell, but the least capacity. Cargo space against ship space.
- Type: Cargo bay
- Tier: Starting
- Stats: See [starting cargo bays](../starting-modules.md#cargo-bays).

> **Owner comment:** _none yet_

### Cargo hold

- Status: In game
- Review: Approved
- Rating: 3
- Rarity: Common
- Cost: Not sold; comes with a starting ship
- Trade-off: The middle bay in capacity and cells. Cargo space against ship space.
- Type: Cargo bay
- Tier: Starting
- Stats: See [starting cargo bays](../starting-modules.md#cargo-bays).

> **Owner comment:** _none yet_

### Cargo rack

- Status: In game
- Review: Approved
- Rating: 3
- Rarity: Common
- Cost: Not sold; comes with a starting ship
- Trade-off: The most capacity, but the most cells and the least capacity per cell. Cargo space against ship space.
- Type: Cargo bay
- Tier: Starting
- Stats: See [starting cargo bays](../starting-modules.md#cargo-bays).

> **Owner comment:** _none yet_

### Side pod

- Status: In game
- Review: Approved
- Rating: 3
- Rarity: Common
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
- Rating: 2
- Rarity: Common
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
- Rating: 3
- Rarity: Common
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
- Rating: 3
- Rarity: Common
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
- Rating: 3
- Rarity: Uncommon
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
- Rating: 3
- Rarity: Uncommon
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
- Rating: 3
- Rarity: Uncommon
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

- Status: In game
- Review: Approved
- Rating: 4
- Rarity: Rare
- Cost: 22 credits
- Trade-off: Saves ammo for a kinetic ship, but the room it adds takes nothing else.
- Type: Cargo bay
- Tier: Later
- Shape: `# / #` (2 cells)
- Archetype: Ammo
- Stats: +20 cargo space, ammo only. Every fourth kinetic shot costs no ammo.

> **Owner comment:** _none yet_

## Review batch 05

### Corner locker

- Status: Proposed
- Review: Approved
- Rating: 2
- Batch: 05
- Rarity: Common
- Cost: 15 credits
- Trade-off: Spend a corner that could carry a thruster to fit six more fuel or goods.
- Type: Cargo bay
- Tier: Later
- Shape: `#`
- Archetype: Small frame
- Stats: Holds 8 cargo. Holds 14 instead if two perpendicular sides face outside the deck. Occupied cells still count as deck.

> **Owner comment:** _none yet_

### Rail freight cradle

- Status: Proposed
- Batch: 05
- Rarity: Legendary
- Cost: 48 credits
- Trade-off: Keep the deck open for a big hold, or fill it with gear. Sell or unload the surplus before refitting.
- Type: Cargo bay
- Tier: Later
- Shape: `##`
- Archetype: Large frame
- Stats: Provides 22 cargo, plus 3 for every empty cell on your deck. Recheck capacity after refitting.

> **Owner comment:** _none yet_

#### Before revision T293

> - Status: Proposed
> - Review: Rejected
> - Rating: 1
> - Batch: 05
> - Rarity: Legendary
> - Cost: 48 credits
> - Trade-off: Turn a long weapon lane into 49 cargo for a trade route. Sell or unload the surplus before filling the lane with guns.
> - Type: Cargo bay
> - Tier: Later
> - Shape: `##`
> - Archetype: Large frame
> - Stats: Provides 22 cargo. Each uninterrupted empty cell extending the long axis in either direction adds 9, up to three cells. Recheck capacity after refitting.
>
> > **Owner comment:** change to +3 for any empty cell in general

## Review batch 07

### Loose freight

- Status: Proposed
- Review: Approved
- Rating: 3
- Batch: 07
- Rarity: Common
- Cost: 15 credits
- Trade-off: An empty cell carries freight. Install a gun there and you may need to unload before leaving.
- Type: Cargo bay
- Tier: Later
- Shape: `##` (2 cells)
- Stats: Holds 18 cargo, plus 3 for every empty deck cell.

> **Owner comment:** _none yet_

### Powder room

- Status: Proposed
- Review: Approved
- Rating: 2
- Batch: 07
- Rarity: Uncommon
- Cost: 36 credits
- Trade-off: Leave room for rounds and put the hold on the gun line, or fill it with goods and buy ammo later.
- Type: Cargo bay
- Tier: Later
- Shape: `##` (2 cells)
- Stats: Holds 40 cargo. At battle start gain 2 ammo per weapon it touches, up to free cargo space.

> **Owner comment:** Legendary items are not about slight economic bonuses. The item's good, but it should be uncommon

## Review batch 09

### Drop tank

- Status: Proposed
- Batch: 09
- Rarity: Common
- Cost: 14 credits
- Trade-off: Give up a flexible cell for extra range, then recover the space for a refit.
- Type: Cargo bay
- Tier: Later
- Shape: `#` (1 cell)
- Stats: Hold 25 fuel only. At a stop, scrap this empty tank for 4 scrap instead of selling it.

> **Owner comment:** _none yet_

### Cold locker

- Status: Proposed
- Batch: 09
- Rarity: Uncommon
- Cost: 22 credits
- Trade-off: Keep goods aboard for cooling or sell them to fund upgrades.
- Type: Cargo bay
- Tier: Later
- Shape: `##` (2 cells)
- Stats: Hold 36 cargo. While carrying any trade goods, remove 1 Overheat every 4 seconds in combat.

> **Owner comment:** _none yet_

## Review batch 10

### Pack rat hold

- Status: Proposed
- Review: Approved
- Rating: 3
- Batch: 10
- Rarity: Uncommon
- Cost: 22 credits
- Trade-off: A small hold now that becomes a large one if you keep fighting.
- Type: Cargo bay
- Starter: No
- Shape: `##` (2 cells)
- Stats: Hold 6 cargo, plus 1 for every battle won with it fitted, up to 18.

> **Owner comment:** _none yet_
