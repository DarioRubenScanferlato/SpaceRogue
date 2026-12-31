# Battles

## Sub-features

The fight starts paused with weapons already powered. Each weapon and shield has an off switch and power cells, clicked or turned with the wheel (shields are the rows after the weapons, and thrusters with upkeep the rows after the shields; a missed shot shows "miss"). Each reactor shows its balance, and hovering it lists what it makes and what draws on it. Shields start full and take hits before the hull. Start or pause (also space), speed 1x or 2x. A win pays credits and fuel, a loss offers a new run.

## How to get to it (user POV)

Travel to a Battle node.

## Driving it with drive.mjs

`travel` to a node whose kind is `battle`. While paused, `do({ type: "allocate", uid, energyPerSecond }, at.power(row, rate, extra))`, where `row` is the weapon's place in `run().stage.battle.weapons` and `rate` is the energy a second to set. Then `fight({ speed: 2 })`, and `winnings()` after a win.

To lose, switch every weapon off and fight: the Scrap skiff takes about 80 s.

## Gotchas

- `fight` waits as long as the battle lasts.
- Changing power while a fight runs changes the screen but not the mirror, so the result differs.

Press space to start and pause with `game.space()`.
