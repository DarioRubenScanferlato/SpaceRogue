# Ship parts: station rewards that grow the hull

T181 implements the T133 choice after clearing either of the first two stations. The third ends the run. T258 replaced placing the cells by hand with a component the ship grows itself (D59, choice A).

At the reward port after Act 1 or 2, three [ship parts](#ship-parts-t303) of three different types are offered, drawn from the three modules and the six station upgrades (D61, D64). Choose at most one. This replaces the doubled bonus offer. All three [exits](hyperjump.md) lead to the same reward port, whether the player won a fight or paid for passage. Module effects and values are proposals.

| Module | Shape | What it does | Component |
| --- | --- | --- | --- |
| Outrigger battery | `##` | A weapon: 4 damage every 5 seconds for 8 energy | Gun mounts |
| Keel bunker | `###` | A cargo bay holding 40, and 4 maximum hull | Armoured wings |
| Vane reactor | `##/#.` | A reactor: 2 energy a second, cap 8, 1 fuel every 8 seconds | Drive assembly |

## Station upgrades (T262)

The owner: "you should still have 3 reward option, which are either special modules or the ship upgrade" (D61). The six effects are the owner's (D60) and are listed in the [catalogue](../content/ship-upgrades.md). Their names are first drafts.

An upgrade takes no deck space and brings none. It grows one of the three components, with its equipment, and stays until another part of its type replaces it. One the ship already has is not offered. D61 settled that a crit does double damage, the fuel Overheat lands on the enemy for the player's fuel, selling counts as money gained, the reactor bonus goes to one reactor (the first installed), and reactive plating works without a shield module.

Choices the implementation made where D60 and D61 were silent:

- Reactive plating holds at most 3 points, starts each fight empty, and is spent after shield modules. Piercing shots pass it.
- Every fuel burnt in a fight counts for the Exhaust feed, by reactors, fuel thrusters or a vent. The Overheat goes on the ship the first gun is aimed at, through its shields.
- Money counts when an action leaves the player with more than before, up to full hull. Change below 25 is kept. A full hull banks nothing but the change.

The same upgrades can turn up between stations, from the Moonlighting welder (T285): pay 45 credits, or hold the torch for an even chance at it against 6 hull. The upgrade on offer is named and shown on the ship first, with the part it would replace.

## How they look (T288)

The owner: two rewards "resulted in the same-looking wings or thrusters". Each reward now has its own shape, drawn in `src/scenes/art/rewardShapes.ts` and placed by `shipParts.ts`:

| Reward | Shape |
| --- | --- |
| Trim fins | Two thin blades swept aft |
| Salvage welder | A jointed arm reaching forward, its torch alight |
| Reactive plating | Separate bolted armour bricks in two courses |
| Long barrels | Twin rails running far forward |
| Exhaust feed | Two extra nozzles on elbowed pipes, and a wider stern bell |
| Auxiliary coil | A wound ring around a bright core |
| Outrigger battery | A gun pod held out on struts |
| Keel bunker | A fat saddle tank strapped down |
| Vane reactor | A comb of radiator vanes |

A shape takes the free place nearest its own that is under no deck cell, since a fight paints over those, and clear of the other rewards. So it can move when the deck grows. The cells a module gets and every effect are as before.

## Choosing

Preview shows the ship as it will be, with any new cells in green, and says what the part replaces. Confirm or cancel. Cancelling and skipping change nothing. The same ship and choice always give the same result, so there is nothing to place or rotate at this step.

![The three previews](pictures/t258-reward-previews.png)

## Where the cells go

`src/game/refit.ts` picks the place. It adds exactly the module's footprint, with at least one cell sharing an edge with the deck, inside a margin of the hull picture that leaves room for barrels and nozzles. Weapon bays keep their gap. Gun mounts favour the bow, wings the middle and drives the stern. A second matching choice takes the mirror of the first where it can, and develops both.

The component is drawn on both sides of the axis, whichever side holds the cells.

## What stays and what goes

The cells and the component belong to the ship until a part of the same type replaces them. They are drawn in the hull’s primer: since T302 no reward adds colour. Moving, packing or selling the module leaves them, and the cells take anything that fits. While no module of that kind is installed, the component loses its equipment: barrels, armour plates, or lit nozzles.

![The same ship across three acts, two ways](pictures/t258-three-acts.png)

## Port hull refit

The port's grid extension bonus (2 cells) comes two ways, about half the time each (`refitChance` in `src/content/port.ts`). Either the player places the cells, or it is a hull refit: a pair of blisters, one cell each side, previewed before it is taken. Cells bought by hand stay inside the hull's own outline.

![Hull refit preview](pictures/t258-port-refit.png)

## Ship parts (T303)

The owner decided on 2026-12-31 that station rewards are **ship parts** (D64, E10). A part changes the ship's look and gives a bonus, and some add deck cells on the part itself.

| Type | Parts | With deck cells |
| --- | --- | --- |
| Wings | Trim fins, Salvage welder, Reactive plating, Keel bunker | Keel bunker |
| Thrusters | Exhaust feed, Auxiliary coil, Vane reactor | Vane reactor |
| Weapon racks | Long barrels, Outrigger battery | Outrigger battery |

The type of each is the component it already grew. D64 also names paint and cockpit parts, which come with T306. Paint adds no cells: colour is no longer given for free, and a ship keeps its starting primer until it takes a paint part.

- A ship holds at most one part of each type. A station offers three parts of three different types, never one the ship already has, and the offer can be skipped.
- A part of a type the ship holds says what it replaces. The old part's cells and bonus leave with it. For the three module parts the module is the bonus, so it leaves too, wherever it is.
- Other modules on the old cells move to free cells, largest first, or else into cargo. Nothing else is rearranged.
- A replacement can't be taken if a module fits neither place, if it would take the only reactor or a vowed gun, or if the hull would not survive losing the bonus. The screen says which.
- Between stations, the Moonlighting welder follows the same rules, and also refuses a replacement that would leave the hold over capacity.
- The port's hull refit stays as cells only and is not a ship part.

`src/game/parts.ts` holds the rules.
