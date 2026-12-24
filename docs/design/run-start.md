# Run start

A run starts with three steps, in this order:

1. Pick a ship.
2. Take a bonus at the space port.
3. Shop at the space port.

Only the ship pick is built. After the pick, the game goes straight to the map. Every number here is a first guess for playtesting.

## Pick a ship

The player picks one of three offers. Each offer is one of the [starting ships](../content/ships.md). Each ship comes with one reactor, one weapon and one cargo bay, drawn at random from the [starting modules](../content/starting-modules.md) with the run's seed. Ships have no fixed loadouts, and two offers can get the same module.

The ships trade hull health against ship space. The toughest ship has the fewest grid cells, and the weakest has the most. More cells leave more room for the modules found later. The game places the starting modules on the grid by itself. Later, the player can rearrange, rotate, remove and sell modules at a port, as long as what stays fits the ship's grid.

Starting modules are slightly weaker than the modules found later in a run. Every starting reactor makes 3 energy a second. Every starting weapon does 1 damage a second on average, with a cooldown from 3 to 8 seconds. Starting weapons use energy from the reactor, not ammo.

## Starting resources

These are the owner's targets. The exact values live in `src/content/` and the generated catalogues.

| Resource | Target |
| --- | --- |
| Fuel | 40 |
| Credits | 40 |
| Hull health | 15 to 30, set by the ship |
| Cargo space | At least the starting fuel, set by the cargo bay |

Each unit of fuel or ammo takes one unit of cargo space. Cargo space is not grid cells: a cargo bay covers a few cells of the grid and holds many units. A bay with more cells holds more. The smallest starting cargo bay has little room beyond the starting fuel, so it limits how much fuel the player can buy.

Travel was made dearer to match 40 starting fuel (see `src/content/run.ts`). Even so, no route to the boss runs out of fuel yet. The reactor will burn fuel in combat, and combat isn't built.

## Space port bonus

Not built. After the pick, the ship docks at a space port. The port offers three bonuses, and the player takes one for free. The owner's list of bonus kinds:

- A new module.
- An item: a permanent buff.
- A module upgrade.
- Extra credits.
- A stat buff, such as more maximum hull.

Proposed additions:

- **Grid extension.** Adds cells to the ship grid.
- **Trade goods.** Cargo that a later shop buys for credits. Until then it takes cargo space that fuel could use.
- **Fuel reserve.** Extra fuel, if the cargo bay has room for it.
- **Overclock.** The reactor makes 1 more energy a second but burns fuel twice as fast.
- **Bounty contract.** Credits after the first battle won, instead of now.

AGENTS.md says every new item or event must force a trade-off between at least two resources. Plain extra credits or plain extra hull doesn't, except that taking it means giving up the other two offers. The proposal is that the strongest bonuses, such as Overclock, also come with a cost.

## Space port shop

Not built. The shop offers:

| Goods | On offer | Price |
| --- | --- | --- |
| Modules | 3 | Set for each module |
| Items | 3 | Set for each item |
| Fuel | Any amount that fits in cargo | 1 credit a unit |
| Ammo | Any amount that fits in cargo | 1 credit a unit |
| Module upgrade | Not settled | 50 credits |
| Re-roll | Not settled | 5 credits |

Each module and item on offer has a 10% chance of a 25% discount. Fuel, ammo and upgrades are never discounted. The discount rolls use the run's seed.

A module upgrade improves one or more of the module's stats. The first upgrade is meant to be out of reach: it costs more than the 40 starting credits. Selling something, or a bonus added later, can make it affordable.

Module and item prices are in the proposals for [modules](../content/modules.md) and [items](../content/items.md). Starting weapons don't use ammo, so ammo is worth buying only once the ship has a weapon that does.

While docked, the player can also move, rotate, remove and sell modules.

## Open questions

- Which stats does an upgrade improve for each module type, and by how much? Can a module be upgraded twice?
- What does a module or item sell for?
- What happens to a removed module that isn't sold? Is it stored, and does it take cargo space?
- Does a re-roll replace all three modules and all three items?
- How is a discounted price rounded?
- Are the shop nodes on the map ports too, with the same stock and rearranging?
- Can a ship have more than one reactor?
