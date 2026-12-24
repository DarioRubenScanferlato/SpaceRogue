# Items

Proposed items and consumables. An item is a permanent buff for the rest of the run. A consumable is used once. Entries follow the [proposal format](README.md#proposal-format).

Besides the common fields, each item lists whether it is an item or a consumable, and its effect.

Items cost 20 to 35 credits in shops and consumables 5 to 15. Every number is a first guess for playtesting.

## Assumed mechanics

Shared mechanics, such as shields, burn, plating, evasion, kinetic weapons and maximum hull, are defined once in [modules](modules.md#assumed-mechanics). These apply to items only:

**Items are permanent.** An item applies from the moment it is taken until the run ends. It takes no cargo space and no grid cells. Items of the same kind stack unless an entry says otherwise.

**Consumables take cargo space.** A carried consumable takes cargo space, 1 unit unless an entry says otherwise. It competes with fuel and ammo for room.

**Using a consumable in battle.** A new player action besides energy allocation, which conflicts with AGENTS.md: the player can use a consumable at any moment of a battle. Some consumables can only be used between nodes, and say so.

## Items

### Reinforced ribs

- Status: Proposed
- Cost: 24 credits
- Trade-off: More hull, but the bracing eats cargo space that fuel or ammo could use.
- Kind: Item
- Effect: +5 maximum hull. -10 cargo space.

> **Owner comment:** _none yet_

### Plating weave

- Status: Proposed
- Cost: 30 credits
- Trade-off: Every hit on the hull does less damage, but the extra mass makes every jump cost more fuel.
- Kind: Item
- Effect: Your ship gains plating 1. Every jump costs 1 more fuel.

> **Owner comment:** _none yet_

### Lean injectors

- Status: Proposed
- Cost: 22 credits
- Trade-off: Reactors burn less fuel, but store less energy.
- Kind: Item
- Effect: Reactors burn fuel a quarter slower (seconds per fuel × 1.25). -3 energy cap.

> **Owner comment:** _none yet_

### Ram scoop

- Status: Proposed
- Cost: 28 credits
- Trade-off: Gathers fuel on every jump, but every battle starts with less energy.
- Kind: Item
- Effect: +1 fuel after every jump, if there is cargo space for it. -2 battle-start energy.

> **Owner comment:** _none yet_

### Bounty licence

- Status: Proposed
- Cost: 22 credits
- Trade-off: More credits from every win, but tougher enemies mean longer fights that cost hull and fuel.
- Kind: Item
- Effect: +5 credits for each battle won. Every enemy has 3 more hull.

> **Owner comment:** _none yet_

### Hair-trigger relays

- Status: Proposed
- Cost: 24 credits
- Trade-off: Every weapon fires the moment a battle starts, but with half the battle-start energy, so the opening volley can drain the store.
- Kind: Item
- Effect: Every weapon starts each battle with its cooldown complete. Battle-start energy is halved, rounded down.

> **Owner comment:** _none yet_

### Tungsten slugs

- Status: Proposed
- Cost: 26 credits
- Trade-off: Kinetic weapons hit harder, but ammo takes twice the cargo space, crowding out fuel.
- Kind: Item
- Effect: Kinetic weapon shots deal 1 more damage. Each unit of ammo takes 2 cargo space.

> **Owner comment:** _none yet_

### Slow-burn gel

- Status: Proposed
- Cost: 22 credits
- Trade-off: Burn deals a third more damage, but burn weapons cost more energy, which the reactor pays for in fuel.
- Kind: Item
- Effect: Burn stacks you apply deal 4 ticks instead of 3 (4 damage over 8 seconds). Your burn weapons cost 1 more energy a shot. Ember drone upkeep rises by 0.2 energy a second.

> **Owner comment:** _none yet_

### Field harmonizer

- Status: Proposed
- Cost: 26 credits
- Trade-off: Shields restore faster, but the reactor makes less energy for everything else.
- Kind: Item
- Effect: Shields restore points 50% faster (every restore interval × 2/3). Total reactor output -0.5 energy a second.

> **Owner comment:** _none yet_

### Cargo netting

- Status: Proposed
- Cost: 20 credits
- Trade-off: More cargo space, but the netting replaces internal bracing and lowers maximum hull.
- Kind: Item
- Effect: +15 cargo space. -3 maximum hull.

> **Owner comment:** _none yet_

### Nanite paste

- Status: Proposed
- Cost: 26 credits
- Trade-off: Repairs hull after every win, but each repair costs credits.
- Kind: Item
- Effect: After each battle won, restores 2 hull and costs 3 credits. Skipped if the hull is full or you have fewer than 3 credits.

> **Owner comment:** _none yet_

### Focusing lens

- Status: Proposed
- Cost: 22 credits
- Trade-off: Energy weapons strip shields faster, but every energy shot costs more energy, and with it more fuel.
- Kind: Item
- Effect: Energy weapon shots deal 1 more damage to shield points. Energy weapons cost 1 more energy a shot.

> **Owner comment:** _none yet_

### Insulated lining

- Status: Proposed
- Cost: 20 credits
- Trade-off: Burn on your ship spreads its damage out, but the lining takes cargo space.
- Kind: Item
- Effect: Burn stacks on your ship deal damage every 3 seconds instead of 2 (still 3 ticks). -5 cargo space.

> **Owner comment:** _none yet_

### Overclocked coils

- Status: Proposed
- Cost: 30 credits
- Trade-off: Energy weapons fire faster, but each shot costs more energy, so energy use and fuel burn rise sharply.
- Kind: Item
- Effect: Energy weapon cooldowns are 20% shorter. Energy weapons cost 1 more energy a shot. A Pulse laser goes from 1 to 1.25 DPS and from 1 to about 1.67 energy a second.

> **Owner comment:** _none yet_

## Consumables

### Patch kit

- Status: Proposed
- Cost: 10 credits
- Trade-off: Hull on demand, for credits and 2 units of cargo space while carried.
- Kind: Consumable
- Effect: Restores 5 hull, up to the maximum. Only between nodes, not in battle.
- Cargo: 2 units

> **Owner comment:** _none yet_

### Energy flask

- Status: Proposed
- Cost: 6 credits
- Trade-off: A full energy store in an emergency, for credits and cargo space that fuel could use.
- Kind: Consumable
- Effect: In battle, fills stored energy to the cap.
- Cargo: 1 unit

> **Owner comment:** _none yet_

### Chaff pod

- Status: Proposed
- Cost: 9 credits
- Trade-off: Saves hull against the next few shots, for credits and cargo space.
- Kind: Consumable
- Effect: In battle, the next 3 enemy shots miss. Each shot of a multicast volley counts as one.
- Cargo: 1 unit

> **Owner comment:** _none yet_

### Thermite charge

- Status: Proposed
- Cost: 12 credits
- Trade-off: Shortens a fight, which saves hull and reactor fuel, but costs credits and cargo space.
- Kind: Consumable
- Effect: In battle, adds 3 burn stacks to the enemy (9 damage over 6 seconds). The charge is planted, not fired, so shields don't block it.
- Cargo: 1 unit

> **Owner comment:** _none yet_

### Jump solver

- Status: Proposed
- Cost: 5 credits
- Trade-off: Costs more than the fuel would at a port, but takes 1 cargo space where the fuel takes 2 to 5, and works far from a port.
- Kind: Consumable
- Effect: The next jump costs no fuel. Only between nodes.
- Cargo: 1 unit

> **Owner comment:** _none yet_

### Shield primer

- Status: Proposed
- Cost: 7 credits
- Trade-off: Refills shields without spending energy, for credits and cargo space. Useless without a shield.
- Kind: Consumable
- Effect: In battle, restores every shield point to its cap.
- Cargo: 1 unit

> **Owner comment:** _none yet_
