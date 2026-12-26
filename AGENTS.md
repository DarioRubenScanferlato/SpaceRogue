# SpaceRogue

A browser-based roguelike. The player pilots a spaceship across a graph of nodes, fighting enemies, upgrading the ship and managing scarce resources. The project is also practice for working with pstack, so small, well-verified changes matter more than speed.

## Status

Implemented: the initial phase and the map. The player picks one of three procedurally generated ships with seeded stats, interior decks, a weapon from five starters and one item (T163), takes one of three free bonuses at the space port, shops there (buy and sell modules, items and trade goods, move, turn, remove and upgrade modules, buy fuel and ammo, re-roll), then travels a seeded map until out of fuel or at the boss. Shop nodes, rest stops, battles and 24 random events work. Beta gives those events alternate dialogue (T150). A battle is against one of nine enemies, two of them elites that leave a module or item behind, and each node's enemy or event is drawn with the seed when the run starts, harder enemies further along. The player allocates power to weapons, shields, thrusters and powered utilities. Stored energy lets demand exceed generation (T99). Shops install purchases in an open space or pack them into cargo. If neither works, the shop checks whether rearranging would help (T110). Thrusters give evasion, for energy, for fuel or for nothing. Overheat, piercing shots, breaker shots, plating and enemy shields work. Each of the player's shields keeps its own points. With several reactors, the player picks which one each module draws from at a stop. Enemy guns share a reactor (T93). Beta map battles use seeded hulls, weapons and reactors across five factions (T171). The Wooden frigate, bosses, station guards and event fights retain their previous rules. Module stats and type-coloured outlines appear on hover and pin on click (T173). Attack countdowns and exposed cores signal when to shift power. Each act forks at jump six into three lanes (T157). Defeat the boss at Blockade, give the dealer two spare guns or fight, or pay the smugglers 40 credits or fight. The game runs beta only. It uses a pannable bottom-up map with a seeded sky and encounter icons (T152, T158) and continues through three twelve-step acts with an act reward and a fresh port between acts (T80). Later acts reuse stronger encounters pending T81. Some beta decks reserve cells for thrusters or weapons (T147). Beta reactors distribute opening weapon power in seeded half-unit rounds (D36). The beta has four one-use battle supplies in Goods alongside fuel, ammo and drone units (T43, T148), the Escape burner, Strike, Guard and Repair drones, the Tar launcher (Slow) and Leech beam (Brownout). Each launch spends one unit permanently (T32). The Act 2 Corsair support frigate launches targetable Strike drones. Aim each gun by clicking the weapon and then the drone or hull (T82). Beta shops also sell the Arc net (Stun), Painter laser (Vulnerable), Damper screen (Weak) and Opportunist targeter (T124). The Surge lattice shield can be overclocked in battle (T47). Clicking the ship in the top bar pins a panel for moving and packing modules at a port or rest stop, and for throwing cargo and items away outside fights. The [battle plan](docs/design/battle-plan.md) has the order of the remaining work. `npm run tracker` opens a page over the tasks, docs and content. Update this section and "Commands" in the same change that makes them out of date.

**Content is provisional.** Each entry in `docs/content/` has a `Review` line once the owner has judged it, and many, items among them, have none yet. Every number in `src/content/` is a first draft. The open questions in `docs/design/` are still open. Where the code had to pick an answer to run, that pick is for playtesting, not settled design.

## Scope rules

- Build only what the task asks for. The design below describes the destination, not a backlog to implement in one go.
- Don't add placeholder systems, unused fields or config for features that don't exist yet.
- If a task depends on a design decision this file doesn't settle, ask the owner instead of deciding it in code.

## Tracking progress

`docs/tracker/` holds the versions, epics and tasks, one markdown file each. The task file is the current spec, and the owner edits it. [docs/tracker/README.md](docs/tracker/README.md) has the format.

**Branches.** The owner edits the docs in this folder, on `main`, through the progress page. Never switch its branch, and never run `git checkout`, `restore`, `reset`, `stash` or `clean` in it. Do work that needs a branch in a separate worktree (`git worktree add`), and still read and update task files in the owner's folder, which `git worktree list` shows first. A cloud agent has only its own checkout: it puts its status and Progress log lines in its pull request and changes no spec.

If an edit of the owner's seems lost, every saved version is in `git log -p refs/tracker/history -- <path>`.

**Versions.** `docs/tracker/versions/` says what each release has to reach. Give a new task its `version`, and leave it out if it belongs to none.

**When you start a task**

1. Find its file in `docs/tracker/tasks/` and read it now, even if you read it earlier. If the work has no task, create one first. A typo or another trivial fix needs none.
2. Check that every task in `depends_on` is `done`. If one isn't, say so and stop. Never build past an open decision.
3. If the task touches content, read the entry's `Review` line and owner comment in `docs/content/`. Don't build a `Rejected` entry.
4. Set `status: in_progress` and add a line to `## Progress log` (create the section at the end of the file): the date and your branch.
5. In [docs/tracker/costs.md](docs/tracker/costs.md), end the open row with the time now (UTC) and add a row for the task with an empty To.

**While you work**, don't change a task's Goal, Requirements or Done when to fit what you built. If the spec is wrong or missing something, ask the owner.

**When you finish a task, or stop working on it**

1. Check every line of Done when, and run `npm test` and `npm run typecheck`.
2. Set the status:
   - `done`: every line of Done when holds and the code is on `main`.
   - `in_review`: the work is finished but the owner still has to play or accept it.
   - `blocked`: you can't go on. Say what you need under `## Needs from you`.
3. Add to the Progress log: what changed, what you ran and its result, and what you didn't check.
4. Add tasks for follow-up work you found, with their `depends_on`. Update "Status" above if it is now wrong.
5. In `docs/tracker/costs.md`, end your row, add a row for `-` if you carry on with other work, and run `npm run cost`. If it finds no logs, leave the figures empty.
6. Run `npm test` again: it checks the tracker files.

**Asking the owner.** Put the full question, relevant choices and a suggested answer directly in My queue. A link can point to a document for review, but the owner must be able to understand and answer the question without opening another task. For a decision, write one `decision` task with `## Question`, `## Suggested answer` and an empty `## Decision`. Add it to the `depends_on` of the affected builds and keep them `todo` while they wait. This allows one answer to release every dependent build. Never create a second unblock prompt that just points to a decision. For an independent blocker, write the full question in `## Needs from you`.

**Art approval.** Keep new content proposals text-only until the owner confirms the entry. Do not generate concept art, sprites, thumbnails or other artwork for unconfirmed content. A quality rating alone is not confirmation.

**Only the owner** answers `decision` tasks, plays `playtest` tasks and sets `Review` and `Rating` on content. Use scores to propose changes. Only an explicit rejection or removal instruction authorizes cutting an entry. When the owner gives you an answer in a conversation or in a doc, write it under `## Decision` and set the task to `done`. A note under `## Owner note` or `## Findings` is the owner's instruction for that task.

## Game design

### Run structure

A run is a journey through a graph. The player picks a connected node, travels there, resolves it, then picks the next.

| Node | Purpose |
| --- | --- |
| Battle | Fight enemies |
| Random event | A situation with an uncertain outcome |
| Shop | Spend money |
| Rest stop | Recover |

The graph is generated per run, only moves forward, and ends at one of three hyperjump stations (D49). Travel costs fuel. The alpha has one act; the beta has three, each with 12 steps, its own enemies and events, and its own boss.

The run ends when hull health reaches zero or the ship runs out of fuel. There is no rescue. Out of fuel means that, once the current node is resolved, the player can't afford travel to any connected node.

Nothing carries over between runs. Don't add permanent unlocks or meta-progression.

### Combat

Combat resolves automatically: the player does not aim, fire or move the ship. The player's control is how energy is allocated across the ship's modules. Allocation can be changed during a battle.

**The alpha allows no other action in a fight.** Extra actions come in the beta: using a consumable, leaving with an escape charge, and targeting.

Enemies have reactors and energy too.

Weapons generally start a battle uncharged, charge over their cooldown and fire at full charge. [docs/design/combat.md](docs/design/combat.md) has the rules for charge, reactors and drones.

### What the game rewards

Choices that synergise, well-managed resources and stats, the right battle strategy and the right route. Small choices compound, and randomness is something the player plans around. [docs/design/principles.md](docs/design/principles.md) has the owner's rules: read it before designing content or a mechanic.

### Ship and modules

The ship is a grid, and modules have shapes that must fit in it without overlapping. The player acquires modules throughout the run.

Module types: thrusters, reactor, weapons, shields, cargo bay, utilities, drone ports. "Engine" means the reactor, not the thrusters; use "reactor" in code.

Generate the starting hull, health and grid from the run seed. Keep every cell and expansion within the main body, clear of decorative wings (T142). It comes with a reactor, a cargo bay and a weapon, drawn at random from the starting modules, so no ship has a fixed loadout. A ship can have several reactors, and each module is assigned to only one. At a port the player can move, rotate, remove, sell and upgrade modules, as long as what stays fits the grid. An upgrade improves one or more of a module's stats. [docs/design/run-start.md](docs/design/run-start.md) describes how a run starts: the ship pick, the space port bonus and the space port shop.

### Resources

| Resource | Meaning |
| --- | --- |
| Fuel | Carried as cargo; the reactor burns it to produce energy |
| Energy | Produced by a reactor at a rate; the player allocates it to modules; unused energy accumulates up to a cap |
| Ammo | Carried as cargo; consumed by weapons |
| Drone units | Consumed when a drone port launches a drone; not the same as ammo |
| Cargo space | Provided by cargo bays; shared by fuel, ammo, drone units, consumables and trade goods |
| Ship space | Grid cells; limits which modules can be installed |
| Hull health | The run is lost at zero |
| Money | Spent in shops |

Cargo space and ship space are separate: modules are installed on the grid, while fuel, ammo and trade goods fill the cargo space that cargo bays provide. Each unit of fuel or ammo takes one cargo unit (D32). A cargo bay's capacity is not its number of grid cells, but a bay with more cells holds more. Fuel and energy are also separate: only a reactor turns fuel into energy.

Every battle starts with the same amount of energy, set by each reactor. Energy left over from the previous battle does not carry over. A reactor burns fuel only during combat and stops while its stored energy is at the cap.

The resources should compete with each other. A new item or event should force a trade-off between at least two of them.

## Architecture

- Phaser 4 for rendering, input, scenes and audio. Check the Phaser 4 docs before using an API, because many examples online are for Phaser 3.
- TypeScript in strict mode, Vite, Vitest, npm. No backend. Add a UI framework only with the owner's agreement.
- `src/game/`: rules and state. Pure TypeScript with no Phaser imports, DOM, timers, storage, `Math.random` or `Date.now`.
- `src/content/`: enemies, events, items and upgrades as typed data. Modules are in `src/content/modules/`, one file per type.
- `tools/tracker/`: the progress page, a local development tool. It isn't part of the game or its build.
- `src/scenes/`: Phaser scenes that render state and send player actions. They contain no game rules, and Phaser physics never decides a combat result.

Rules that keep the game testable:

- State changes go through functions that take the current state and an action and return the new state.
- Randomness comes from a seeded generator held in the run state. The same seed and actions must give the same run.
- Automatic combat advances in fixed steps, independent of frame rate. Scenes animate the result.
- Run state is plain serializable data, so it can be saved and used in tests.
- Reject an action the player can't afford. Never clamp a negative resource back to zero.

## Docs

- `docs/design/`: how parts of the game work and why, with open questions. Read the file for the part you are changing.
- `docs/tracker/`: versions, epics and tasks, with their specs. See [Tracking progress](#tracking-progress).
- `docs/content/`: catalogues of ships, modules (one file per type in `docs/content/modules/`), items, events and enemies. [docs/content/README.md](docs/content/README.md) explains which files are generated and the format for proposals.
- Exact values for content in the game live only in `src/content/`. Hand-written docs can state the owner's targets and ranges, and link to the generated catalogues for exact values.

## Commands

Needs Node 22.12 or later.

- Install: `npm install`
- Dev server: `npm run dev`, at http://localhost:5173/. Run and verify beta only.
- Tests: `npm test`
- Type check: `npm run typecheck`. It checks `src/game/` and `src/content/` a second time without DOM types, so browser APIs fail there.
- Build: `npm run build`. It runs the type check first and writes to `dist/`.
- Serve the build: `npm run preview`
- Publish: a push to `main` tests, builds and deploys the game to GitHub Pages (`.github/workflows/pages.yml`)
- Progress page: `npm run tracker`
- What each task cost: `npm run cost` fills in `docs/tracker/costs.md` from Claude Code and Codex logs on this machine
- Battle report: `npm run sim` tests reference loadouts, timed allocation, the boss and whole runs without rendering. Use `npm run sim -- --fleets` for paired baseline and generated enemies on the same starting ships. Use `npm run sim -- --runs` for the whole-run report alone and `npm run sim -- --routes` to compare fighting and avoiding fights on matched starts. Use `npm run sim -- --upgrades` for opening upgrade value, `npm run sim -- --modules` for generated loadout comparisons, `npm run sim -- --openings` for opening power choices and `npm run sim -- --rewards` to compare post-fight repairs and upgrade discounts
- Regenerate the content catalogues: `npm run docs`. Run it after changing `src/content/`, or `npm test` fails.

## Verifying changes

- Test rules in `src/game/` with fixed seeds. Cover the boundaries: exactly enough of a resource, one too few, and full cargo or ship space.
- For a bug, write the failing test first.
- For anything the player sees, run the game in a browser and play through the change. Passing tests alone are not enough. The `verify-spacerogue` skill in `.claude/skills/` drives it headlessly.
- Report what you ran and what happened. Say so if something was not checked.

## Working with pstack

- pstack is installed in the developer's agent, not in this repository. If it is available, start non-trivial work with its `poteto-mode` skill; otherwise follow the rules in this file.

## Working through ready tasks

When the owner asks to add tasks, follow the [add-task skill](.agents/skills/add-task/SKILL.md) (T172). Search for duplicate work only on explicit request. Always use unique task IDs.

When the owner requests `work_on_ready`, follow the [work-on-ready skill](.agents/skills/work-on-ready/SKILL.md). With no duration, take one Ready build task. With a duration such as `work_on_ready for 1 hour`, repeat for that time. Check owner feedback and document changes before each task.

## Shared project memory and handoff

Claude Code reads this same file through `CLAUDE.md`. Both agents share the Ready and Add Task skills through links in `.claude/skills/`. Keep durable rules here, design decisions in `docs/design/`, approvals in `docs/content/` and task-specific evidence in the live tracker. Include the source task ID. Keep private chat logs, account data and temporary scripts out of project memory.

- Start from the live working tree. Check `git status --short`, open tracker rows and the latest progress logs, including uncommitted changes from other sessions. Recheck the relevant files immediately before editing. A shared review checkpoint may already have been advanced by another agent.
- Skip tasks another agent is working on. Avoid overlapping edits and leave another active session's cost interval alone. At handoff record what changed, verification, limitations and the next concrete step in the task.
- Link directly to [My queue](http://localhost:5180/#/queue) when requesting reviews. Include in-game screenshots for visible changes. Keep generator references under `tools/` and respect the owner's approval rules.
- Read the current task before relying on an older proposal. For example, D47 governs starting item synergy, D48 governs inventory editing, D49 governs exit terms, and T81 requires procedural enemies for later acts.

Before requesting review, follow [Review cards](docs/tracker/README.md#review-cards). Put the summary and open questions directly on the card and embed in-game screenshots for visible implementations.
