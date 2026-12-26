# Ship pick and space port

## Sub-features

Pick one of three ships, take one of three free bonuses, buy and sell modules and items, move, turn, remove and upgrade modules, buy fuel and ammo, re-roll.

## How to get to it (user POV)

The game opens on the ship pick. Picking a ship docks at the space port.

## Driving it with drive.mjs

`pickShip(i)`, `takeBonus(i)`, then `do` (for changes) or `click` (for selection) on `at.buyModule(i)`, `at.stowed(i)` to select a removed module, `at.cell(x, y, (await run()).stage.ship.design.deck)` to place it, and `at.turn`, `at.remove`, `at.upgrade`, `at.sell`, `at.ownedItem(i)` to sell an item. `leave()` closes the port. A refused action shows its reason in red at the bottom.

## Gotchas

- `at.cell(x, y, (await run()).stage.ship.design.deck)` is where the module's first filled cell goes, not the top-left of its bounding box.
- `leave()` throws if a module is still removed, no reactor is installed, cargo doesn't fit or a free upgrade is unused.
- A bonus of kind `module` leaves a module to install before you can leave.
