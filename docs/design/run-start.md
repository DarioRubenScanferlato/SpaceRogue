# Run start

[Three-act survival and starting mod comparisons](recovery-study.md)

The home screen (T184) shows New Game, Tutorial and Options in that order. Options is disabled. The ship flying on the home screen is an illustration. The game draws the three starting offers when the player chooses New Game. Local boss and reward playtest links skip the menu.

Tutorial (T185) uses the regular beta rules with seed 1629 (moved by T270). The suggested route is Quoin of Charter, Reinforced hull, Vector jets, then the red battle. Hover a prompt to read more, click to pin it and click elsewhere to close it. Players can choose differently. The guide waits for a battle if they take the event. Changing a module’s power ends guidance and the run continues. New Game and restarts have no guidance.

A run starts with three steps, in this order:

1. Pick a ship.
2. Take a bonus at the space port.
3. Shop at the space port.

All three steps are built. Every number here is a first guess for playtesting, and the modules and ship mods on sale are provisional.

## Pick a ship

The player picks one of three offers. T142 generates a compact, medium and spacious deck in shuffled order. The run seed determines each silhouette, paint, name, layout and hull health. Hover to reveal the deck. Starters wear grey, white, beige or dark grey primer (T265) and a single engine, and earn wings and hardware from [ship parts](edge-rewards.md#ship-parts-t303). Colour comes only from a paint part (T302). The deck is centred on the axis and narrows where the hull does. Every cell, and every cell that can be bought, lies on the plating between the engine and the cockpit. Reinforced weapon bays are the exception (T168). A deck can land one cell either side of its drawn size, within its band. One starting weapon applies [Overheat](combat.md#overheat). Bars compare the resulting stats. See [how the offers are generated](../content/ships.md) (T191). Each ship comes with one reactor, one weapon and one cargo bay, drawn at random from the [starting modules](../content/starting-modules.md) with the run's seed. Ships have no fixed loadouts, and two offers can get the same module.

The ships trade hull health against ship space. The toughest ship has the fewest grid cells, and the weakest has the most. More cells leave more room for the modules found later. The game places the starting modules on the grid by itself. Later, the player can rearrange, rotate, remove and sell modules at a port, as long as what stays fits the ship's grid.

Starting modules are slightly weaker than the modules found later in a run. Every starting reactor makes around 3 energy a second. Every starting weapon does roughly 1 damage a second on average, with a cooldown from 3 to 8 seconds. Starting weapons use energy from the reactor, not ammo.

Compare hull strength, firepower and efficiency with a few bars. Once a ship is selected, mark better and worse stats on the other ships with up and down triangles (T76).

T263 puts the starting mod icon beside the ship name. Hover it for the name and effect. Click to pin the details. On the preview, hover W or T for the restriction or click a module to pin its stats. Inspecting the deck never chooses a ship. Pick the ship from the rest of the card.

![Starter cards with mod icons](pictures/t263-idle3.png)

![Starters before and after T258](pictures/t258-starters-before-after.png)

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
| Cargo space | Room for starting fuel and the starting ship mod |

Fuel and ammo each take one cargo unit. D32 calls for cheaper travel, slightly more efficient reactors and slightly less starting fuel. Even the smallest starting bay should leave room for ammo and purchases at the first shop. Cargo capacity and grid cells are separate.

## Ship mod cargo (T204)

Each owned ship mod uses one shared cargo unit, including the starting mod. Count the resulting capacity and ammo size before accepting a mod. Cargo netting can make its own room. Weak-point charts need room for the mod as well as the capacity they remove. Dedicated fuel or ammo storage cannot hold a mod. Hover Cargo to see the count and open Ship to free space. A sale or discard frees the mod’s unit and removes its effects together. Reject it if losing capacity would overload the hold. D01 still allows temporary overload while rearranging modules at a stop.

The beta opening check in `npm run sim -- --runs` samples all three offers on seeds 1–1,000 before bonuses. All 3,000 had room for the fuel and starting mod plus at least four more fuel or four ammo. Of these, 1,987 could carry the campaign pilot’s full 12 ammo without unloading fuel. This measures space, not affordability.

## Beta resupply (T148)

At ports and shops, open Goods to buy fuel, ammo and drone units alongside trade goods. Outfit has a 50% chance per stock roll to offer one random approved consumable beside the three ship mods (T177, provisional). Repeat purchases cost the same until reroll. Goods shows only carried supplies for disposal. Outfit keeps the reroll. Both tabs offer hull repairs in the footer (T232). Buy one point or the most affordable up to full hull. The price and exact gain are shown before purchase. Repairs use the same credits as upgrades and count as shopping for the clean departure rebate. Show the total cost, cargo per unit and shared space remaining. Account for dedicated bays when explaining why a purchase fits. In alpha the supply controls remain in the footer.

![Before the beta shop change](pictures/t148-before.png)
![Goods with resupply](pictures/t148-goods.png)

## Space port bonus

After the pick, the ship docks at a space port. The port offers three bonuses, and the player takes one for free. The owner's list of bonus kinds:

| Bonus | In the game |
| --- | --- |
| A new module | Yes |
| A ship mod: a permanent buff | Yes |
| A module upgrade | Yes |
| Extra credits (25) | Yes |
| A stat buff, such as more maximum hull (4) | Maximum hull |
| Grid extension: 2 more cells, placed where you want or grown as a [hull refit](edge-rewards.md#port-hull-refit) (T258) | Yes |
| Trade goods: 10 ore | Yes |
| Extra fuel: 10 fuel, up to the room in cargo | Yes |
| A module blueprint: turns Scrap into a built module in your inventory, at a shop or port. A bigger module takes more Scrap | Yes |
| Bounty contract: 50 credits for defeating a named enemy, drawn at random from all but the bosses, paid on the fight's reward screen | Yes |

## Space port and shops

The space port and the shops on the map offer the same things. A shop on the map has no free bonus.

| Goods | On offer | Price |
| --- | --- | --- |
| Modules | 3 | Set for each module |
| Ship mods | 3 | Set for each ship mod |
| Fuel | Any amount that fits in cargo | 1 credit a unit |
| Ammo | Any amount that fits in cargo | 1 credit a unit |
| Module upgrade | Any module you own, twice each | 50 credits |
| Re-roll | All three modules and all three ship mods | 5 credits |
| Trade goods | Ore, scrap and a data core | Set by how much of the good the shop has (see below) |

**Trade goods (D21).** Each shop has plenty of a good, a normal supply or is short of it, drawn for each good with the run's seed. A shop always pays less than it charges, so buying and selling in one place loses money. A shop short of a good pays more than a plentiful one charges: the profit is in carrying goods between them. Player trades change prices (D33). Move one tier per five net units bought or sold, within the tier range. Price bulk trades unit by unit so splitting an order costs the same. Reversing the unit that changed the tier uses the previous tier’s spread. This prevents making a profit by trading back and forth at the threshold (T118). Keep the single Data core at its initial tier unless sold back. Show relative cost with $, $$ or $$$ (T98).

T73 proposes showing the picture and price with details on hover, including fuel, ammo and re-roll. Use two circular arrows for re-roll. Make leaving easy to spot, especially when no more purchases are possible.

Each module and ship mod on offer has a 10% chance of a 25% discount, rounded down. Fuel, ammo and upgrades are never discounted. The discount rolls use the run's seed.

Each upgrade develops the module’s role (T197, replacing T103). A flat damage point per hit favours fast guns and multishot. Compare sustained output, draw and volleys to kill. The [catalogue](../content/upgrades.md) shows the names, stats and effects at both levels. The [study](upgrade-study.md) compares their measured value.

Select a fitted or packed module to see the next form. The footprint, identity and resale value stay fixed. A first upgrade adds one trim rail and a second adds two bright rails. Resolve the permanent form before neighbouring boosters and ship mods. Evasion caps at 60%. Drone ports, Sensor mast and adjacent boosters have no paid forms. Recovered guns and shields shorten their generated cycles while preserving their effects.

Blue arrows and segments show increases, violet ones show decreases. Hover over Upgrade to compare current and next values, including cooldown reductions (T197). Use free grants before paid upgrades. Both ranks have the same price, above the starting budget. No shop sale discount applies. The shared upgrade rule also accepts a module selected by an event after the event checks its cost. T210 owns the Derelict tender interaction.

## Buying a module

At the space port and map shops, check every legal position and rotation before displaying a space warning. Apply the first matching rule (T110).

| Space available | What the player sees and what Buy does |
| --- | --- |
| The module fits now | Install it automatically in a free position, even with full cargo. Leave other modules in place. Use a consistent placement for the same ship and purchase. |
| No current fit, but cargo can hold it | Show “Buy into cargo” and the space required. Store it disassembled at 3 cargo units per grid cell. The player can install it later or sell it. |
| Cargo cannot hold it, but rearranging the installed modules would make room | Show “This module doesn't fit the current arrangement.” Let the player rearrange and retry. |
| Neither cargo nor any legal arrangement can hold it | Show “No space on the grid or in cargo.” |

Count the actual shapes and legal rotations. Free cell count alone cannot prove a fit. Never move existing modules automatically.

### A second copy upgrades (T221)

Taking a module the ship already has, installed or packed, upgrades that one by a level and adds nothing. It costs what the offer costs and needs no room. This covers shops, blueprints, port bonuses, fight rewards, salvage and events. The offer says what changes before it is taken, and with several matching copies the player picks. A copy is added as a normal module once no owned one can be upgraded. Station rewards that add edge cells are not affected, and duplicates already aboard stay.

## Changing the ship

While docked, the player can move, rotate, remove and sell modules. With one picked up, clicking another swaps them (T279): each takes a spot over the other's old cells, turning or using free cells beside it if the shapes differ, and nothing changes if either can't fit.

- Modules and ship mods sell for half their list price, rounded down. In shops, sell owned ship mods from Outfit or the ship panel (T183). Rest sites and fight rewards use the ship panel for discards. A starting module lists at 10.
- A change can leave too little cargo space or hull. It has to be put right before leaving the port, shop or rest stop. Cargo can be thrown away for that.
- A sale can't leave the ship with no hull.
- A ship can have several reactors ([combat](combat.md)). The only reactor can't be sold: own another first, installed or removed.
- A removed module is taken apart into the cargo, at 3 cargo a grid cell (D17). It is still that module: it can be installed again at any stop or sold at a shop (D30). With no room for it, something has to be sold, abandoned or thrown away before leaving. A module bought and not yet installed counts the same way.

## Rest stops

The player can repair 30% of maximum hull, or explore, but not both. Exploring is random: usually money, sometimes fuel, ammo or scrap. Modules can be moved and turned, as in a shop. The amounts are in `src/content/rest.ts`.

## Later ports in beta

The beta has three acts of sixteen jumps each (T229), including the exit station. The starting port is jump zero. After the first and second bosses, carry the ship, cargo and credits into a new port. The player keeps the same hull and can upgrade it, attach a station module and shop before travelling. Each new act has its own enemy and event pools, a harder boss and better rewards. The third boss ends the run. Nothing transfers into the next run.

The beta offers the [three station modules](edge-rewards.md), each growing a component on the hull, or a skip (T181, T258). Before the Act 2 and 3 rewards, any successful station exit restores half the missing hull for free, rounded up (T231). The port shows the amount. Supplies carry over. Until T81, later maps rotate subsets of the existing events and use tougher versions of the current opponents and Dreadnought with higher ordinary credit payouts.

The owner ruled out ship changes in T80 (D42). T81 covers the later encounters.

## Full-run playtest changes (P04)

Keep rest stops off step one. Each act begins at a port, so put the first shop no earlier than step three. Redistribute earlier shop draws to later openings where spacing permits (T208). Separate shop and rest visits with other encounters. Avoid forcing more than three consecutive events or battles without a branch. Show cargo contents on hover.

Use five module rarities, common through uncommon, rare, legendary and unique. Broaden ship mod variety and offer more chances to expand the grid after departure. Explore passenger deliveries, exotic merchants and equipment or upgrade rewards.

T181 replaces doubled bonuses with a choice of three special modules. Placing one on the ship edge adds the cells it occupies. Plan exactly three reachable hyperjump stations per act (T135, T157) with distinct access challenges, including alternatives to boss fights. The [station proposal](hyperjump.md) awaits D46. Keep the single exit until approval.

## Navigating beta routes (T152)

The ship starts at the bottom. Drag the chart or scroll to inspect later jumps. Return to ship recenters the current node with the next layer visible, as does leaving an encounter. Fuel is spent only on a click and release on the same available node. The game always opens in beta.

Each act has a seeded sky that moves more slowly than the route. Returning from a stop keeps the same stars, galaxies, planets and asteroid belt. A green frame marks the current location. Blue frames and bright routes show affordable destinations. Icons distinguish the start, battle, elite, event, shop, rest stop and boss. Event identities stay hidden unless scanned.

[Opening route](pictures/t158-route.png) · [Approach to the boss](pictures/t158-boss.png)

![Opening route](pictures/t152-start.png)
![Panned to the final layer](pictures/t152-top.png)

## Starter strategies and ship edits

- **D47:** Keep starts balanced and varied. A synergetic ship mod and module pair happens sometimes, not always. A ship without one gets compensating stats or a bonus.
- **D48:** Rearrange only at rest stops and ports. D51 clarifies that cargo and ship mods can be discarded outside fights. Under the latest T183 feedback, keep jettison controls in the ship panel at rest sites and fight rewards. Declining a new reward is distinct from discarding owned inventory. During active or paused combat the ship panel is inspection only. Post-fight reward management remains available.

## Boss module placement (T133)

The part adds cells to that ship. Moving, packing or selling its module leaves the cells in place and available to other modules. Another part of the same type takes them away. See [ship parts](edge-rewards.md).
