# Thrusters

Proposed thrusters. [Modules](README.md) covers the fields and the mechanics these assume.

Thrusters have no starting module. They either dodge shots in battle (evasion) or save fuel on jumps (jump discount).

Each upgrade adds half the original evasion bonus, so 10% becomes 15% and then 20%. Total evasion stays capped at 60%. See the [upgrade table](../upgrades.md) for both levels (T103).

### Vector jets

- Status: In game
- Review: Approved
- Rarity: Common
- Cost: 16 credits
- Trade-off: Evasion costs a steady energy drain, which the reactor pays for in fuel, and 2 grid cells.
- Type: Thrusters
- Tier: Later
- Shape: `##` (2 cells)
- Stats: 25% evasion while powered. Upkeep 1 energy a second.

> **Owner comment:** _none yet_

### Combat thrusters

- Status: In game
- Review: Approved
- Rarity: Common
- Cost: 30 credits
- Trade-off: Strong evasion, but the upkeep competes with weapons for energy and burns fuel, and it takes 4 grid cells.
- Type: Thrusters
- Tier: Later
- Shape: `## / ##` (4 cells)
- Stats: 40% evasion while powered. Upkeep 1.5 energy a second.

> **Owner comment:** _none yet_

### Drift fins

- Status: In game
- Review: Approved
- Rarity: Common
- Cost: 10 credits
- Trade-off: Small, free evasion that still takes a grid cell and credits that could buy fuel.
- Type: Thrusters
- Tier: Later
- Shape: `#` (1 cell)
- Stats: 10% evasion. Needs no power.

> **Owner comment:** _none yet_

### Cruise drive

- Status: Proposed
- Review: Rejected
- Rating: 1
- Rarity: Uncommon
- Cost: 22 credits
- Trade-off: Saves fuel on every jump, but does nothing in battle and takes 3 grid cells a weapon or shield could use.
- Type: Thrusters
- Tier: Later
- Shape: `###` (3 cells)
- Stats: Each jump costs 1 less fuel. Needs no power.

> **Owner comment:** _none yet_

### Long-haul drive

- Status: Proposed
- Review: Rejected
- Rating: 1
- Rarity: Rare
- Cost: 34 credits
- Trade-off: Saves the most fuel on jumps, but takes 6 grid cells and many credits, and does nothing in battle.
- Type: Thrusters
- Tier: Later
- Shape: `### / ###` (6 cells)
- Stats: Each jump costs 2 less fuel. Needs no power.

> **Owner comment:** _none yet_

### Afterburner

- Status: In game
- Review: Approved
- Rarity: Common
- Cost: 14 credits
- Trade-off: High evasion at the start of a battle, paid in fuel every battle whether it helps or not.
- Type: Thrusters
- Tier: Later
- Shape: `# / #` (2 cells)
- Stats: 50% evasion for the first 8 seconds of each battle, none after. Burns 1 fuel when each battle starts. Needs no power.

> **Owner comment:** _none yet_

### Fuel-injected thrusters

- Status: In game
- Review: Approved
- Rarity: Uncommon
- Cost: 22 credits
- Trade-off: Evasion that costs no energy, but burns fuel directly for as long as it is powered.
- Type: Thrusters
- Tier: Later
- Shape: `## / #.` (3 cells)
- Stats: 30% evasion while powered. Burns 1 fuel every 8 seconds of combat while powered. No energy upkeep.

> **Owner comment:** _none yet_

### Escape burner

- Status: In game
- Review: Approved
- Rarity: Rare
- Version: Beta
- Cost: 20 credits
- Trade-off: A way out of a losing battle, paid in energy during the fight and in the rewards given up. It saves hull at the cost of credits and fuel.
- Type: Thrusters
- Tier: Later
- Shape: `.#. / ###` (4 cells)
- Stats: 10% evasion while powered. Escape charge fills in 15 seconds while powered. Upkeep 2 energy a second.

> **Owner comment:** _none yet_

### Strike thrusters

- Status: Proposed
- Review: Rejected
- Rating: 1
- Rarity: Uncommon
- Cost: 24 credits
- Trade-off: Every weapon fires sooner, which shortens fights and saves hull, but it takes 3 grid cells and an energy upkeep.
- Type: Thrusters
- Tier: Later
- Shape: `#. / ##` (3 cells)
- Stats: If powered when a battle starts, every weapon starts with its cooldown half done. 10% evasion while powered. Upkeep 1 energy a second.

> **Owner comment:** _none yet_

### Feint jets

- Status: In game
- Review: Approved
- Rarity: Uncommon
- Cost: 26 credits
- Trade-off: Turns dodged shots into damage, but the upkeep competes with weapons for energy and the shape is awkward to fit.
- Type: Thrusters
- Tier: Later
- Shape: `.## / ##.` (4 cells)
- Stats: 20% evasion while powered. After an enemy shot misses, your next weapon shot deals 2 more damage. Upkeep 1 energy a second.

> **Owner comment:** _none yet_

## Build proposals

Written to combine with each other: see [archetypes](../../design/archetypes.md). The numbers are not simulated.

### Micro-jets

- Status: In game
- Review: Approved
- Rarity: Common
- Cost: 14 credits
- Trade-off: Evasion that grows with small modules, for a cell and a steady energy drain.
- Type: Thrusters
- Tier: Later
- Shape: `#` (1 cell)
- Archetype: Small frame
- Stats: 8% evasion for each one-cell module installed, this one included, at most 24%, while powered. Upkeep 1 energy a second.

> **Owner comment:** _none yet_

## Review batch 05

### Twin exhaust

- Status: Proposed
- Review: Rejected
- Rating: 1
- Batch: 05
- Rarity: Uncommon
- Cost: 23 credits
- Trade-off: A straight hull edge saves energy on evasive builds but can displace an efficient cargo layout.
- Type: Thrusters
- Tier: Later
- Shape: `##`
- Archetype: Small frame
- Stats: 2 energy per second buys 5 evasion. Gain 5 more if both cells expose the same long side to space.

> **Owner comment:** _none yet_

## Review batch 07

### Kickback jets

- Status: Proposed
- Review: Rejected
- Rating: 1
- Batch: 07
- Rarity: Uncommon
- Cost: 20 credits
- Trade-off: Give up a gun mounting position and reactor power to dodge more shots.
- Type: Thrusters
- Tier: Later
- Shape: `##` (2 cells)
- Stats: Give 15% evasion for 1 energy/s. Touch a weapon to double the evasion.

> **Owner comment:** _none yet_

## Review batch 09

### Sidewinder jets

- Status: Proposed
- Batch: 09
- Rarity: Uncommon
- Cost: 26 credits
- Trade-off: Delay the next volley to dodge a heavy shot.
- Type: Thrusters
- Tier: Later
- Shape: `##` (2 cells)
- Stats: Gain 20% evasion for 1 energy per second. Double it while every weapon is unpowered.

> **Owner comment:** _none yet_

### Launch skids

- Status: Proposed
- Batch: 09
- Rarity: Common
- Cost: 15 credits
- Trade-off: Protect a slow opening at the price of jump range.
- Type: Thrusters
- Tier: Later
- Shape: `#` (1 cell)
- Stats: Gain 30% evasion for the first 6 seconds of each battle. Consume 1 fuel on entry if available. Otherwise stay idle.

> **Owner comment:** _none yet_

## Review batch 10

### Ramming jets

- Status: Proposed
- Review: Approved
- Rating: 4
- Batch: 10
- Rarity: Uncommon
- Cost: 27 credits
- Trade-off: Dodge to hit harder, using power your guns could use.
- Type: Thruster
- Starter: No
- Shape: `##` (2 cells)
- Stats: Give 15% evasion. Each dodge adds 2 damage to your next volley. Several dodges add up.

> **Owner comment:** _none yet_

#### Before revision T293

> - Status: Proposed
> - Review: Approved
> - Rating: 3
> - Flags: Interesting but rework
> - Batch: 10
> - Rarity: Uncommon
> - Cost: 27 credits
> - Trade-off: Dodge for damage using power your guns could use.
> - Type: Thruster
> - Starter: No
> - Shape: `##` (2 cells)
> - Stats: Give 15% evasion. Each dodge deals 2 damage to the attacker.
>
> > **Owner comment:** each dodge adds 2 dmg to the next volley
