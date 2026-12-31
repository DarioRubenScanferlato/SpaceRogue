# Utilities

Proposed utilities. [Modules](README.md) covers the fields and the mechanics these assume.

Utilities have no starting module. They change how other resources work rather than fighting directly.

### Capacitor bank

- Status: In game
- Review: Approved
- Rarity: Common
- Cost: 16 credits
- Trade-off: A bigger energy store for bursts and the Twin pulse's bonus, but the reactor burns fuel longer to fill it, and it takes 2 cells.
- Type: Utility
- Tier: Later
- Shape: `##` (2 cells)
- Stats: +6 energy cap. Needs no power.

> **Owner comment:** _none yet_

### Repair gantry

- Status: In game
- Review: Approved
- Rarity: Rare
- Cost: 36 credits
- Trade-off: Turns energy into hull during a battle, at a steep energy price that the reactor pays in fuel. Expensive in credits and cells.
- Type: Utility
- Tier: Later
- Shape: `### / .#.` (4 cells)
- Stats: While powered, restores 1 hull every 8 seconds of combat, paying 8 energy a point. At most 4 hull a battle.

> **Owner comment:** _none yet_

### Salvage arm

- Status: In game
- Review: Approved
- Rarity: Uncommon
- Cost: 26 credits
- Trade-off: Pays back credits and fuel after every win, but takes 2 cells that could make the fights themselves shorter.
- Type: Utility
- Tier: Later
- Shape: `# / #` (2 cells)
- Stats: After each battle won, +4 credits and +2 fuel (fuel only if there is cargo space). Needs no power.

> **Owner comment:** _none yet_

### Targeting array

- Status: In game
- Review: Approved
- Rarity: Uncommon
- Cost: 30 credits
- Trade-off: Adds damage to every shot, best with multicast, but its upkeep is high and competes with the weapons it helps.
- Type: Utility
- Tier: Later
- Shape: `###` (3 cells)
- Stats: While powered, every weapon shot deals 1 more damage. Upkeep 2 energy a second.

> **Owner comment:** _none yet_

### Fuel recycler

- Status: In game
- Review: Approved
- Rarity: Uncommon
- Cost: 24 credits
- Trade-off: Reactors burn less fuel, but it takes 3 cells and only pays off over many battles.
- Type: Utility
- Tier: Later
- Shape: `#. / ##` (3 cells)
- Stats: Reactors burn fuel a third slower (seconds per fuel × 1.5). Needs no power.

> **Owner comment:** _none yet_

### Ammo fabricator

- Status: In game
- Review: Approved
- Rarity: Uncommon
- Cost: 26 credits
- Trade-off: Turns energy into ammo during battles, so the reactor's fuel pays for ammo. It also needs free cargo space for the ammo it makes.
- Type: Utility
- Tier: Later
- Shape: `## / #.` (3 cells)
- Stats: While powered, makes 1 ammo every 6 seconds of combat, paying 6 energy each. Stops when cargo is full.

> **Owner comment:** _none yet_

### Sensor mast

- Status: In game
- Review: Approved
- Rarity: Common
- Cost: 20 credits
- Trade-off: Better route choices save fuel and hull, but it takes 2 cells and credits that buy nothing in battle.
- Type: Utility
- Tier: Later
- Shape: `# / #` (2 cells)
- Stats: Shows the enemy at battle nodes, and the odds of each choice at event nodes, up to 2 steps ahead. Needs no power. The map hides these without it. A node's enemy or event is chosen when the run starts (owner's answer, T95). No upgrade.

> **Owner comment:** Approve but it only works up to 2 steps ahead

### Hull bracing

- Status: In game
- Review: Approved
- Rarity: Common
- Cost: 22 credits
- Trade-off: More maximum hull, for 3 grid cells that could hold a weapon or shield.
- Type: Utility
- Tier: Later
- Shape: `###` (3 cells)
- Stats: +5 maximum hull. Needs no power.

> **Owner comment:** _none yet_

### Damage control

- Status: In game
- Review: Approved
- Rarity: Common
- Cost: 18 credits
- Trade-off: Reduces Overheat damage, but its upkeep and 2 cells are wasted against enemies without Overheat.
- Type: Utility
- Tier: Later
- Shape: `##` (2 cells)
- Stats: Upkeep 1 energy a second. While powered, remove one extra stack after each Overheat tick. Please review this change (D31).

> **Owner comment:** _none yet_

### Emergency vent

- Status: In game
- Review: Approved
- Rarity: Common
- Cost: 14 credits
- Trade-off: A burst of energy when the hull is low, paid for in fuel every time it fires.
- Type: Utility
- Tier: Later
- Shape: `#` (1 cell)
- Stats: Once per battle, when your hull first falls to a third of its maximum or less, stored energy fills to the cap and the ship burns 3 fuel. Needs no power.

> **Owner comment:** _none yet_

## Build proposals

Written to combine with each other: see [archetypes](../../design/archetypes.md). The numbers are not simulated.

### Shield amplifier

- Status: In game
- Review: Approved
- Rarity: Uncommon
- Cost: 22 credits
- Trade-off: A bigger pool from every shield, for 2 cells that do nothing without them.
- Type: Utility
- Tier: Later
- Shape: `# / #` (2 cells)
- Archetype: Bulwark
- Stats: Each shield module's cap is 1 higher. Needs no power.

> **Owner comment:** _none yet_

### Autoloader

- Status: Proposed
- Rarity: Uncommon
- Cost: 26 credits
- Trade-off: Your guns feed each other, but the 2 cells could hold another one.
- Type: Utility
- Tier: Later
- Shape: `##` (2 cells)
- Archetype: Rapid fire
- Stats: Each time a weapon fires, your slowest other weapon gains 0.5 seconds of charge. Needs no power.

> **Owner comment:** _none yet_

#### Before revision T293

> - Status: Proposed
> - Review: Rejected
> - Rating: 1
> - Rarity: Uncommon
> - Cost: 26 credits
> - Trade-off: Rapid weapons fire sooner, so they spend energy and fuel faster.
> - Type: Utility
> - Tier: Later
> - Shape: `##` (2 cells)
> - Archetype: Rapid fire
> - Stats: Rapid weapons have 20% shorter cooldowns for the same energy a shot. Needs no power.
>
> > **Owner comment:** Making faster weapons faster is not that interesting

### Rhythm counter

- Status: In game
- Review: Approved
- Rarity: Uncommon
- Cost: 24 credits
- Trade-off: A bonus that comes around more often with rapid weapons, for 3 cells.
- Type: Utility
- Tier: Later
- Shape: `#. / ##` (3 cells)
- Archetype: Rapid fire
- Stats: Every third shot of each weapon deals 3 more damage. Needs no power.

> **Owner comment:** Simplify - every 3 shots deal an extra 3 damage

### Breech brace

- Status: Proposed
- Rarity: Uncommon
- Cost: 24 credits
- Trade-off: Heavy weapons hit harder, for 3 cells a second weapon could use.
- Type: Utility
- Tier: Later
- Shape: `## / #.` (3 cells)
- Archetype: Heavy hitter
- Stats: Each shot of a heavy weapon (cooldown of 5 seconds or longer) deals 3 more damage. Needs no power.

> **Owner comment:** Define heavy weapon, not clear. Maybe "weapons with 5s or longer cooldown" deal extra dmg

### Overfeed coil

- Status: Proposed
- Review: Rejected
- Rating: 1
- Rarity: Rare
- Cost: 20 credits
- Trade-off: Turns spare energy into faster heavy shots, so it burns more fuel and needs a reactor with energy to spare.
- Type: Utility
- Tier: Later
- Shape: `##` (2 cells)
- Archetype: Heavy hitter
- Stats: A heavy weapon can draw up to half again what its cooldown needs, and charges that much faster. The player chooses with its energy allocation.

> **Owner comment:** _none yet_

### Swarm manifold

- Status: Proposed
- Rarity: Rare
- Cost: 24 credits
- Trade-off: Small modules add up, but faster guns spend more energy and ammo.
- Type: Utility
- Tier: Later
- Shape: `##` (2 cells)
- Archetype: Small frame
- Stats: Your weapons charge 5% faster, plus 5% for each one-cell module installed, up to 25%. Needs no power.

> **Owner comment:** _none yet_

#### Before revision T293

> - Status: Proposed
> - Review: Rejected
> - Rating: 1
> - Rarity: Rare
> - Cost: 24 credits
> - Trade-off: Doubles the smallest weapons, but only once 3 one-cell modules are aboard, each costing credits.
> - Type: Utility
> - Tier: Later
> - Shape: `##` (2 cells)
> - Archetype: Small frame
> - Stats: While 3 or more one-cell modules are installed, your one-cell weapons deal 1 more damage. Needs no power.
>
> > **Owner comment:** I don't like that it's completely useless if requirement not met

### Keel frame

- Status: In game
- Review: Approved
- Rarity: Uncommon
- Cost: 24 credits
- Trade-off: More hull for every big module, but big modules leave less room for anything else.
- Type: Utility
- Tier: Later
- Shape: `##` (2 cells)
- Archetype: Large frame
- Stats: +3 maximum hull for each installed module of 4 cells or more, at most +9. Needs no power.

> **Owner comment:** _none yet_

### Opportunist targeter

- Status: In game
- Review: Approved
- Rarity: Rare
- Version: Beta
- Cost: 26 credits
- Trade-off: Extra damage against a hampered enemy, for 2 cells that do nothing without an effect to hang it on.
- Type: Utility
- Tier: Later
- Shape: `##` (2 cells)
- Archetype: Lockdown
- Stats: Your shots deal 2 more damage to an enemy that has Slow, Stun or Brownout. Needs no power.

> **Owner comment:** _none yet_

### Kindling injector

- Status: In game
- Review: Approved
- Rarity: Uncommon
- Cost: 28 credits
- Trade-off: Twice the stacks from one-stack weapons, for 2 cells and many credits.
- Type: Utility
- Tier: Later
- Shape: `# / #` (2 cells)
- Archetype: Overheat
- Stats: Each of your Overheat shots adds 1 more stack. Needs no power.

> **Owner comment:** seems a bit op but ok

## Review batch 01

### Shell press

- Status: Proposed
- Batch: 01
- Rarity: Uncommon
- Cost: 22 credits
- Trade-off: Trade two cells and potential blueprint material for a steadier ammo supply. Full holds get no conversion.
- Type: Utility
- Tier: Later
- Shape: `##` (2 cells)
- Archetype: Ammo
- Stats: After winning a non-boss fight, turn 1 scrap into 4 ammo if all four fit. Process at most once. Uninstall at a stop to keep the scrap.

> **Owner comment:** _none yet_

### Bus coupler

- Status: Proposed
- Batch: 01
- Rarity: Rare
- Cost: 27 credits
- Trade-off: Four cells smooth uneven reactor demand but can drain the reserve behind a shield. Rewiring at port may save the space.
- Type: Utility
- Tier: Later
- Shape: `.#. / ###` (4 cells)
- Archetype: Large frame
- Stats: At the end of each second move up to 2 stored energy from the fullest reactor to the emptiest, measured in energy units. Never move more than half the difference or exceed capacity. With one reactor, add 3 storage instead. One per ship.

> **Owner comment:** _none yet_

### Flare chute

- Status: Proposed
- Batch: 01
- Rarity: Uncommon
- Cost: 21 credits
- Trade-off: Protect a fragile hull in one cell at the cost of travel range. An early shot can spend the flare before the boss fires its strongest volley.
- Type: Utility
- Tier: Later
- Shape: `#` (1 cell)
- Archetype: Small frame
- Stats: Once per battle, when a non-piercing shot would deal at least 5 hull damage after plating, spend 1 fuel to reduce that damage by 4. Never spend the last fuel unit.

> **Owner comment:** _none yet_

## Review batch 10

### Jumper cables

- Status: Proposed
- Review: Approved
- Rating: 4
- Batch: 10
- Rarity: Uncommon
- Cost: 24 credits
- Trade-off: Cluster guns around one cell instead of spreading them for other bonuses.
- Type: Utility
- Starter: No
- Shape: `#` (1 cell)
- Stats: When an adjacent weapon fires, every other adjacent weapon gains 1 second of charge.

> **Owner comment:** _none yet_
