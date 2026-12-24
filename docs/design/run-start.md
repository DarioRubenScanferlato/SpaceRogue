# Run start

A run starts with three steps, in this order:

1. Pick a ship.
2. Take a bonus at the space port.
3. Shop at the space port.

All three steps are built. Every number here is a first guess for playtesting, and the modules and items on sale are provisional.

## Pick a ship

The player picks one of three offers. Each offer is one of the [starting ships](../content/ships.md), with its stats shown as bars. Each ship comes with one reactor, one weapon and one cargo bay, drawn at random from the [starting modules](../content/starting-modules.md) with the run's seed. Ships have no fixed loadouts, and two offers can get the same module.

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

After the pick, the ship docks at a space port. The port offers three bonuses, and the player takes one for free. The owner's list of bonus kinds:

- A new module.
- An item: a permanent buff.
- A module upgrade.
- Extra credits.
- A stat buff, such as more maximum hull.

Proposed additions, none of them built:

- **Grid extension.** Adds cells to the ship grid.
- **Trade goods.** Cargo that a later shop buys for credits. Until then it takes cargo space that fuel could use.
- **Fuel reserve.** Extra fuel, if the cargo bay has room for it.
- **Overclock.** The reactor makes 1 more energy a second but burns fuel twice as fast.
- **Bounty contract.** Credits after the first battle won, instead of now.

AGENTS.md says every new item or event must force a trade-off between at least two resources. Plain extra credits or plain extra hull doesn't, except that taking it means giving up the other two offers. The proposal is that the strongest bonuses, such as Overclock, also come with a cost.

## Space port shop

The shop offers:

| Goods | On offer | Price |
| --- | --- | --- |
| Modules | 3 | Set for each module |
| Items | 3 | Set for each item |
| Fuel | Any amount that fits in cargo | 1 credit a unit |
| Ammo | Any amount that fits in cargo | 1 credit a unit |
| Module upgrade | Any module you own, once each | 50 credits |
| Re-roll | New modules and items | 5 credits |

Each module and item on offer has a 10% chance of a 25% discount. Fuel, ammo and upgrades are never discounted. The discount rolls use the run's seed.

A module upgrade improves one or more of the module's stats. The first upgrade is meant to be out of reach: it costs more than the 40 starting credits. Selling something, or a bonus added later, can make it affordable.

The port sells the module and item proposals that work without shields, burn or drones. The numbers the game uses are in `src/content/port.ts`, and the ideas are in the proposals for [modules](../content/modules.md) and [items](../content/items.md). Starting weapons don't use ammo, so ammo is worth buying only once the ship has a weapon that does.

While docked, the player can also move, rotate, remove and sell modules.

## Open questions

The game needs an answer to run, so it uses the one after each question. None of these answers is settled.

One point is settled but not built: a ship can have several reactors ([combat](combat.md)). The port still allows only one installed, and won't sell it until another takes its place.

| Question | What the game does now |
| --- | --- |
| Which stats does an upgrade improve, and can a module be upgraded twice? | Reactor: +1 energy a second and +2 cap. Weapon: +1 damage. Cargo bay: +15 capacity. Thrusters and utilities: a stronger effect. Once per module. |
| What does a module or item sell for? | Half its list price, rounded down. A starting module lists at 16. |
| What happens to a removed module? | It must be installed or sold before the ship leaves the port. |
| Does a re-roll replace everything? | It replaces all three modules and all three items. |
| How is a discounted price rounded? | Down. |
| Can a change leave cargo or hull without room? | No. It is rejected, so a full cargo bay can be moved but not removed. |
| How big are the bonuses? | 25 credits, or 4 maximum hull. |
| Are the shop nodes on the map ports too? | Shop nodes do nothing yet. |
