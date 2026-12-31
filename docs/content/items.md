# Ship mods

[Simulated rankings for all live ship mods](../design/recovery-study.md#ship-mod-rankings)

Proposed ship mods and consumables. A ship mod grants its buff until discarded or the run ends. A consumable is used once. Entries follow the [proposal format](README.md#proposal-format).

Each entry lists its kind and effect alongside the common fields.

Ship mods cost 20 to 35 credits in shops and consumables 5 to 15. Every number is a first guess for playtesting.

## Owner revisions for the next batch (T156)

Split Survey warrant into stronger independent effects. Pay 9 credits at every clean shop departure and propose improved scouting separately. Keep the rejected Cold rivets and Dented recorder out of play. The later Heat reclamator comment supersedes the prevention rule. The recorder replacement should award a Recycler user scrap per five damage taken.

## Assumed mechanics

Shared mechanics, such as shields, Overheat, plating, evasion, kinetic weapons and maximum hull, are defined once in [modules](modules/README.md#assumed-mechanics). These apply to ship mods only:

**Ship mods stay equipped until discarded.** A ship mod applies from the moment it is taken. Discarding it via the ship panel ends its effects without paying credits. Sell ship mods at shops and discard them through the ship panel at rest sites and fight rewards (T183). Each uses one shared cargo unit and no grid cells (T204). Ship mods of the same kind stack unless an entry says otherwise.

**Consumables take cargo space.** A carried consumable takes cargo space, 1 unit unless an entry says otherwise. It competes with fuel and ammo for room.

**Using a consumable in battle.** A new player action besides energy allocation, so it comes in the beta: the player can use a consumable at any moment of a battle. Some consumables can only be used between nodes, and say so.

## Ship mods

### Reinforced ribs

- Status: Proposed
- Review: Approved
- Rating: 2
- Rarity: Common
- Cost: 24 credits
- Trade-off: More hull, but the bracing eats cargo space that fuel or ammo could use.
- Kind: Ship mod
- Effect: +5 maximum hull. -10 cargo space.

> **Owner comment:** _none yet_

### Plating weave

- Status: In game
- Review: Approved
- Rating: 3
- Rarity: Rare
- Version: Beta
- Cost: 30 credits
- Trade-off: Every hit on the hull does less damage, but the extra mass makes every jump cost more fuel.
- Kind: Ship mod
- Effect: Your ship gains plating 1. Every jump costs 1 more fuel.

> **Owner comment:** _none yet_

### Lean injectors

- Status: Proposed
- Review: Rejected
- Rating: 1
- Rarity: Uncommon
- Cost: 22 credits
- Trade-off: Reactors burn less fuel, but store less energy.
- Kind: Ship mod
- Effect: Reactors burn fuel a quarter slower (seconds per fuel × 1.25). -3 energy cap.

> **Owner comment:** _none yet_

### Ram scoop

- Status: Proposed
- Review: Rejected
- Rating: 1
- Rarity: Rare
- Cost: 28 credits
- Trade-off: Gathers fuel on every jump, but every battle starts with less energy.
- Kind: Ship mod
- Effect: +1 fuel after every jump, if there is cargo space for it. -2 battle-start energy.

> **Owner comment:** _none yet_

### Bounty licence

- Status: In game
- Review: Approved
- Rarity: Common
- Version: Beta
- Cost: 22 credits
- Trade-off: More credits from every win, but tougher enemies mean longer fights that cost hull and fuel.
- Kind: Ship mod
- Effect: +5 credits for each battle won. Every enemy has 3 more hull.

> **Owner comment:** _none yet_

### Hair-trigger relays

- Status: In game
- Review: Approved
- Rating: 4
- Rarity: Legendary
- Version: Beta
- Cost: 24 credits
- Trade-off: Every weapon fires the moment a battle starts, but with half the battle-start energy, so the opening volley can drain the store.
- Kind: Ship mod
- Effect: Every weapon starts each battle fully charged. Battle-start energy is halved, rounded down.

> **Owner comment:** _none yet_

### Tungsten slugs

- Status: Proposed
- Review: Approved
- Rarity: Uncommon
- Cost: 26 credits
- Trade-off: Kinetic weapons hit harder, but ammo takes twice the cargo space, crowding out fuel.
- Kind: Ship mod
- Effect: Kinetic weapon shots deal 1 more damage. Each unit of ammo takes 2 cargo space.

> **Owner comment:** _none yet_

### Slow-burn gel

- Status: In game
- Review: Approved
- Rating: 2
- Rarity: Common
- Cost: 22 credits
- Trade-off: Overheat deals more damage, but Overheat weapons cost more energy, which the reactor pays for in fuel.
- Kind: Ship mod
- Effect: Every third hit that applies Overheat adds one extra stack. Overheat weapons cost 1 more energy a shot. Ember drone upkeep rises by 0.2 energy a second.

> **Owner comment:** _none yet_

### Field harmonizer

- Status: In game
- Review: Approved
- Rating: 3
- Rarity: Rare
- Cost: 26 credits
- Trade-off: Shields restore faster, but the reactor makes less energy for everything else.
- Kind: Ship mod
- Effect: Shields restore points 50% faster (every restore interval × 2/3). Total reactor output -0.5 energy a second.

> **Owner comment:** _none yet_

### Cargo netting

- Status: Proposed
- Review: Approved
- Rating: 2
- Rarity: Common
- Cost: 20 credits
- Trade-off: More cargo space, but the netting replaces internal bracing and lowers maximum hull.
- Kind: Ship mod
- Effect: +15 cargo space. -3 maximum hull.

> **Owner comment:** _none yet_

### Nanite paste

- Status: In game
- Review: Approved
- Rating: 3
- Rarity: Uncommon
- Cost: 26 credits
- Trade-off: Repairs hull after every win, but each repair costs credits.
- Kind: Ship mod
- Effect: After each battle won, restores 2 hull and costs 3 credits. Skipped if the hull is full or you have fewer than 3 credits.

> **Owner comment:** _none yet_

### Focusing lens

- Status: In game
- Review: Approved
- Rarity: Uncommon
- Cost: 22 credits
- Trade-off: Energy weapons strip shields faster, but every energy shot costs more energy, and with it more fuel.
- Kind: Ship mod
- Effect: Energy weapon shots deal 1 more damage to shield points. Energy weapons cost 0.5 more energy a shot.

> **Owner comment:** lower energy cost to 0.5

### Insulated lining

- Status: Proposed
- Rarity: Common
- Cost: 20 credits
- Trade-off: Large Overheat stacks do less damage, but the lining takes cargo space.
- Kind: Ship mod
- Effect: For review (D31). Reduce each Overheat tick of two or more damage by one. Costs 5 cargo space.

> **Owner comment:** _none yet_

### Overclocked coils

- Status: Proposed
- Review: Approved
- Rating: 3
- Rarity: Uncommon
- Cost: 30 credits
- Trade-off: Energy weapons fire faster, but each shot costs more energy, so energy use and fuel consumption rise sharply.
- Kind: Ship mod
- Effect: Energy weapon cooldowns are 20% shorter. Energy weapons cost 0.5 more energy a shot. A Pulse laser goes from 1 to 1.25 DPS and from 1 to about 1.67 energy a second.

> **Owner comment:** _none yet_

### Micro-capacitors

- Status: In game
- Review: Approved
- Rating: 4
- Rarity: Rare
- Cost: 26 credits
- Trade-off: Small modules charge for free, but the refit lowers maximum hull.
- Kind: Ship mod
- Archetype: Small frame
- Effect: Each one-cell module that uses energy charges as if given 0.5 energy a second more, at no cost to the reactor. -3 maximum hull.

> **Owner comment:** _none yet_

### Quick-cycle grease

- Status: Proposed
- Review: Rejected
- Rating: 1
- Rarity: Uncommon
- Cost: 24 credits
- Trade-off: Rapid weapons fire sooner and spend energy and fuel faster; heavy ones fire later.
- Kind: Ship mod
- Archetype: Rapid fire
- Effect: Rapid weapons have 15% shorter cooldowns. Heavy weapons have 15% longer ones.

> **Owner comment:** _none yet_

### Heavy calibre

- Status: Proposed
- Review: Rejected
- Rating: 1
- Rarity: Uncommon
- Cost: 26 credits
- Trade-off: Heavy weapons hit much harder, at the cost of every other weapon's damage.
- Kind: Ship mod
- Archetype: Heavy hitter
- Effect: Heavy weapons deal a quarter more damage. Every other weapon deals 1 less a shot, to a minimum of 1.

> **Owner comment:** _none yet_

### Load-bearing spine

- Status: In game
- Review: Approved
- Rarity: Uncommon
- Version: Beta
- Cost: 28 credits
- Trade-off: A big reactor makes more energy, but the extra mass makes every jump cost more fuel.
- Kind: Ship mod
- Archetype: Large frame
- Effect: Each reactor of 4 cells or more makes 0.5 energy a second more. Every jump costs 1 more fuel.

> **Owner comment:** _none yet_

### Polished hull

- Status: Proposed
- Rarity: Uncommon
- Cost: 26 credits
- Trade-off: Big shields power your weapons, but the polishing gear takes cargo space.
- Kind: Ship mod
- Archetype: Bulwark
- Effect: While you have more than 3 shield points, every weapon shot deals 1 more damage. -10 cargo space.

> **Owner comment:** _none yet_

### Cold trace

- Status: In game
- Review: Approved
- Rating: 3
- Rarity: Uncommon
- Cost: 24 credits
- Trade-off: Effects last longer, but every battle starts with less energy.
- Kind: Ship mod
- Archetype: Lockdown
- Effect: Timed debuffs you apply last 25% longer. -2 battle-start energy.

> **Owner comment:** Change to 25% longer

### Weak-point charts

- Status: In game
- Review: Approved
- Rating: 3
- Rarity: Uncommon
- Cost: 22 credits
- Trade-off: Vulnerable bites harder, but the charts take cargo space that fuel could use.
- Kind: Ship mod
- Archetype: Expose
- Effect: An enemy you make Vulnerable takes 40% more damage instead of 25%. -10 cargo space.

> **Owner comment:** _none yet_

## Consumables

### Patch kit

- Status: In game
- Review: Approved
- Rating: 3
- Rarity: Common
- Cost: 10 credits
- Trade-off: Hull on demand, for credits and 2 units of cargo space while carried.
- Kind: Consumable
- Effect: Restores 5 hull, up to the maximum. Only between nodes, not in battle.
- Cargo: 2 units

> **Owner comment:** _none yet_

### Energy flask

- Status: In game
- Review: Approved
- Rarity: Common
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
- Rarity: Common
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
- Rarity: Uncommon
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
- Rating: 1
- Rarity: Common
- Cost: 5 credits
- Trade-off: Costs more than the fuel would at a port, but takes 1 cargo space where the fuel takes 2 to 5, and works far from a port.
- Kind: Consumable
- Effect: The next jump costs no fuel. Only between nodes.
- Cargo: 1 unit

> **Owner comment:** _none yet_

### Shield primer

- Status: In game
- Review: Approved
- Rarity: Common
- Version: Beta
- Cost: 7 credits
- Trade-off: Refills shields without spending energy, for credits and cargo space. Useless without a shield.
- Kind: Consumable
- Effect: In battle, restores every shield point to its cap.
- Cargo: 1 unit

> **Owner comment:** _none yet_

## Review batch 01

### Salvage bond

- Status: In game
- Review: Approved
- Rating: 3
- Batch: 01
- Rarity: Common
- Cost: 20 credits
- Trade-off: Armour and shields protect the full payout. Overheat damage reduces it.
- Kind: Ship mod
- Effect: Earn 5 credits after each non-boss battle won without hull damage, or 2 after taking hull damage. One per ship.

> **Owner comment:** Interesting idea, but 24 credits seem steep. Also, it could give 2 credits still, if you take some damage.

### Distress licence

- Status: Proposed
- Review: Rejected
- Rating: 1
- Batch: 01
- Rarity: Common
- Cost: 21 credits
- Trade-off: Turn a safe route into shopping money. The licence earns nothing when the hull needs repairs.
- Kind: Ship mod
- Effect: At each rest stop, exploring instead of repairing also pays 7 credits.

> **Owner comment:** _none yet_

### Return ticket

- Status: Proposed
- Review: Rejected
- Rating: 1
- Batch: 01
- Rarity: Uncommon
- Cost: 23 credits
- Trade-off: Pay credits to soften expensive detours. Three cheap jumps still cost less and may avoid a fight.
- Kind: Ship mod
- Effect: After every third jump costing at least 2 fuel, recover 2 fuel on arrival, up to capacity. Show the counter on the map. One per ship.

> **Owner comment:** _none yet_

### Ballast ledger

- Status: Proposed
- Review: Rejected
- Rating: 1
- Batch: 01
- Rarity: Uncommon
- Cost: 25 credits
- Trade-off: Leave goods unsold to improve the opening volley, tying up credits and cargo space.
- Kind: Ship mod
- Effect: A ship carrying at least 6 units of trade goods starts battle with 3 extra stored energy in its lowest-charge reactor, up to its cap. Otherwise gain 1.

> **Owner comment:** _none yet_

### Cold rivets

- Status: Proposed
- Review: Rejected
- Rating: 1
- Batch: 01
- Rarity: Common
- Cost: 26 credits
- Trade-off: An insurance purchase against sustained heat. The first tick still lands and the credits could buy a weapon upgrade.
- Kind: Ship mod
- Effect: The first time each battle that Overheat damages your hull, remove up to 2 additional stacks after that tick. Gain 1 maximum hull on acquisition.

> **Owner comment:** change to just get 1 less overheated stack every time it's overheated

### Spare breech

- Status: In game
- Review: Approved
- Rating: 4
- Batch: 01
- Rarity: Uncommon
- Cost: 25 credits
- Trade-off: Spend credits to stretch a small magazine. A fast gun might claim the discount intended for a costly volley.
- Kind: Ship mod
- Effect: Every fourth ammo-consuming volley costs 1 less ammo. Count across battles. A fully discounted volley can fire from an empty hold. One per ship.

> **Owner comment:** _none yet_

### Survey warrant

- Status: Proposed
- Review: Approved
- Rating: 4
- Batch: 01
- Rarity: Uncommon
- Cost: 22 credits
- Trade-off: Pay for information before committing fuel to a detour. The rebate competes with buying a useful module immediately.
- Kind: Ship mod
- Effect: The first time each act you enter a shop without buying or selling anything, receive 9 credits on departure. The starting and reward ports do not count. Also reveal the next shop’s module stock one jump away. One per ship.

> **Owner comment:** Make these separate items, and both stronger. I think 9 gold bonus for every clean departure, not only first.

### Dented recorder

- Status: Proposed
- Review: Rejected
- Rating: 1
- Batch: 01
- Rarity: Common
- Cost: 20 credits
- Trade-off: Low hull pays for future rebuilding, but staying damaged to claim another payout risks the run.
- Kind: Ship mod
- Effect: When a non-boss victory leaves you at or below one third hull, gain 1 scrap and 4 credits. Leave scrap behind if it does not fit.

> **Owner comment:** Change to give scrap every 5 damage taken, and call it something like "recycler"

### Split invoice

- Status: Proposed
- Batch: 01
- Rarity: Uncommon
- Cost: 28 credits
- Trade-off: Spread purchases across several stops to save credits, at the cost of route freedom and fuel.
- Kind: Ship mod
- Effect: The first module bought at each shop costs 6 fewer credits. Each additional module there costs 3 more. Prices cannot drop below zero. One per ship.

> **Owner comment:** _none yet_

### Refractory foil

- Status: Proposed
- Batch: 01
- Rarity: Rare
- Cost: 27 credits
- Trade-off: Your heat weapon protects the hull, but every interception reduces the damage still to come from Overheat.
- Kind: Ship mod
- Effect: When an enemy with at least 3 Overheat hits your hull, remove 1 enemy stack to reduce that hit by 2, down to a minimum of 1. One per ship.

> **Owner comment:** _none yet_

## Review batch 03

Replacements for T156. The original entries and their reviews stay above.

### Clean-hands rebate

- Status: In game
- Review: Approved
- Rating: 2
- Batch: 03
- Rarity: Uncommon
- Cost: 22 credits
- Trade-off: Nine credits for walking past a shop competes with the module on its shelf.
- Kind: Ship mod
- Effect: Every time you leave a shop without buying or selling anything, receive 9 credits. The space port and reward ports don't count. One per ship.
- Replaces: the first effect of Survey warrant, split out and no longer limited to once an act (T156).

> **Owner comment:** _none yet_

### Manifest reader

- Status: In game
- Review: Approved
- Rating: 3
- Batch: 03
- Rarity: Uncommon
- Cost: 20 credits
- Trade-off: Information only: the credits could have bought the module you went looking for.
- Kind: Ship mod
- Effect: The map shows the full module and ship mod stock of every shop up to two jumps away. One per ship.
- Replaces: the second effect of Survey warrant, split out and reaching two jumps instead of one (T156).

> **Owner comment:** _none yet_

### Heat reclamator

- Status: In game
- Review: Approved
- Rating: 4
- Batch: 03
- Rarity: Uncommon
- Cost: 26 credits
- Trade-off: Steady protection against heat, and nothing at all against anything else.
- Kind: Ship mod
- Effect: Every 5 seconds, convert one Overheat stack on your ship into one energy before the damage tick if a reactor has room. One per ship.
- Replaces: Heat rivets, per the owner’s revised conversion rule below.

> **Owner comment:** Change it to: every 5 seconds, convert 1 stack of overheat to 1 energy, and update the name

### Recycler

- Status: In game
- Review: Approved
- Rating: 4
- Batch: 03
- Rarity: Uncommon
- Cost: 20 credits
- Trade-off: Damage pays for rebuilding, but you have to take it first.
- Kind: Ship mod
- Effect: Gain 1 scrap for every 5 hull damage you take in a run, counted across fights. Scrap that doesn't fit is lost. One per ship.
- Replaces: Dented recorder, as your comment asks.

> **Owner comment:** _none yet_

### Fuel rebate chit

- Status: In game
- Review: Approved
- Rating: 3
- Batch: 03
- Rarity: Common
- Cost: 18 credits
- Trade-off: Only long routes pay it back.
- Kind: Ship mod
- Effect: Arriving at a shop, receive 2 credits for each jump made since the last shop. One per ship.
- Replaces: Return ticket (rejected).

> **Owner comment:** _none yet_

### Salvage clamps

- Status: In game
- Review: Approved
- Rating: 3
- Batch: 03
- Rarity: Uncommon
- Cost: 24 credits
- Trade-off: Better loot from fights, for a hull you must keep risking.
- Kind: Ship mod
- Effect: A won battle leaves 2 extra units of its trade goods, or 1 scrap if it has none. One per ship.
- Replaces: Distress licence (rejected).

> **Owner comment:** _none yet_

### Ballast capacitors

- Status: In game
- Review: Approved
- Rating: 4
- Batch: 03
- Rarity: Rare
- Cost: 24 credits
- Trade-off: Full holds charge the guns, and leave less room for fuel.
- Kind: Ship mod
- Effect: Start each battle with 1 extra stored energy for every 10 cargo units used, at most 5, up to the reactor's cap. One per ship.
- Replaces: Ballast ledger (rejected).

> **Owner comment:** _none yet_

### Slip-drive coil

- Status: Proposed
- Review: Rejected
- Rating: 1
- Batch: 03
- Rarity: Rare
- Cost: 9 credits
- Trade-off: A free jump costs cargo space now and is gone once used.
- Kind: Consumable
- Effect: Consumable, 1 cargo unit: the next jump costs no fuel and its fight, if any, starts with your weapons charged.
- Replaces: Jump solver (rejected).

> **Owner comment:** _none yet_

## Review batch 04 — Battle consumables

T178 proposes single-use supplies. Show the cost and target before use. Keep the supply when its effect cannot apply. All values are playtest proposals.

### Phoenix Foam

- Status: In game
- Review: Approved
- Rating: 3
- Batch: 04
- Rarity: Rare
- Version: Beta
- Kind: Consumable
- Cost: 12 credits
- Cargo: 2 units
- Effect: In combat, restore 5 hull immediately, up to maximum. Add 1 Overheat to your ship as the foam cures.
- Trade-off: Buys survival before a volley. With no existing heat the repair nets 4 hull. Existing heat makes the cure more expensive.

> **Owner comment:** _none yet_

### Cold Snap

- Status: In game
- Review: Approved
- Rating: 3
- Batch: 04
- Rarity: Common
- Version: Beta
- Kind: Consumable
- Cost: 7 credits
- Cargo: 1 unit
- Effect: Remove up to 4 Overheat from your ship. Your reactors generate no energy for the next 2 seconds. Stored energy still works.
- Trade-off: Save hull now or keep charging the shield that will stop the next shot.

> **Owner comment:** _none yet_

### Return to Sender

- Status: Proposed
- Batch: 04
- Rarity: Rare
- Version: Beta
- Kind: Consumable
- Cost: 10 credits
- Cargo: 1 unit
- Effect: Add 3 reflective shield points until the fight ends. Damage they stop is dealt back to the attacker’s hull.
- Trade-off: Spend credits and cargo space on protection that also hits back. A heavy shot strips it at once.

> **Owner comment:** _none yet_

#### Before revision T293

> - Status: Proposed
> - Review: Rejected
> - Rating: 1
> - Batch: 04
> - Rarity: Rare
> - Version: Beta
> - Kind: Consumable
> - Cost: 10 credits
> - Cargo: 1 unit
> - Effect: For 5 seconds, the first shot fully absorbed by your shields deals its absorbed damage to the attacking hull. The shot still spends shield points.
> - Trade-off: Spend shield charge and cargo on a counterattack. A light shot can waste the whole dose.
>
> > **Owner comment:** simplify - add a 3 point reflective shield

### Last Cartridge

- Status: Proposed
- Batch: 04
- Rarity: Common
- Version: Beta
- Kind: Consumable
- Cost: 8 credits
- Cargo: 1 unit
- Effect: Your next ammo weapon volley uses no ammo, even with an empty magazine, and deals double damage. Expires at battle end.
- Trade-off: Spend credits and a cargo slot on one much heavier salvo instead of more ammo.

> **Owner comment:** _none yet_

#### Before revision T293

> - Status: Proposed
> - Review: Rejected
> - Rating: 1
> - Batch: 04
> - Rarity: Common
> - Version: Beta
> - Kind: Consumable
> - Cost: 8 credits
> - Cargo: 1 unit
> - Effect: Your next ammo weapon volley uses no ammo, even with an empty magazine. It adds 2 Overheat to your hull when fired. Expires at battle end.
> - Trade-off: Trade hull for one more expensive salvo. Ordinary ammo is cheaper for a small gun.
>
> > **Owner comment:** it cost 8 when you could just buy an ammo and get no drawbacks???

### Hotwire

- Status: Proposed
- Batch: 04
- Rarity: Uncommon
- Version: Beta
- Kind: Consumable
- Cost: 9 credits
- Cargo: 1 unit
- Effect: Burn 2 fuel to finish charging every powered weapon. Firing still requires ammo.
- Trade-off: Spend route fuel to land a whole volley early.

> **Owner comment:** _none yet_

#### Before revision T293

> - Status: Proposed
> - Review: Rejected
> - Rating: 1
> - Batch: 04
> - Rarity: Uncommon
> - Version: Beta
> - Kind: Consumable
> - Cost: 9 credits
> - Cargo: 1 unit
> - Effect: Burn 2 fuel to finish charging the powered weapon closest to firing. Show the selected gun before use. Firing still requires ammo.
> - Trade-off: Spend route fuel to land a shot before an enemy shield returns. A nearly full gun saves little time.
>
> > **Owner comment:** weak

### Decoy Crate

- Status: In game
- Review: Approved
- Rating: 4
- Batch: 04
- Rarity: Uncommon
- Version: Beta
- Kind: Consumable
- Cost: 6 credits
- Cargo: 2 units
- Effect: Jettison one chosen unit of trade goods to divert the next enemy volley, including every shot in it. A later follow-up volley still hits normally.
- Trade-off: Sacrifice sale income to protect hull against a large salvo. A single weak hit wastes the decoy.

> **Owner comment:** _none yet_

### Blackout Fuse

- Status: Proposed
- Review: Rejected
- Rating: 1
- Batch: 04
- Rarity: Rare
- Version: Beta
- Kind: Consumable
- Cost: 8 credits
- Cargo: 1 unit
- Effect: Empty both sides’ stored reactor energy. Leave weapon charge, allocations and generation unchanged.
- Trade-off: Wait until your reserve is empty to drain theirs. Costs cargo and can disrupt your own burst.

> **Owner comment:** _none yet_

### Field Splice

- Status: Proposed
- Review: Rejected
- Rating: 1
- Batch: 04
- Rarity: Uncommon
- Version: Beta
- Kind: Consumable
- Cost: 9 credits
- Cargo: 1 unit
- Effect: Spend 2 Scrap to repair one damaged active drone to full hull. Preview which drone receives the repair. Cannot revive a destroyed drone.
- Trade-off: Keep a charged drone alive without another launch. Spend Scrap that could build a blueprint.

> **Owner comment:** _none yet_

### Pressure Valve

- Status: In game
- Batch: 04
- Rarity: Common
- Version: Beta
- Kind: Consumable
- Cost: 7 credits
- Cargo: 1 unit
- Effect: Gain 4 stored energy. You can also give up to 3 shield points for 2 more energy each. Energy that doesn’t fit in your reactors is lost.
- Trade-off: Cargo space for a burst of power, and protection for a bigger one.

> **Owner comment:** _none yet_

#### Before revision T293

> - Status: In game
> - Review: Approved
> - Rating: 2
> - Batch: 04
> - Rarity: Common
> - Version: Beta
> - Kind: Consumable
> - Cost: 7 credits
> - Cargo: 1 unit
> - Effect: Convert up to 3 current shield points into 2 stored energy each. Only consume whole points that fit in the reactors.
> - Trade-off: Trade protection for weapon power. Most useful against piercing attacks.
>
> > **Owner comment:** weak and situational

### Exit Interview

- Status: In game
- Review: Approved
- Rating: 2
- Batch: 04
- Rarity: Legendary
- Version: Beta
- Kind: Consumable
- Cost: 6 credits
- Cargo: 1 unit
- Effect: Before a fight ends, mark an enemy module. On victory take the marked module as disassembled cargo instead of the enemy’s base credit payout if it fits (D52). Show the payout and cargo required first. No payout on escape.
- Trade-off: Give up spendable credits for equipment. You need enough space to carry it.

> **Owner comment:** mark a module, it's more intereting

## Review batch 06

### Lunch money

- Status: Proposed
- Review: Rejected
- Rating: 1
- Batch: 06
- Rarity: Common
- Cost: 20 credits
- Trade-off: Carry Scrap past a buyer to keep exploring on a damaged hull. The patch also spends material for blueprints.
- Kind: Ship mod
- Effect: At a rest stop, spend 1 Scrap to repair 3 hull before exploring. Only offered if damaged. You can still choose the usual repair instead. One per ship.

> **Owner comment:** _none yet_

### Standby ticket

- Status: Proposed
- Review: Rejected
- Rating: 1
- Batch: 06
- Rarity: Common
- Cost: 21 credits
- Trade-off: Save credits for a long jump or buy equipment now and stay on cheap routes.
- Kind: Ship mod
- Effect: Once per act, when choosing a jump costing at least 2 fuel, pay 6 credits instead of its full fuel cost. Offer it before declaring the ship stranded. One per ship.

> **Owner comment:** _none yet_

### Dry dock doctrine

- Status: Proposed
- Review: Rejected
- Rating: 1
- Batch: 06
- Rarity: Uncommon
- Cost: 25 credits
- Trade-off: Bank winnings for repairs and give up spending them at events. Take cash immediately if the next stop is far away.
- Kind: Ship mod
- Effect: On victory, take the credits now or reserve them until the next shop. There, spend the reserve on hull repairs at 3 credits per point before trading. Only one payout can be reserved. Return unused credits on departure, removal or act end. One per ship.

> **Owner comment:** _none yet_

### Hardpoint lock

- Status: Proposed
- Review: Rejected
- Rating: 1
- Batch: 06
- Rarity: Uncommon
- Cost: 26 credits
- Trade-off: Save ammo by standing still through an incoming volley or spend energy evading and lose the extra shot.
- Kind: Ship mod
- Effect: While no thruster receives power, disable all evasion. After 4 continuous seconds anchored, the next ammo volley fires twice for its normal ammo cost. Reset the timer on firing the duplicate or powering a thruster. One per ship.

> **Owner comment:** _none yet_

### Night watch

- Status: Proposed
- Review: Rejected
- Rating: 1
- Batch: 06
- Rarity: Rare
- Cost: 32 credits
- Trade-off: Turn surplus shield into offence during quiet periods. Holding fire against a rapid attacker can leave the hull exposed.
- Kind: Ship mod
- Effect: After 3 consecutive seconds with all guns unpowered, spend 2 current shield to launch a 5-damage countershot. Requires two shield and a powered shield module. The timer restarts after each shot and resets if a gun receives power. One per ship.

> **Owner comment:** _none yet_

### Second shift

- Status: Proposed
- Review: Rejected
- Rating: 1
- Batch: 06
- Rarity: Rare
- Cost: 33 credits
- Trade-off: Power two ports early and divert weapon energy to replacements, or carry spare drone units and rely on the cheaper normal launch.
- Kind: Ship mod
- Effect: Once per fight, when a drone is destroyed while another drone is active, its port can rebuild it for 8 energy without a drone unit. Pausing the port pauses rebuilding. One per ship.

> **Owner comment:** _none yet_

### Hazard pay

- Status: Proposed
- Review: Rejected
- Rating: 1
- Prior rating: 2
- Batch: 06
- Rarity: Legendary
- Cost: 35 credits
- Trade-off: Spend ammo and reactor fuel quickly to earn the payout or skip the wager and use a safer shield cycle.
- Kind: Ship mod
- Effect: Before entering a non-boss fight, optionally stake 8 credits. Win within 12 seconds to get the stake back plus 12 credits. Otherwise lose it, including on escape. Show the deadline beside the battle clock. One per ship.

> **Owner comment:** _none yet_

### Bonded warehouse

- Status: Proposed
- Review: Rejected
- Rating: 1
- Batch: 06
- Rarity: Legendary
- Cost: 35 credits
- Trade-off: Commit space and a route to a distant buyer. Breaking the seal can free space for fuel or a valuable drop.
- Kind: Ship mod
- Effect: At departure from a shop, seal exactly 5 units of a single trade good. After 3 jumps the next shop buys the sealed lot for twice its ordinary sale total. The lot still occupies cargo and cannot be used until sold or unsealed. Breaking the seal or removing the mod forfeits the bonus. One lot per ship.

> **Owner comment:** _none yet_

### Last known address

- Status: Proposed
- Review: Rejected
- Rating: 1
- Batch: 06
- Rarity: Unique
- Cost: Reward only
- Trade-off: Leave a damaged hull unrepaired and keep a fuel reserve to survive an otherwise lethal gamble. No victory loot on rescue.
- Kind: Ship mod
- Effect: At a rest stop, skip repair and exploration to mark it. Once per act, a fatal combat hit instead leaves you at 1 hull and ends the fight as an escape for 4 fuel. Requires 4 fuel, a mark and a non-boss fight. Clear the mark on use, removal or act change. One per ship.

> **Owner comment:** _none yet_

### The silent partner

- Status: Proposed
- Review: Rejected
- Rating: 1
- Batch: 06
- Rarity: Unique
- Cost: Reward only
- Trade-off: Keep a second gun offline and its cells reserved to earn credits. Take a longer combat route to earn more, or visit a shop early to recover firepower.
- Kind: Ship mod
- Effect: At the starting port of each act, choose one installed weapon to lend to a convoy until the next shop. It leaves the grid and pays 6 credits per battle won while away. At the shop it returns to its reserved cells before trading. Return it on removal or act end with no extra payout. Limit one loan per act. Require another installed weapon to start the loan.

> **Owner comment:** _none yet_

## Review batch 08

Ten alternatives to Batch 06 (T220). Each effect fits in one sentence.

### Loose change

- Status: Proposed
- Review: Approved
- Batch: 08
- Rarity: Common
- Cost: 20 credits
- Trade-off: Fly light for a payout or bring more fuel and ammo for the long route.
- Kind: Ship mod
- Limit: One per ship
- Effect: On reaching a shop, earn 1 credit for every 5 free cargo units, up to 8 credits.

> **Owner comment:** _none yet_

#### Before revision T293

> - Status: Proposed
> - Review: Rejected
> - Rating: 1
> - Prior rating: 2
> - Batch: 08
> - Rarity: Common
> - Cost: 20 credits
> - Trade-off: Fly light for a payout or bring more fuel and ammo for the long route.
> - Kind: Ship mod
> - Limit: One per ship
> - Effect: Win a battle that you started with at least five free shared cargo units to earn 5 extra credits.
>
> > **Owner comment:** The idea is good but the balance and trigger feels weird

### Crash pads

- Status: In game
- Review: Approved
- Rating: 3
- Batch: 08
- Rarity: Common
- Cost: 20 credits
- Trade-off: Reserve cargo for Scrap or sell it and take the hit.
- Kind: Ship mod
- Limit: One per ship
- Effect: The first enemy shot to reach your hull each battle spends 1 Scrap if available to block up to 3 damage.

> **Owner comment:** _none yet_

### Evasion dynamo

- Status: In game
- Review: Approved
- Rating: 4
- Batch: 08
- Rarity: Uncommon
- Cost: 24 credits
- Trade-off: Power thrusters to refill the reactor or send that energy straight to the guns.
- Kind: Ship mod
- Limit: One per ship
- Effect: Each dodge puts 2 energy into the reactor with the most empty space, up to its cap.

> **Owner comment:** _none yet_

### Mixed freight

- Status: Proposed
- Review: Rejected
- Rating: 1
- Batch: 08
- Rarity: Uncommon
- Cost: 24 credits
- Trade-off: Carry a variety of goods for the bonus or fill the hold with the best margin and spare fuel.
- Kind: Ship mod
- Limit: One per ship
- Effect: Each shop pays 4 extra credits for the first unit of each trade good you brought in and sell there.

> **Owner comment:** _none yet_

### Live escort

- Status: Proposed
- Review: Rejected
- Rating: 1
- Batch: 08
- Rarity: Rare
- Cost: 30 credits
- Trade-off: Spend drone units and upkeep energy to protect the hull or save them for a harder fight.
- Kind: Ship mod
- Limit: One per ship
- Effect: Each active drone gives your ship 1 plating.

> **Owner comment:** _none yet_

### Lone star

- Status: Proposed
- Review: Approved
- Rating: 4
- Batch: 08
- Rarity: Rare
- Cost: 30 credits
- Trade-off: Save the second gun’s deck space, but the faster gun spends ammo and energy sooner and one stun stops all fire.
- Kind: Ship mod
- Limit: One per ship
- Effect: If you have exactly one gun installed, it charges 35% faster.

> **Owner comment:** _none yet_

#### Before revision T293

> - Status: Proposed
> - Review: Rejected
> - Rating: 1
> - Prior rating: 3
> - Batch: 08
> - Rarity: Rare
> - Cost: 30 credits
> - Trade-off: Leave the second gun in the shop to save deck space and energy, at the risk of a single stun stopping all fire.
> - Kind: Ship mod
> - Limit: One per ship
> - Effect: If you have exactly one gun installed, it fires an extra projectile in every volley at no extra ammo or energy cost.
>
> > **Owner comment:** Give it some drawback, like longer cooldown. Or remove the extra projectile and decrease cooldown

### Cold fusion

- Status: Proposed
- Review: Approved
- Rating: 3
- Batch: 08
- Rarity: Legendary
- Cost: 35 credits
- Trade-off: Put off repairs to stretch fuel or restore hull before the next fight.
- Kind: Ship mod
- Limit: One per ship
- Effect: While your hull is below half, reactors generate energy without burning fuel.

> **Owner comment:** _none yet_

### Double shift

- Status: Proposed
- Review: Rejected
- Rating: 1
- Batch: 08
- Rarity: Legendary
- Cost: 35 credits
- Trade-off: Route through rest stops for free supplies and repairs or keep paid repairs available on a shop route.
- Kind: Ship mod
- Limit: One per ship
- Effect: You repair and explore together at rest stops, but shops will not repair your hull.

> **Owner comment:** _none yet_

### Backseat gunner

- Status: Proposed
- Batch: 08
- Rarity: Unique
- Cost: 40 credits, sold only in an exotic shop (a new stop the game doesn’t have yet)
- Trade-off: Pack a gun to free deck cells and spend cargo space on both the dismantled weapon and its ammo.
- Kind: Ship mod
- Limit: One per ship
- Effect: Your first packed ammo weapon fires from cargo at its usual speed and ammo cost.

> **Owner comment:** _none yet_

#### Before revision T293

> - Status: Proposed
> - Review: Approved
> - Rating: 3
> - Batch: 08
> - Rarity: Unique
> - Cost: Reward only
> - Trade-off: Pack a gun to free deck cells and spend cargo space on both the dismantled weapon and its ammo.
> - Kind: Ship mod
> - Limit: One per ship
> - Effect: Your first packed ammo weapon fires from cargo at its usual speed and ammo cost.
>
> > **Owner comment:** Sells in an exotic shop

### Counterclaim

- Status: In game
- Review: Approved
- Rating: 4
- Batch: 08
- Rarity: Unique
- Cost: Reward only
- Trade-off: Spend hull to return fire or protect it with shields and save credits on repairs.
- Kind: Ship mod
- Limit: One per ship
- Effect: Every point of hull damage you take from enemy shots also costs the enemy 1 hull.

> **Owner comment:** _none yet_

## Review batch 09

### Spare barrel

- Status: Proposed
- Review: Rejected
- Rating: 1
- Prior rating: 2
- Batch: 09
- Rarity: Uncommon
- Cost: 25 credits
- Trade-off: Keep a spare gun in cargo or buy a new one instead of saving for repairs.
- Kind: Ship mod
- Limit: One per ship
- Effect: The first gun you install at each shop gains 1 damage per hit until the next shop.

> **Owner comment:** _none yet_

#### Before revision T246

> - Status: Proposed
> - Review: Approved
> - Rating: 3
> - Batch: 09
> - Rarity: Uncommon
> - Cost: 25 credits
> - Trade-off: Keep a spare gun in cargo or buy a new one instead of saving for repairs.
> - Kind: Ship mod
> - Limit: One per ship
> - Effect: The first gun you install at each shop gains 1 damage per hit until the next shop. Moving it keeps the bonus.
>
> > **Owner comment:** remove the moving part of the description in-game. It is implied

### Quiet running

- Status: Proposed
- Review: Rejected
- Rating: 1
- Batch: 09
- Rarity: Common
- Cost: 16 credits
- Trade-off: Follow the repair route to save fuel or fight for credits.
- Kind: Ship mod
- Limit: One per ship
- Effect: Every jump into a rest stop costs 1 less fuel, down to zero.

> **Owner comment:** _none yet_

### Pressure seal

- Status: Proposed
- Review: Approved
- Batch: 09
- Rarity: Uncommon
- Cost: 24 credits
- Trade-off: Save power with a small shield or invest in continuous cover.
- Kind: Ship mod
- Limit: One per ship
- Effect: The first time your shields break each fight, prevent the next 3 hull damage.

> **Owner comment:** _none yet_

### Offcut bin

- Status: Proposed
- Review: Rejected
- Rating: 1
- Batch: 09
- Rarity: Uncommon
- Cost: 27 credits
- Trade-off: Spend credits on repairs to fund crafting or keep the money for equipment.
- Kind: Ship mod
- Limit: One per ship
- Effect: Repairing hull at a shop also gives 1 scrap per point paid for.

> **Owner comment:** _none yet_

### Crate hooks

- Status: Proposed
- Review: Approved
- Rating: 4
- Batch: 09
- Rarity: Uncommon
- Cost: 18 credits
- Trade-off: Carry merchandise in space otherwise reserved for fuel.
- Kind: Ship mod
- Limit: One per ship
- Effect: Each trade good sold returns 1 fuel if it fits after the sale.

> **Owner comment:** _none yet_

#### Before revision T246

> - Status: Proposed
> - Review: Approved
> - Rating: 2
> - Batch: 09
> - Rarity: Common
> - Cost: 18 credits
> - Trade-off: Carry merchandise in space otherwise reserved for fuel.
> - Kind: Ship mod
> - Limit: One per ship
> - Effect: Each trade good sold returns 1 fuel if it fits after the sale.
>
> > **Owner comment:** should have higher rarity

### Long fuse

- Status: Proposed
- Batch: 09
- Rarity: Rare
- Cost: 34 credits
- Trade-off: Choose a multishot gun for damage or preserve fast fire against drones.
- Kind: Ship mod
- Limit: One per ship
- Effect: Mark one weapon at a stop. Its volleys deal 2 more damage per hit and take 2 seconds longer to charge.

> **Owner comment:** _none yet_

### Crossfeed valve

- Status: Proposed
- Batch: 09
- Rarity: Rare
- Cost: 32 credits
- Trade-off: Overdraw the reactor to finish a fight or save fuel by throttling demand.
- Kind: Ship mod
- Limit: One per ship
- Effect: Once per fight, when storage first empties, burn 1 extra fuel if available to restore 6 energy up to capacity.

> **Owner comment:** _none yet_

### Receipt printer

- Status: Proposed
- Batch: 09
- Rarity: Common
- Cost: 14 credits
- Trade-off: Pay for a poor selection now to keep a free reroll for a richer stop.
- Kind: Ship mod
- Limit: One per ship
- Effect: Every second shop reroll is free. The count carries between shops.

> **Owner comment:** _none yet_

### Boarding deposit

- Status: Proposed
- Batch: 09
- Rarity: Uncommon
- Cost: 21 credits
- Trade-off: Take extra fights for cash or divert to a shop before risking a retreat.
- Kind: Ship mod
- Limit: One per ship
- Effect: Win a battle to bank 4 credits. Collect the bank at the next shop. Escaping empties it.

> **Owner comment:** _none yet_

### Open circuit

- Status: Proposed
- Batch: 09
- Rarity: Rare
- Cost: 35 credits
- Trade-off: Leave room on deck for a stronger opening or install more equipment.
- Kind: Ship mod
- Limit: One per ship
- Effect: Each empty deck cell adds 1 starting energy, up to 6 and limited by storage.

> **Owner comment:** _none yet_

### Tow cable

- Status: Proposed
- Batch: 09
- Rarity: Uncommon
- Cost: 20 credits
- Trade-off: Leave cargo space for supplies at the expense of loot.
- Kind: Ship mod
- Limit: One per ship
- Effect: When you skip a post-fight bonus, take 2 fuel and 1 ammo if all three units fit.

> **Owner comment:** _none yet_

### Ration stamp

- Status: Proposed
- Batch: 09
- Rarity: Common
- Cost: 15 credits
- Trade-off: Reserve cargo for ammunition or carry goods and explore instead.
- Kind: Ship mod
- Limit: One per ship
- Effect: At a rest stop, taking repairs also grants 3 ammo if it fits.

> **Owner comment:** _none yet_

## Review batch 10

### Opening salvo

- Status: Proposed
- Batch: 10
- Rarity: Uncommon
- Cost: 28 credits
- Trade-off: Front-load damage at the price of the cash for a new module.
- Kind: Ship mod
- Limit: One per ship
- Effect: The first volley you fire in a fight always crits.

> **Owner comment:** _none yet_

#### Before revision T293

> - Status: Proposed
> - Review: Approved
> - Rating: 4
> - Batch: 10
> - Rarity: Uncommon
> - Cost: 28 credits
> - Trade-off: Front-load damage at the price of the cash for a new module.
> - Kind: Ship mod
> - Limit: One per ship
> - Effect: Only the first volley you fire in a fight deals double damage.
>
> > **Owner comment:** reword: The first volley you fire always crits


#### Before revision T293

> - Status: Proposed
> - Review: Approved
> - Rating: 3
> - Flags: Overpowered
> - Batch: 10
> - Rarity: Uncommon
> - Cost: 28 credits
> - Trade-off: Front-load damage at the price of the cash for a new module.
> - Kind: Ship mod
> - Limit: One per ship
> - Effect: Each weapon’s first volley in a fight deals double damage.
>
> > **Owner comment:** _none yet_

### War chest

- Status: Proposed
- Batch: 10
- Rarity: Rare
- Cost: 32 credits
- Trade-off: Hold money for damage or spend it on gear.
- Kind: Ship mod
- Limit: One per ship
- Effect: Every gun deals 1 more damage per hit for each 40 credits you hold.

> **Owner comment:** _none yet_

#### Before revision T293

> - Status: Proposed
> - Review: Rejected
> - Rating: 1
> - Batch: 10
> - Rarity: Rare
> - Cost: 32 credits
> - Trade-off: Hold money for damage or spend it on gear.
> - Kind: Ship mod
> - Limit: One per ship
> - Effect: Every gun deals 1 more damage per hit for each 40 credits you hold, up to 2.
>
> > **Owner comment:** remove cap


#### Before revision T293

> - Status: Proposed
> - Review: Rejected
> - Rating: 1
> - Flags: Underpowered
> - Batch: 10
> - Rarity: Rare
> - Cost: 32 credits
> - Trade-off: Hold money for damage or spend it on gear.
> - Kind: Ship mod
> - Limit: One per ship
> - Effect: While you hold at least 60 credits, every gun deals 1 more damage per hit.
>
> > **Owner comment:** _none yet_

### Scar tissue

- Status: Proposed
- Review: Approved
- Rating: 3
- Batch: 10
- Rarity: Rare
- Cost: 34 credits
- Trade-off: Risk low hull now for a sturdier ship later.
- Kind: Ship mod
- Limit: One per ship
- Effect: The first time each fight your hull drops below half, gain 4 maximum hull for the run and repair 4 hull.

> **Owner comment:** _none yet_

#### Before revision T293

> - Status: Proposed
> - Review: Approved
> - Rating: 4
> - Flags: Underpowered, Interesting but rework
> - Batch: 10
> - Rarity: Rare
> - Cost: 34 credits
> - Trade-off: Risk low hull now for a sturdier ship later.
> - Kind: Ship mod
> - Limit: One per ship
> - Effect: The first time each fight your hull drops below half, gain 2 maximum hull for the run.
>
> > **Owner comment:** _none yet_

### Chain reaction

- Status: Proposed
- Review: Approved
- Rating: 3
- Batch: 10
- Rarity: Rare
- Cost: 36 credits
- Trade-off: Kill escorts first or keep firing at the biggest threat.
- Kind: Ship mod
- Limit: One per ship
- Effect: Destroying a ship or drone adds half a charge to all your weapons.

> **Owner comment:** _none yet_

#### Before revision T293

> - Status: Proposed
> - Review: Approved
> - Rating: 4
> - Flags: Overpowered
> - Batch: 10
> - Rarity: Rare
> - Cost: 36 credits
> - Trade-off: Kill escorts first or keep firing at the biggest threat.
> - Kind: Ship mod
> - Limit: One per ship
> - Effect: Destroying a ship or drone fully charges all your weapons.
>
> > **Owner comment:** _none yet_

### Lucky fifth

- Status: Proposed
- Batch: 10
- Rarity: Uncommon
- Cost: 26 credits
- Trade-off: Favour fast guns that spend more ammo.
- Kind: Ship mod
- Limit: One per ship
- Effect: Every fifth volley you fire in a fight is a guaranteed crit.
- Formerly: Lucky seventh

> **Owner comment:** _none yet_

#### Before revision T293

> - Status: Proposed
> - Review: Approved
> - Rating: 4
> - Batch: 10
> - Rarity: Uncommon
> - Cost: 26 credits
> - Trade-off: Favour fast guns that spend more ammo.
> - Kind: Ship mod
> - Limit: One per ship
> - Effect: Every fifth volley you fire in a fight is a guaranteed crit and deals double damage.
> - Formerly: Lucky seventh
>
> > **Owner comment:** Ok, no need to say it deals double damage - that's what a crit is - update the mechanics documentation so I don't need to repeat myself!


#### Before revision T293

> - Status: Proposed
> - Review: Rejected
> - Rating: 1
> - Flags: Interesting but rework
> - Batch: 10
> - Rarity: Uncommon
> - Cost: 26 credits
> - Trade-off: Favour fast guns that spend more ammo.
> - Kind: Ship mod
> - Limit: One per ship
> - Effect: Every seventh volley you fire in a fight deals triple damage.
>
> > **Owner comment:** every 5th volley is a guaranteed crit

### Trophy wall

- Status: Proposed
- Review: Approved
- Rating: 3
- Batch: 10
- Rarity: Common
- Cost: 20 credits
- Trade-off: Seek dangerous fights for lasting hull.
- Kind: Ship mod
- Limit: One per ship
- Effect: Each elite or boss you defeat adds 4 maximum hull.

> **Owner comment:** _none yet_

### Dead man’s switch

- Status: Proposed
- Review: Approved
- Rating: 4
- Batch: 10
- Rarity: Rare
- Cost: 38 credits
- Trade-off: Insure the run and give up a permanent combat bonus.
- Kind: Ship mod
- Limit: One per ship
- Effect: Once per run, a killing hit leaves you at 1 hull and fully charges your weapons.

> **Owner comment:** _none yet_

### Overflow coil

- Status: Proposed
- Review: Approved
- Rating: 4
- Batch: 10
- Rarity: Uncommon
- Cost: 27 credits
- Trade-off: Leave power unused to hurt the enemy, while the reactor keeps burning fuel.
- Kind: Ship mod
- Limit: One per ship
- Effect: While storage is full, the reactor keeps running, and every 4 surplus energy deals 1 damage.

> **Owner comment:** _none yet_

### Black card

- Status: Proposed
- Review: Approved
- Rating: 3
- Batch: 10
- Rarity: Uncommon
- Cost: 25 credits
- Trade-off: Give up a cargo slot and spend credits now for a wider choice of equipment later.
- Kind: Ship mod
- Limit: One per ship
- Effect: While you carry the card, each shop stocks one extra Rare module.

> **Owner comment:** _none yet_

#### Before revision T246

> - Status: Proposed
> - Review: Rejected
> - Rating: 1
> - Batch: 10
> - Cost: Starting bonus
> - Trade-off: Spend credits on a wider selection of gear or save them for supplies.
> - Effect: Every shop stocks one extra Rare module.
>
> > **Owner comment:** It can't be a starting bonus, maybe an item


#### Before revision T246

> - Status: Proposed
> - Review: Approved
> - Rating: 2
> - Batch: 10
> - Cost: Starting bonus
> - Trade-off: Better shops at a higher price per visit.
> - Effect: Every shop stocks one extra Rare module. Re-rolls cost twice as much.
>
> > **Owner comment:** remove drawback
