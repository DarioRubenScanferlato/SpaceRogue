# Items

Proposed items and consumables. An item is a permanent buff for the rest of the run. A consumable is used once. Entries follow the [proposal format](README.md#proposal-format).

Besides the common fields, each item lists whether it is an item or a consumable, and its effect.

Items cost 20 to 35 credits in shops and consumables 5 to 15. Every number is a first guess for playtesting.

## Owner revisions for the next batch (T156)

Split Survey warrant into stronger independent effects. Pay 9 credits at every clean shop departure and propose improved scouting separately. Keep the rejected Cold rivets and Dented recorder out of play. Their replacements should prevent one stack per incoming Overheat application and award a Recycler user scrap per five damage taken, respectively.

## Assumed mechanics

Shared mechanics, such as shields, Overheat, plating, evasion, kinetic weapons and maximum hull, are defined once in [modules](modules/README.md#assumed-mechanics). These apply to items only:

**Items are permanent.** An item applies from the moment it is taken until the run ends. It takes no cargo space and no grid cells. Items of the same kind stack unless an entry says otherwise.

**Consumables take cargo space.** A carried consumable takes cargo space, 1 unit unless an entry says otherwise. It competes with fuel and ammo for room.

**Using a consumable in battle.** A new player action besides energy allocation, so it comes in the beta: the player can use a consumable at any moment of a battle. Some consumables can only be used between nodes, and say so.

## Items

### Reinforced ribs

- Status: Proposed
- Review: Approved
- Rating: 2
- Cost: 24 credits
- Trade-off: More hull, but the bracing eats cargo space that fuel or ammo could use.
- Kind: Item
- Effect: +5 maximum hull. -10 cargo space.

> **Owner comment:** _none yet_

### Plating weave

- Status: In game
- Review: Approved
- Rating: 3
- Version: Beta
- Cost: 30 credits
- Trade-off: Every hit on the hull does less damage, but the extra mass makes every jump cost more fuel.
- Kind: Item
- Effect: Your ship gains plating 1. Every jump costs 1 more fuel.

> **Owner comment:** _none yet_

### Lean injectors

- Status: Proposed
- Review: Rejected
- Cost: 22 credits
- Trade-off: Reactors burn less fuel, but store less energy.
- Kind: Item
- Effect: Reactors burn fuel a quarter slower (seconds per fuel × 1.25). -3 energy cap.

> **Owner comment:** _none yet_

### Ram scoop

- Status: Proposed
- Review: Rejected
- Cost: 28 credits
- Trade-off: Gathers fuel on every jump, but every battle starts with less energy.
- Kind: Item
- Effect: +1 fuel after every jump, if there is cargo space for it. -2 battle-start energy.

> **Owner comment:** _none yet_

### Bounty licence

- Status: In game
- Review: Approved
- Version: Beta
- Cost: 22 credits
- Trade-off: More credits from every win, but tougher enemies mean longer fights that cost hull and fuel.
- Kind: Item
- Effect: +5 credits for each battle won. Every enemy has 3 more hull.

> **Owner comment:** _none yet_

### Hair-trigger relays

- Status: In game
- Review: Approved
- Version: Beta
- Cost: 24 credits
- Trade-off: Every weapon fires the moment a battle starts, but with half the battle-start energy, so the opening volley can drain the store.
- Kind: Item
- Effect: Every weapon starts each battle fully charged. Battle-start energy is halved, rounded down.

> **Owner comment:** _none yet_

### Tungsten slugs

- Status: Proposed
- Review: Approved
- Cost: 26 credits
- Trade-off: Kinetic weapons hit harder, but ammo takes twice the cargo space, crowding out fuel.
- Kind: Item
- Effect: Kinetic weapon shots deal 1 more damage. Each unit of ammo takes 2 cargo space.

> **Owner comment:** _none yet_

### Slow-burn gel

- Status: Proposed
- Review: Approved
- Rating: 2
- Cost: 22 credits
- Trade-off: Overheat deals more damage, but Overheat weapons cost more energy, which the reactor pays for in fuel.
- Kind: Item
- Effect: For review (D31). Every third hit that applies Overheat adds one extra stack. Overheat weapons cost 1 more energy a shot. Ember drone upkeep rises by 0.2 energy a second.

> **Owner comment:** _none yet_

### Field harmonizer

- Status: Proposed
- Review: Approved
- Rating: 3
- Cost: 26 credits
- Trade-off: Shields restore faster, but the reactor makes less energy for everything else.
- Kind: Item
- Effect: Shields restore points 50% faster (every restore interval × 2/3). Total reactor output -0.5 energy a second.

> **Owner comment:** _none yet_

### Cargo netting

- Status: Proposed
- Review: Approved
- Rating: 2
- Cost: 20 credits
- Trade-off: More cargo space, but the netting replaces internal bracing and lowers maximum hull.
- Kind: Item
- Effect: +15 cargo space. -3 maximum hull.

> **Owner comment:** _none yet_

### Nanite paste

- Status: Proposed
- Review: Approved
- Rating: 3
- Cost: 26 credits
- Trade-off: Repairs hull after every win, but each repair costs credits.
- Kind: Item
- Effect: After each battle won, restores 2 hull and costs 3 credits. Skipped if the hull is full or you have fewer than 3 credits.

> **Owner comment:** _none yet_

### Focusing lens

- Status: Proposed
- Review: Approved
- Cost: 22 credits
- Trade-off: Energy weapons strip shields faster, but every energy shot costs more energy, and with it more fuel.
- Kind: Item
- Effect: Energy weapon shots deal 1 more damage to shield points. Energy weapons cost 1 more energy a shot.

> **Owner comment:** lower energy cost to 0.5

### Insulated lining

- Status: Proposed
- Cost: 20 credits
- Trade-off: Large Overheat stacks do less damage, but the lining takes cargo space.
- Kind: Item
- Effect: For review (D31). Reduce each Overheat tick of two or more damage by one. Costs 5 cargo space.

> **Owner comment:** _none yet_

### Overclocked coils

- Status: Proposed
- Review: Approved
- Rating: 3
- Cost: 30 credits
- Trade-off: Energy weapons fire faster, but each shot costs more energy, so energy use and fuel consumption rise sharply.
- Kind: Item
- Effect: Energy weapon cooldowns are 20% shorter. Energy weapons cost 1 more energy a shot. A Pulse laser goes from 1 to 1.25 DPS and from 1 to about 1.67 energy a second.

> **Owner comment:** _none yet_

### Micro-capacitors

- Status: Proposed
- Review: Approved
- Rating: 4
- Cost: 26 credits
- Trade-off: Small modules charge for free, but the refit lowers maximum hull.
- Kind: Item
- Archetype: Small frame
- Effect: Each one-cell module that uses energy charges as if given 0.5 energy a second more, at no cost to the reactor. -3 maximum hull.

> **Owner comment:** _none yet_

### Quick-cycle grease

- Status: Proposed
- Review: Rejected
- Cost: 24 credits
- Trade-off: Rapid weapons fire sooner and spend energy and fuel faster; heavy ones fire later.
- Kind: Item
- Archetype: Rapid fire
- Effect: Rapid weapons have 15% shorter cooldowns. Heavy weapons have 15% longer ones.

> **Owner comment:** _none yet_

### Heavy calibre

- Status: Proposed
- Review: Rejected
- Cost: 26 credits
- Trade-off: Heavy weapons hit much harder, at the cost of every other weapon's damage.
- Kind: Item
- Archetype: Heavy hitter
- Effect: Heavy weapons deal a quarter more damage. Every other weapon deals 1 less a shot, to a minimum of 1.

> **Owner comment:** _none yet_

### Load-bearing spine

- Status: In game
- Review: Approved
- Version: Beta
- Cost: 28 credits
- Trade-off: A big reactor makes more energy, but the extra mass makes every jump cost more fuel.
- Kind: Item
- Archetype: Large frame
- Effect: Each reactor of 4 cells or more makes 0.5 energy a second more. Every jump costs 1 more fuel.

> **Owner comment:** _none yet_

### Mirror coating

- Status: Proposed
- Review: Rejected
- Cost: 26 credits
- Trade-off: Full shields power your weapons, but the coating takes cargo space.
- Kind: Item
- Archetype: Bulwark
- Effect: While your shields are full, every weapon shot deals 1 more damage. -10 cargo space.

> **Owner comment:** Mirror coating item should reflect some damage, and it should be a shield. This utility item should istead give 1 bonus when you have more than 3 shield

### Cold trace

- Status: Proposed
- Review: Approved
- Rating: 3
- Cost: 24 credits
- Trade-off: Effects last longer, but every battle starts with less energy.
- Kind: Item
- Archetype: Lockdown
- Effect: Effects you apply last half as long again. -2 battle-start energy.

> **Owner comment:** Change to 25% longer

### Weak-point charts

- Status: Proposed
- Review: Approved
- Rating: 3
- Cost: 22 credits
- Trade-off: Vulnerable bites harder, but the charts take cargo space that fuel could use.
- Kind: Item
- Archetype: Expose
- Effect: An enemy you make Vulnerable takes 40% more damage instead of 25%. -10 cargo space.

> **Owner comment:** _none yet_

## Consumables

### Patch kit

- Status: Proposed
- Review: Approved
- Rating: 3
- Cost: 10 credits
- Trade-off: Hull on demand, for credits and 2 units of cargo space while carried.
- Kind: Consumable
- Effect: Restores 5 hull, up to the maximum. Only between nodes, not in battle.
- Cargo: 2 units

> **Owner comment:** _none yet_

### Energy flask

- Status: In game
- Review: Approved
- Version: Beta
- Cost: 6 credits
- Trade-off: A full energy store in an emergency, for credits and cargo space that fuel could use.
- Kind: Consumable
- Effect: In battle, fills stored energy to the cap.
- Cargo: 1 unit

> **Owner comment:** _none yet_

### Chaff pod

- Status: In game
- Review: Approved
- Version: Beta
- Cost: 9 credits
- Trade-off: Saves hull against the next few shots, for credits and cargo space.
- Kind: Consumable
- Effect: In battle, the next 3 enemy shots miss. Each shot of a multicast volley counts as one.
- Cargo: 1 unit

> **Owner comment:** _none yet_

### Thermite charge

- Status: In game
- Review: Approved
- Version: Beta
- Cost: 12 credits
- Trade-off: Shortens a fight, which saves hull and reactor fuel, but costs credits and cargo space.
- Kind: Consumable
- Effect: In battle, adds 3 Overheat stacks to the enemy (6 damage over 3 seconds from zero with no other hits). The charge is planted, not fired, so shields don't block it.
- Cargo: 1 unit

> **Owner comment:** _none yet_

### Jump solver

- Status: Proposed
- Review: Rejected
- Cost: 5 credits
- Trade-off: Costs more than the fuel would at a port, but takes 1 cargo space where the fuel takes 2 to 5, and works far from a port.
- Kind: Consumable
- Effect: The next jump costs no fuel. Only between nodes.
- Cargo: 1 unit

> **Owner comment:** _none yet_

### Shield primer

- Status: In game
- Review: Approved
- Version: Beta
- Cost: 7 credits
- Trade-off: Refills shields without spending energy, for credits and cargo space. Useless without a shield.
- Kind: Consumable
- Effect: In battle, restores every shield point to its cap.
- Cargo: 1 unit

> **Owner comment:** _none yet_

## Review batch 01

### Salvage bond

- Status: Proposed
- Review: Approved
- Rating: 3
- Batch: 01
- Cost: 24 credits
- Trade-off: Invest credits in safe fights. Armour and shields help, but damage from Overheat also voids the payout.
- Kind: Item
- Effect: Earn 5 credits after each non-boss battle won without hull damage. One per ship.

> **Owner comment:** Interesting idea, but 24 credits seem steep. Also, it could give 2 credits still, if you take some damage.

### Distress licence

- Status: Proposed
- Review: Rejected
- Batch: 01
- Cost: 21 credits
- Trade-off: Turn a safe route into shopping money. The licence earns nothing when the hull needs repairs.
- Kind: Item
- Effect: At each rest stop, exploring instead of repairing also pays 7 credits.

> **Owner comment:** _none yet_

### Return ticket

- Status: Proposed
- Review: Rejected
- Batch: 01
- Cost: 23 credits
- Trade-off: Pay credits to soften expensive detours. Three cheap jumps still cost less and may avoid a fight.
- Kind: Item
- Effect: After every third jump costing at least 2 fuel, recover 2 fuel on arrival, up to capacity. Show the counter on the map. One per ship.

> **Owner comment:** _none yet_

### Ballast ledger

- Status: Proposed
- Review: Rejected
- Batch: 01
- Cost: 25 credits
- Trade-off: Leave goods unsold to improve the opening volley, tying up credits and cargo space.
- Kind: Item
- Effect: A ship carrying at least 6 units of trade goods starts battle with 3 extra stored energy in its lowest-charge reactor, up to its cap. Otherwise gain 1.

> **Owner comment:** _none yet_

### Cold rivets

- Status: Proposed
- Review: Rejected
- Batch: 01
- Cost: 26 credits
- Trade-off: An insurance purchase against sustained heat. The first tick still lands and the credits could buy a weapon upgrade.
- Kind: Item
- Effect: The first time each battle that Overheat damages your hull, remove up to 2 additional stacks after that tick. Gain 1 maximum hull on acquisition.

> **Owner comment:** change to just get 1 less overheated stack every time it's overheated

### Spare breech

- Status: Proposed
- Review: Approved
- Rating: 4
- Batch: 01
- Cost: 25 credits
- Trade-off: Spend credits to stretch a small magazine. A fast gun might claim the discount intended for a costly volley.
- Kind: Item
- Effect: Every fourth ammo-consuming volley costs 1 less ammo. Count across battles. A fully discounted volley can fire from an empty hold. One per ship.

> **Owner comment:** _none yet_

### Survey warrant

- Status: Proposed
- Review: Approved
- Rating: 4
- Batch: 01
- Cost: 22 credits
- Trade-off: Pay for information before committing fuel to a detour. The rebate competes with buying a useful module immediately.
- Kind: Item
- Effect: The first time each act you enter a shop without buying or selling anything, receive 9 credits on departure. The starting and reward ports do not count. Also reveal the next shop’s module stock one jump away. One per ship.

> **Owner comment:** Make these separate items, and both stronger. I think 9 gold bonus for every clean departure, not only first.

### Dented recorder

- Status: Proposed
- Review: Rejected
- Batch: 01
- Cost: 20 credits
- Trade-off: Low hull pays for future rebuilding, but staying damaged to claim another payout risks the run.
- Kind: Item
- Effect: When a non-boss victory leaves you at or below one third hull, gain 1 scrap and 4 credits. Leave scrap behind if it does not fit.

> **Owner comment:** Change to give scrap every 5 damage taken, and call it something like "recycler"

### Split invoice

- Status: Proposed
- Batch: 01
- Cost: 28 credits
- Trade-off: Spread purchases across several stops to save credits, at the cost of route freedom and fuel.
- Kind: Item
- Effect: The first module bought at each shop costs 6 fewer credits. Each additional module there costs 3 more. Prices cannot drop below zero. One per ship.

> **Owner comment:** _none yet_

### Refractory foil

- Status: Proposed
- Batch: 01
- Cost: 27 credits
- Trade-off: Your heat weapon protects the hull, but every interception reduces the damage still to come from Overheat.
- Kind: Item
- Effect: When an enemy with at least 3 Overheat hits your hull, remove 1 enemy stack to reduce that hit by 2, down to a minimum of 1. One per ship.

> **Owner comment:** _none yet_

## Review batch 03

Replacements for T156. The original entries and their reviews stay above.

### Clean-hands rebate

- Status: Proposed
- Batch: 03
- Cost: 22 credits
- Trade-off: Nine credits for walking past a shop competes with the module on its shelf.
- Kind: Item
- Effect: Every time you leave a shop without buying or selling anything, receive 9 credits. The space port and reward ports don't count. One per ship.
- Replaces: the first effect of Survey warrant, split out and no longer limited to once an act (T156).

> **Owner comment:** _none yet_

### Manifest reader

- Status: Proposed
- Batch: 03
- Cost: 20 credits
- Trade-off: Information only: the credits could have bought the module you went looking for.
- Kind: Item
- Effect: The map shows the full module and item stock of every shop up to two jumps away. One per ship.
- Replaces: the second effect of Survey warrant, split out and reaching two jumps instead of one (T156).

> **Owner comment:** _none yet_

### Heat rivets

- Status: Proposed
- Batch: 03
- Cost: 26 credits
- Trade-off: Steady protection against heat, and nothing at all against anything else.
- Kind: Item
- Effect: Each incoming application adds one fewer Overheat stack, down to zero. One per ship.
- Replaces: Cold rivets, as your comment asks. It works with Damage control.

> **Owner comment:** _none yet_

### Recycler

- Status: Proposed
- Batch: 03
- Cost: 20 credits
- Trade-off: Damage pays for rebuilding, but you have to take it first.
- Kind: Item
- Effect: Gain 1 scrap for every 5 hull damage you take in a run, counted across fights. Scrap that doesn't fit is lost. One per ship.
- Replaces: Dented recorder, as your comment asks.

> **Owner comment:** _none yet_

### Fuel rebate chit

- Status: Proposed
- Batch: 03
- Cost: 18 credits
- Trade-off: Only long routes pay it back.
- Kind: Item
- Effect: Arriving at a shop, receive 2 credits for each jump made since the last shop. One per ship.
- Replaces: Return ticket (rejected).

> **Owner comment:** _none yet_

### Salvage clamps

- Status: Proposed
- Batch: 03
- Cost: 24 credits
- Trade-off: Better loot from fights, for a hull you must keep risking.
- Kind: Item
- Effect: A won battle leaves 2 extra units of its trade goods, or 1 scrap if it has none. One per ship.
- Replaces: Distress licence (rejected).

> **Owner comment:** _none yet_

### Ballast capacitors

- Status: Proposed
- Batch: 03
- Cost: 24 credits
- Trade-off: Full holds charge the guns, and leave less room for fuel.
- Kind: Item
- Effect: Start each battle with 1 extra stored energy for every 10 cargo units used, at most 5, up to the reactor's cap. One per ship.
- Replaces: Ballast ledger (rejected).

> **Owner comment:** _none yet_

### Slip-drive coil

- Status: Proposed
- Batch: 03
- Cost: 9 credits
- Trade-off: A free jump costs cargo space now and is gone once used.
- Kind: Consumable
- Effect: Consumable, 1 cargo unit: the next jump costs no fuel and its fight, if any, starts with your weapons charged.
- Replaces: Jump solver (rejected).

> **Owner comment:** _none yet_
