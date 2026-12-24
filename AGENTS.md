# SpaceRogue

A browser-based roguelike. The player pilots a spaceship across a graph of nodes, fighting enemies, upgrading the ship and managing scarce resources. The project is also practice for working with pstack, so small, well-verified changes matter more than speed.

## Status

Implemented: the initial phase and the map. The player picks one of three ships, takes one of three free bonuses at the space port, shops there (buy and sell modules and items, move, turn, remove and upgrade modules, buy fuel and ammo, re-roll), then travels a seeded map until out of fuel or at the boss. Arriving at a node does nothing yet: battles, events, shop nodes, rest stops and the boss fight don't exist. The port still limits a ship to one installed reactor, which the reactor rule below doesn't. Update this section and "Commands" in the same change that makes them out of date.

**Content is provisional.** Modules, items, events, enemies and their numbers, in `src/content/` and `docs/content/`, are first drafts the owner hasn't approved. The open questions in `docs/design/` are still open. Where the code had to pick an answer to run, that pick is for playtesting, not settled design.

## Scope rules

- Build only what the task asks for. The design below describes the destination, not a backlog to implement in one go.
- Don't add placeholder systems, unused fields or config for features that don't exist yet.
- If a task depends on a design decision this file doesn't settle, ask the owner instead of deciding it in code.

## Game design

### Run structure

A run is a journey through a graph. The player picks a connected node, travels there, resolves it, then picks the next.

| Node | Purpose |
| --- | --- |
| Battle | Fight enemies |
| Random event | A situation with an uncertain outcome |
| Shop | Spend money |
| Rest stop | Recover |

The graph is generated per run, only moves forward, and ends in a boss. Travel costs fuel.

The run ends when hull health reaches zero or the ship runs out of fuel. There is no rescue. Out of fuel means that, once the current node is resolved, the player can't afford travel to any connected node.

Nothing carries over between runs. Don't add permanent unlocks or meta-progression.

### Combat

Combat resolves automatically: the player does not aim, fire or move the ship. The player's control is how energy is allocated across the ship's modules. Allocation can be changed during a battle.

Weapons generally start a battle uncharged, charge over their cooldown and fire at full charge. [docs/design/combat.md](docs/design/combat.md) has the rules for charge, reactors and drones.

### Ship and modules

The ship is a grid, and modules have shapes that must fit in it without overlapping. The player acquires modules throughout the run.

Module types: thrusters, reactor, weapons, shields, cargo bay, utilities, drone ports. "Engine" means the reactor, not the thrusters; use "reactor" in code.

The starting ship determines hull health and the shape of the grid. It comes with a reactor, a cargo bay and a weapon, drawn at random from the starting modules, so no ship has a fixed loadout. A ship can have several reactors, and each module is assigned to only one. At a port the player can move, rotate, remove, sell and upgrade modules, as long as what stays fits the grid. An upgrade improves one or more of a module's stats. [docs/design/run-start.md](docs/design/run-start.md) describes how a run starts: the ship pick, the space port bonus and the space port shop.

### Resources

| Resource | Meaning |
| --- | --- |
| Fuel | Carried as cargo; the reactor burns it to produce energy |
| Energy | Produced by a reactor at a rate; the player allocates it to modules; unused energy accumulates up to a cap |
| Ammo | Carried as cargo; consumed by weapons |
| Drone units | Consumed when a drone port launches a drone; not the same as ammo |
| Cargo space | Provided by cargo bays; shared by fuel, ammo and trade goods |
| Ship space | Grid cells; limits which modules can be installed |
| Hull health | The run is lost at zero |
| Money | Spent in shops |

Cargo space and ship space are separate: modules are installed on the grid, while fuel, ammo and trade goods fill the cargo space that cargo bays provide. One unit of fuel or ammo takes one unit of cargo space. A cargo bay's capacity is not its number of grid cells, but a bay with more cells holds more. Fuel and energy are also separate: only a reactor turns fuel into energy.

Every battle starts with the same amount of energy, set by each reactor. Energy left over from the previous battle does not carry over. A reactor burns fuel only during combat and stops while its stored energy is at the cap.

The resources should compete with each other. A new item or event should force a trade-off between at least two of them.

## Architecture

- Phaser 4 for rendering, input, scenes and audio. Check the Phaser 4 docs before using an API, because many examples online are for Phaser 3.
- TypeScript in strict mode, Vite, Vitest, npm. No backend. Add a UI framework only with the owner's agreement.
- `src/game/`: rules and state. Pure TypeScript with no Phaser imports, DOM, timers, storage, `Math.random` or `Date.now`.
- `src/content/`: enemies, events, items and upgrades as typed data.
- `src/scenes/`: Phaser scenes that render state and send player actions. They contain no game rules, and Phaser physics never decides a combat result.

Rules that keep the game testable:

- State changes go through functions that take the current state and an action and return the new state.
- Randomness comes from a seeded generator held in the run state. The same seed and actions must give the same run.
- Automatic combat advances in fixed steps, independent of frame rate. Scenes animate the result.
- Run state is plain serializable data, so it can be saved and used in tests.
- Reject an action the player can't afford. Never clamp a negative resource back to zero.

## Docs

- `docs/design/`: how parts of the game work and why, with open questions. Read the file for the part you are changing.
- `docs/content/`: catalogues of ships, modules, items, events and enemies. [docs/content/README.md](docs/content/README.md) explains which files are generated and the format for proposals.
- Exact values for content in the game live only in `src/content/`. Hand-written docs can state the owner's targets and ranges, and link to the generated catalogues for exact values.

## Commands

Needs Node 22.12 or later.

- Install: `npm install`
- Dev server: `npm run dev`
- Tests: `npm test`
- Type check: `npm run typecheck`. It checks `src/game/` and `src/content/` a second time without DOM types, so browser APIs fail there.
- Build: `npm run build`. It runs the type check first and writes to `dist/`.
- Serve the build: `npm run preview`
- Regenerate the content catalogues: `npm run docs`. Run it after changing `src/content/`, or `npm test` fails.

## Verifying changes

- Test rules in `src/game/` with fixed seeds. Cover the boundaries: exactly enough of a resource, one too few, and full cargo or ship space.
- For a bug, write the failing test first.
- For anything the player sees, run the game in a browser and play through the change. Passing tests alone are not enough.
- Report what you ran and what happened. Say so if something was not checked.

## Working with pstack

- pstack is installed in the developer's agent, not in this repository. If it is available, start non-trivial work with its `poteto-mode` skill; otherwise follow the rules in this file.
- Once the game runs in a browser, use pstack's `create-verification-skill` to add a project skill for launching and checking it.
