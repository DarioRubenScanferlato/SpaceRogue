# Run start

A run starts with three steps, in this order:

1. Pick a ship.
2. Take a bonus at the space port.
3. Shop at the space port.

All three steps are built. Every number here is a first guess for playtesting, and the modules and items on sale are provisional.

## Pick a ship

The player picks one of three offers. T142 generates a compact, medium and spacious deck in shuffled order. The run seed determines each silhouette, paint, name, layout and hull health. Hover to reveal the deck. The outer wings can be thin because the deck and ordinary expansions must fit inside the central body. Reinforced weapon bays are the exception (T168). One starting weapon applies [Overheat](combat.md#overheat). Bars compare the resulting stats. The [old hulls](../content/ships.md) remain available for benchmark comparisons. Each ship comes with one reactor, one weapon and one cargo bay, drawn at random from the [starting modules](../content/starting-modules.md) with the run's seed. Ships have no fixed loadouts, and two offers can get the same module.

The ships trade hull health against ship space. The toughest ship has the fewest grid cells, and the weakest has the most. More cells leave more room for the modules found later. The game places the starting modules on the grid by itself. Later, the player can rearrange, rotate, remove and sell modules at a port, as long as what stays fits the ship's grid.

Starting modules are slightly weaker than the modules found later in a run. Every starting reactor makes around 3 energy a second. Every starting weapon does roughly 1 damage a second on average, with a cooldown from 3 to 8 seconds. Starting weapons use energy from the reactor, not ammo.

Compare hull strength, firepower and efficiency with a few bars. Once a ship is selected, mark better and worse stats on the other ships with up and down triangles (T76).

## Beta reserved cells (T147)

T168 uses the generator’s nine hull profiles, with distinct blunt freighters, separated booms and tapered fighters. Some broad fighters divide their original space budget between the main deck and two isolated wing bays. Each wing holds two or three weapon-only cells. Expansion stays on the main deck and preserves a gap. When a purchase fits either bay, use the reserved space first.

![Different hull profiles](pictures/t168-profiles.png)
![Wing guns installed in port](pictures/t168-bays.png)

After fitting the starter, some other decks reserve one or two empty edge cells. T near the stern takes thrusters and W near the bow takes weapons. Other cells remain flexible. Hover before choosing to see the locations. The rule applies to every cell of a rotated shape. Automatic installation prefers a compatible reserved slot, leaving more room for other modules. Packed cargo has no restrictions. Expanding the deck preserves each marker’s location on the hull.

![Beta choice with thruster and weapon reservations](pictures/t147-preview.png)

## Starting resources

These are the owner's targets. The exact values live in `src/content/` and the generated catalogues.

| Resource | Target |
| --- | --- |
| Fuel | Slightly below the original 40 (D32) |
| Credits | 40 |
| Hull health | 15 to 30, set by the ship |
| Cargo space | At least the starting fuel, set by the cargo bay |

Fuel and ammo each take one cargo unit. D32 calls for cheaper travel, slightly more efficient reactors and slightly less starting fuel. Even the smallest starting bay should leave room for ammo and purchases at the first shop. Cargo capacity and grid cells are separate.

## Beta resupply (T148)

At ports and shops, open Goods to buy fuel, ammo and drone units alongside trade goods and battle supplies. Outfit keeps the reroll and a shortcut to Goods. Show the total cost, cargo per unit and shared space remaining. Account for dedicated bays when explaining why a purchase fits. In alpha the supply controls remain in the footer.

![Before the beta shop change](pictures/t148-before.png)
![Goods with resupply](pictures/t148-goods.png)

## Space port bonus

After the pick, the ship docks at a space port. The port offers three bonuses, and the player takes one for free. The owner's list of bonus kinds:

| Bonus | In the game |
| --- | --- |
| A new module | Yes |
| An item: a permanent buff | Yes |
| A module upgrade | Yes |
| Extra credits (25) | Yes |
| A stat buff, such as more maximum hull (4) | Maximum hull |
| Grid extension: 2 more cells, placed where you want | Yes |
| Trade goods: 10 ore | Yes |
| Extra fuel: 10 fuel, up to the room in cargo | Yes |
| A module blueprint: turns Scrap into a built module in your inventory, at a shop or port. A bigger module takes more Scrap | Yes |
| Bounty contract: 50 credits for defeating a named enemy, drawn at random from all but the bosses, paid on the fight's reward screen | Yes |

## Space port and shops

The space port and the shops on the map offer the same things. A shop on the map has no free bonus.

| Goods | On offer | Price |
| --- | --- | --- |
| Modules | 3 | Set for each module |
| Items | 3 | Set for each item |
| Fuel | Any amount that fits in cargo | 1 credit a unit |
| Ammo | Any amount that fits in cargo | 1 credit a unit |
| Module upgrade | Any module you own, twice each | 50 credits |
| Re-roll | All three modules and all three items | 5 credits |
| Trade goods | Ore, scrap and a data core | Set by how much of the good the shop has (see below) |

**Trade goods (D21).** Each shop has plenty of a good, a normal supply or is short of it, drawn for each good with the run's seed. A shop always pays less than it charges, so buying and selling in one place loses money. A shop short of a good pays more than a plentiful one charges: the profit is in carrying goods between them. Player trades change prices (D33). Move one tier per five net units bought or sold, within the tier range. Price bulk trades unit by unit so splitting an order costs the same. Reversing the unit that changed the tier uses the previous tier’s spread. This prevents making a profit by trading back and forth at the threshold (T118). Keep the single Data core at its initial tier unless sold back. Show relative cost with $, $$ or $$$ (T98).

T73 proposes showing the picture and price with details on hover, including fuel, ammo and re-roll. Use two circular arrows for re-roll. Make leaving easy to spot, especially when no more purchases are possible.

Each module and item on offer has a 10% chance of a 25% discount, rounded down. Fuel, ammo and upgrades are never discounted. The discount rolls use the run's seed.

A module upgrade improves one or more of the module's stats. Each upgrade of a shield adds half of the points it started with, rounded up, and each upgrade of thrusters half of that thruster’s own starting bonus. A 10% bonus becomes 15% after one upgrade (T103). Evasion from all sources stays capped at 60%. The first upgrade is meant to be out of reach: it costs more than the 40 starting credits. Selling something, or a bonus added later, can make it affordable.

## Buying a module

At the space port and map shops, check every legal position and rotation before displaying a space warning. Apply the first matching rule (T110).

| Space available | What the player sees and what Buy does |
| --- | --- |
| The module fits now | Install it automatically in a free position, even with full cargo. Leave other modules in place. Use a consistent placement for the same ship and purchase. |
| No current fit, but cargo can hold it | Show “Buy into cargo” and the space required. Store it disassembled at 3 cargo units per grid cell. The player can install it later or sell it. |
| Cargo cannot hold it, but rearranging the installed modules would make room | Show “This module doesn't fit the current arrangement.” Let the player rearrange and retry. |
| Neither cargo nor any legal arrangement can hold it | Show “No space on the grid or in cargo.” |

Count the actual shapes and legal rotations. Free cell count alone cannot prove a fit. Never move existing modules automatically.

## Changing the ship

While docked, the player can move, rotate, remove and sell modules.

- A module or item sells for half its list price, rounded down. A starting module lists at 10.
- A change can leave too little cargo space or hull. It has to be put right before leaving the port, shop or rest stop. Cargo can be thrown away for that.
- A sale can't leave the ship with no hull.
- A ship can have several reactors ([combat](combat.md)). The only reactor can't be sold: own another first, installed or removed.
- A removed module is taken apart into the cargo, at 3 cargo a grid cell (D17). It is still that module: it can be installed again at any stop or sold at a shop (D30). With no room for it, something has to be sold, abandoned or thrown away before leaving. A module bought and not yet installed counts the same way.

## Rest stops

The player can repair 30% of maximum hull, or explore, but not both. Exploring is random: usually money, sometimes fuel, ammo or scrap. Modules can be moved and turned, as in a shop. The amounts are in `src/content/rest.ts`.

## Later ports in beta

D25 and T80 call for three acts of twelve steps each. After the first and second bosses, carry the ship, cargo and credits into a new port. The player keeps the same hull and can upgrade it, claim a random boss reward stronger than the initial port bonuses and shop before travelling. Each new act has its own enemy and event pools, a harder boss and better rewards. The third boss ends the run. Nothing transfers into the next run.

The playable beta (T80) draws three distinct rewards from credits, maximum hull, extra grid cells and module upgrades. Each is worth twice its starting counterpart. Progression preserves damage and remaining supplies, so plan for the next port. Until T81, later maps rotate subsets of the existing events and use tougher versions of the current opponents and Dreadnought with higher ordinary credit payouts.

The owner ruled out ship changes in T80 (D42). T81 covers the later encounters.

## Full-run playtest changes (P04)

Keep rest stops off step one. Separate shop and rest visits with other encounters. Avoid forcing more than three consecutive events or battles without a branch. Show cargo contents on hover.

Use five module rarities, common through uncommon, rare, legendary and unique. Broaden item variety and offer more chances to expand the grid after departure. Explore passenger deliveries, exotic merchants and equipment or upgrade rewards.

The next boss reward design replaces doubled bonuses with a choice of three special modules. Placing one on the ship edge adds the cells it occupies. Plan exactly three reachable hyperjump stations per act (T135, T157) with distinct access challenges, including alternatives to boss fights. The [station proposal](hyperjump.md) awaits D46. Keep the single exit until approval.

## Navigating beta routes (T152)

The ship starts at the bottom. Drag the chart or scroll to inspect later jumps. Return to ship recenters the current node with the next layer visible, as does leaving an encounter. Fuel is spent only on a click and release on the same available node. The game always opens in beta.

Each act has a seeded sky that moves more slowly than the route. Returning from a stop keeps the same stars, galaxies, planets and asteroid belt. A green frame marks the current location. Blue frames and bright routes show affordable destinations. Icons distinguish the start, battle, elite, event, shop, rest stop and boss. Event identities stay hidden unless scanned.

[Opening route](pictures/t158-route.png) · [Approach to the boss](pictures/t158-boss.png)

![Opening route](pictures/t152-start.png)
![Panned to the final layer](pictures/t152-top.png)

## Starter strategies and ship edits

- **D47:** Keep starts balanced and varied. A synergetic item and module pair happens sometimes, not always. A ship without one gets compensating stats or a bonus.
- **D48:** Rearrange only at rest stops and ports. Cargo and items can be dumped at any time.

## Boss module placement (T133)

The first attachment adds permanent cells to that ship for the run. Moving, packing or selling the reward leaves the cells fixed and available to other modules. See [edge rewards](edge-rewards.md).
