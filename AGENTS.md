# SpaceRogue

A browser-based roguelike. The player pilots a spaceship across a graph of nodes, fighting enemies, upgrading the ship and managing scarce resources. The project is also practice for working with pstack, so small, well-verified changes matter more than speed.

## Status

Nothing is implemented yet: there is no code, package manifest or test setup. Update this section and "Commands" in the same change that makes them out of date.

Items marked **(proposed)** are defaults that the owner has not confirmed. Follow them, but don't treat them as settled. Remove the mark once the owner confirms.

## Scope rules

- Build only what the task asks for. The design below describes the destination, not a backlog to implement in one go.
- Don't add placeholder systems, unused fields or config for features that don't exist yet.
- If a task depends on something in "Open questions", ask the owner instead of deciding it in code.

## Game design

### Run structure

A run is a journey through a graph. The player picks a connected node, travels there, resolves it, then picks the next.

| Node | Purpose |
| --- | --- |
| Battle | Fight enemies |
| Random event | A situation with an uncertain outcome |
| Shop | Spend money |
| Rest stop | Recover |

**(proposed)** The graph is generated per run, only moves forward, and ends in a boss. Travel costs fuel. Death ends the run.

### Resources

| Resource | Meaning |
| --- | --- |
| Fuel | Stored on the ship; the engine converts it into energy |
| Energy | Produced by the engine from fuel; powers ship systems **(proposed)** |
| Ammo | Consumed by weapons |
| Cargo space | Limits what the ship can carry |
| Ship space | Limits what can be installed; the player allocates it between systems |
| Hull health | The run is lost at zero **(proposed)** |
| Money | Spent in shops |

Cargo space and ship space are separate: cargo is what you carry, ship space is what you install. Fuel and energy are also separate; never merge them or let anything but a conversion step turn one into the other.

The resources should compete with each other. A new item or event should force a trade-off between at least two of them.

## Architecture (proposed)

- TypeScript in strict mode, Vite, Vitest, npm. No backend.
- Plain DOM and SVG for the interface. Add a game engine or UI framework only with the owner's agreement.
- `src/game/`: rules and state. Pure TypeScript with no DOM, timers, storage, `Math.random` or `Date.now`.
- `src/content/`: enemies, events, items and upgrades as typed data.
- `src/ui/`: renders state and sends player actions. It contains no game rules.

Rules that keep the game testable:

- State changes go through functions that take the current state and an action and return the new state.
- Randomness comes from a seeded generator held in the run state. The same seed and actions must give the same run.
- Run state is plain serializable data, so it can be saved and used in tests.
- Reject an action the player can't afford. Never clamp a negative resource back to zero.

## Commands

None yet. When the project is scaffolded, list the exact install, dev, test, type check and build commands here.

## Verifying changes

- Test rules in `src/game/` with fixed seeds. Cover the boundaries: exactly enough of a resource, one too few, and full cargo or ship space.
- For a bug, write the failing test first.
- For anything the player sees, run the game in a browser and play through the change. Passing tests alone are not enough.
- Report what you ran and what happened. Say so if something was not checked.

## Working with pstack

- pstack is installed in the developer's agent, not in this repository. If it is available, start non-trivial work with its `poteto-mode` skill; otherwise follow the rules in this file.
- Once the game runs in a browser, use pstack's `create-verification-skill` to add a project skill for launching and checking it.

## Open questions

Remove a question once it is answered, and move the answer into the design above.

- Combat: turn-based, real time with pause, or automatic?
- Ship space: a grid with shaped modules, typed slots, or a single capacity number?
- Energy: when does fuel become energy, and does unused energy carry over between turns or nodes?
- Running out of fuel: is the run over, or is there a costly way out?
- Cargo: what goes in it? Do fuel and ammo take up cargo space?
- Progress between runs: none, or permanent unlocks?
