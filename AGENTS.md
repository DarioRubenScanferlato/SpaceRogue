# SpaceRogue

A browser-based roguelike. The player pilots a spaceship across a graph of nodes, fighting enemies, upgrading the ship and managing scarce resources. The project is also practice for working with pstack, so small, well-verified changes matter more than speed.

## Status

Two named refits per upgradeable module preserve the footprint and change role-specific stats before adjacency effects (T197). Buying or claiming a module the ship already has upgrades that copy instead, and a module that couldn't improve it is never offered (T221). Nine removable boosters benefit edge-adjacent weapons, shields and thrusters (T214, T215). Beta includes eight combat mods (T211) and eight economy and salvage mods (T212). Patch kit works on the map and nine consumables work in combat (T213). The HUD shows the act and jump; hover them to see the original seed (T237). Terminal screens show jumps, victories and enemy hull damage. Space toggles combat and 1, 2 and 4 select playback speed. Escape closes an open panel or card, and otherwise opens a menu with Options and Abandon run; everything under it stands still (T280). The MAP button or M opens the route from every screen but a fight, and M returns (T251). The beta opens on a home screen (T184). New Game begins ship selection. Hover the icon beside a name for the starting mod, or a marked deck cell for its restriction (T263). Tutorial guides seed 9022 through the first power adjustment (T185). Music is off until the switch in Options turns it on (T310). Options mixes the generated synthwave soundtrack: five parts with switches and sliders, one of them a theremin, and one speed control (T227, T281). It changes chords, rhythm and instruments every eight bars (T254). The player picks one of three procedurally generated ships with seeded stats, interior decks that follow the hull drawing, plain grey, white, beige or dark grey primer (T265), a weapon from five starters or the hand-released Plasma spark and one ship mod (T163), takes one of three free bonuses at the space port, shops there (buy ship mods, buy and sell modules and trade goods, move, turn, remove and upgrade modules, buy fuel and ammo, re-roll), then travels a seeded map until out of fuel or at the boss. Shop nodes, rest stops, battles and 41 beta events work. A Moonlighting welder sells or risks one station upgrade between stations (T285). A shop on the map is the Star Stop, a generated convenience store with a yard of fuel, trade goods, ship parts, ammunition and drones; the store shows through a window on the shop screen and the yard as you leave (T282). The original 24 have alternate beta dialogue (T150). Research outpost tuning follows the first installed reactor for the run (D54). Sealed crates pay on delivery at the next shop. Stranded pilot and Wired weapon rack can offer non-starter modules (T209). Passenger, Drift trader and Derelict tender last past their choice: a paid passage to a marked stop, refitted stock, and a wreck to strip (T210). Ten highly rated catalogue entries are in (T270): the Last gun and Backdraft cannons, the Welding plant reactor, the Feed hopper bay, the Evasion dynamo, Counterclaim and Crash pads ship mods, the Recut hull event, and the Glass gunner or Heirloom gun as an occasional third port bonus. Four conditional modules are in (T294): the Coward’s core reactor, the Bounce screen shield, Jumper cables and the Blood lance. The Echo barrel repeats the last volley another gun fired (T301). Four more ship mods are in (T295): Dead man’s switch, Overflow coil, Chain reaction and Scar tissue. Three change your guns (T297): Vow of one gun, Loaned legend and The grafting table ([rules](docs/design/encounters.md#events-that-change-your-guns-t297)). Four events change the deck (T296): Foundry twins fuses two guns, Sealed gallery welds two cells for a Rare module, Shipwright’s crate trades a hauled crate for three new cells, and The stowaway tinker takes two cells for a free upgrade every third win ([rules](docs/design/encounters.md#events-that-reshape-the-deck-t296)). Under fire lets the player rescue a courier that then escorts them until the next act, firing on its own and drawing some volleys (T201). Beta wins outside boss fights offer one of three bonuses or a skip, with no payout on top (T218). Before Acts 2 and 3, station clears offer three ship parts of three types (wings, thrusters, weapon racks), or a skip (T181, T303). The nine parts are the Outrigger battery, Keel bunker and Vane reactor, which bring cells and a module, and six lasting upgrades, which bring neither (T262). A ship holds one part of each type; another of that type replaces it, with its cells and bonus ([rules](docs/design/edge-rewards.md#ship-parts-t303)). Preview and confirm: the hull grows the part and stays in its primer (T302). Each part has its own shape, and no two cover each other (T288). Equipment details leave with the module. The port grid bonus is sometimes a hull refit that places its own two cells (T258); it is not a ship part. Act 1 draws from ten enemies, two of them elites that leave a module or ship mod behind, and each node's enemy or event is drawn with the seed when the run starts, harder enemies further along. Seven ordinary enemies fly for four factions on the map, each with its own ship art and one bonus written out in the fight (T273). The player allocates power to weapons, shields, thrusters and powered utilities. The last setting for each module carries into the next fight (T253). Open Power in the ship panel to check output, draw and balance by reactor and adjust opening power between fights (T252). Stored energy lets demand exceed generation (T99). Clearing a station before Acts 2 and 3 repairs half the missing hull for free, rounded up (T231). Beta shops offer paid hull repairs on both tabs (T232). Every beta route has rest stops at jumps 3–5, 7–9 and 12–14 and at most three consecutive encounters without a shop or rest (T233). Shops install purchases in an open space or pack them into cargo. If neither works, the shop checks whether rearranging would help (T110). Thrusters give evasion, for energy, for fuel or for nothing. Overheat, piercing shots, breaker shots, plating and enemy shields work. A ship holding shield points shows a shell round its hull that thickens and brightens with every point (T289). The shots of a volley leave 0.1 seconds apart and each shows its own hit (T269). Each of the player's shields keeps its own points. With several reactors, the player picks which one each module draws from at a stop. Enemy guns share a reactor (T93). Beta map battles use seeded hulls, weapons and reactors across five factions (T171). Some ordinary encounters after jump one split into two or three ships, or bring a small repair or jammer support ship (T200). Aim each gun at a ship or drone. The last kill pays once (T199). The Wooden frigate, bosses, station guards and event fights retain their previous rules. Module stats and type-coloured outlines appear on hover and pin on click (T173). In a fight, longer explanations sit behind **?** chips that show on hover and pin on click (T276). Charge bars in fights are marked in half units of energy and repeat faintly over the module on the ship (T260). Attack countdowns and exposed cores signal when to shift power. Two seconds at zero allocation primes a two-second recharge boost for powered shields or a dodge bonus for powered jets (T223). Each act forks at jump eight into three lanes (T157). Defeat the boss at Blockade, give the dealer two spare guns or fight, or pay the smugglers 40 credits or fight. The game runs beta only. It uses a pannable bottom-up map with a seeded sky and encounter icons (T152, T158) and continues through three sixteen-jump acts with an act reward and a fresh port between acts (T80). Later acts reuse stronger versions of the Act 1 encounters, with faster Act 3 guns, and end at their own stations: Bell Buoy in Act 2 and Night Shift, which halves both ships' power, in Act 3 (T81). Some beta decks reserve cells for thrusters or weapons (T147). Beta reactors distribute opening weapon power in seeded half-unit rounds (D36). The beta offers a random consumable beside ship mods on Outfit (T177, T213), with fuel, ammo and drone units in Goods (T43, T148), the Escape burner, Strike, Guard, Repair, Ember, Needle and Shield tender drones, the Tar launcher (Slow) and Leech beam (Brownout). Each launch spends one unit permanently (T32). The Act 1 Scrapper tender has independently targetable tow drones (T216). The Act 2 Corsair support frigate launches targetable Strike drones. Aim each gun by clicking the weapon and then the drone or hull (T82). Plasma guns store energy until you press Release, for damage that grows with the store (T245). Beta shops also sell the Arc net (Stun), Painter laser (Vulnerable), Damper screen (Weak) and Opportunist targeter (T124). Rechargeable shields on both sides start empty and show live progress and cost (T203). The Surge lattice shield can be overclocked in battle (T47). The Overdrive core trades hull for output and the Flywheel barrier gains points from slow volleys (T217). Ship mod icons in the ship panel show effects on hover and pin on click (T161). Clicking the ship in the top bar pins a panel for moving, swapping (T279) and packing modules at a port or rest stop, and for throwing cargo and ship mods away outside fights. Each ship mod uses one shared cargo unit (T204). Shops buy mods from Outfit or the ship panel. Discard them through the panel at rest sites and ordinary fight rewards (T183). The [battle plan](docs/design/battle-plan.md) has the order of the remaining work. `npm run tracker` opens a page over the tasks, docs and content. Update this section and "Commands" in the same change that makes them out of date.

**Content is provisional.** Each entry in `docs/content/` has a `Review` line once the owner has judged it, and many, ship mods among them, have none yet. Every number in `src/content/` is a first draft. The open questions in `docs/design/` are still open. Where the code had to pick an answer to run, that pick is for playtesting, not settled design.

## Scope rules

- Build only what the task asks for. The design below describes the destination, not a backlog to implement in one go.
- Don't add placeholder systems, unused fields or config for features that don't exist yet.
- If a task depends on a design decision this file doesn't settle, ask the owner instead of deciding it in code.

## Tracking progress

`docs/tracker/` holds the versions, epics and tasks, one markdown file each. The task file is the current spec, and the owner edits it. [docs/tracker/README.md](docs/tracker/README.md) has the format.

**Branches (T287).** All development happens on `development`. `main` is what gets published, and only the owner decides when it changes.

- Commit and push to `development`. Never commit, merge or push to `main` unless the owner asks for that merge in the current conversation, typically after playtesting. A request to "commit and push" means `development`. One request covers one merge.
- When asked to merge: run `npm test` and `npm run build`, merge `development` into `main` in a separate worktree, push `main`, and say that this publishes the game.
- The owner edits the docs in this folder, on `development`, through the progress page. Never switch its branch, and never run `git checkout`, `restore`, `reset`, `stash` or `clean` in it. If it is not on `development`, say so before changing anything.
- Do work that needs its own branch in a separate worktree (`git worktree add`), started from `development` and merged back into it. Still read and update task files in the owner's folder, which `git worktree list` shows first.
- A cloud agent has only its own checkout: it starts from `origin/development`, opens its pull request against `development`, puts its status and Progress log lines there and changes no spec.

If an edit of the owner's seems lost, every saved version is in `git log -p refs/tracker/history -- <path>`.

**Versions.** `docs/tracker/versions/` says what each release has to reach. Give a new task its `version`, and leave it out if it belongs to none.

**When you start a task**

1. Find its file in `docs/tracker/tasks/` and read it now, even if you read it earlier. If the work has no task, create one first. A typo or another trivial fix needs none.
2. Check that every task in `depends_on` is `done`. If one isn't, say so and stop. Never build past an open decision.
3. If the task touches content, check the current Review, Rating, Flags and owner comment for each entry in scope. Follow the [revision workflow](docs/content/README.md#revising-content) before implementation and recheck before handoff (T261). Don't build a rejected or unconfirmed revision.
4. Set `status: in_progress` and add a line to `## Progress log` (create the section at the end of the file): the date and your branch.
5. In [docs/tracker/costs.md](docs/tracker/costs.md), end your own open row at the current UTC time. Add a row with an empty To and the Session tag from `npm run --silent cost -- --session`. This reads CLAUDE_CODE_SESSION_ID or CODEX_THREAD_ID. If needed, pass your current log session ID after `--session`. Use `| UTC |  | T123 |  |  |  | tag |` with the actual timestamp, task and tag. Leave other sessions’ intervals alone.

**While you work**, don't change a task's Goal, Requirements or Done when to fit what you built. If the spec is wrong or missing something, ask the owner.

**When you finish a task, or stop working on it**

1. Check every line of Done when, and run `npm test` and `npm run typecheck`.
2. Set the status:
   - `done`: every line of Done when holds and the code is on `development`. It need not be on `main`.
   - `in_review`: the work is finished but the owner still has to play or accept it.
   - `blocked`: you can't go on. Say what you need under `## Needs from you`.
3. Add to the Progress log: what changed, what you ran and its result, and what you didn't check.
4. Add tasks for follow-up work you found, with their `depends_on`. Update "Status" above if it is now wrong.
5. In `docs/tracker/costs.md`, end your row, add a row with the same tag for `-` if you carry on with other work, and run `npm run cost`. If it finds no logs, leave the figures empty.
6. Run `npm test` again: it checks the tracker files.

**Asking the owner.** Put the full question, relevant choices and a suggested answer directly in My queue. A link can point to a document for review, but the owner must be able to understand and answer the question without opening another task. For a decision, write one `decision` task with `## Question`, `## Suggested answer` and an empty `## Decision`. Add it to the `depends_on` of the affected builds and keep them `todo` while they wait. This allows one answer to release every dependent build. Never create a second unblock prompt that just points to a decision. For an independent blocker, write the full question in `## Needs from you`.

**Art approval.** Keep new content proposals text-only until the owner confirms the entry. Do not generate concept art, sprites, thumbnails or other artwork for unconfirmed content. A quality rating alone is not confirmation.

**Only the owner** answers `decision` tasks, plays `playtest` tasks and sets content verdicts, ratings, flags and comments. A rejection automatically scores 1 (T261). When new feedback in scope asks for changes, revise the proposal and reissue it in [Content approvals](http://localhost:5180/#/approvals/revised). Keep prior feedback with its original version. Only an explicit rejection or removal instruction authorizes cutting an entry. When the owner gives you an answer in a conversation or in a doc, write it under `## Decision` and set the task to `done`. A note under `## Owner note` or `## Findings` is the owner's instruction for that task.

## Game design

### Run structure

A run is a journey through a graph. The player picks a connected node, travels there, resolves it, then picks the next.

| Node | Purpose |
| --- | --- |
| Battle | Fight enemies |
| Random event | A situation with an uncertain outcome |
| Shop | Spend money |
| Rest stop | Recover |

The graph is generated per run, only moves forward, and ends at one of three hyperjump stations (D49). Travel costs fuel. The alpha has one act; the beta has three, each with 16 jumps including the exit, its own enemies and events, and its own boss.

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

Generate the starting hull, health and grid from the run seed. Keep every cell and expansion within the main body, clear of decorative wings (T142). The exception is the cells a ship part adds, which sit on the part itself, such as on top of its wings (T303). It comes with a reactor, a cargo bay and a weapon, drawn at random from the starting modules, so no ship has a fixed loadout. A ship can have several reactors, and each module is assigned to only one. At a port the player can move, rotate, remove, sell and upgrade modules, as long as what stays fits the grid. An upgrade improves one or more of a module's stats. [docs/design/run-start.md](docs/design/run-start.md) describes how a run starts: the ship pick, the space port bonus and the space port shop.

### Resources

| Resource | Meaning |
| --- | --- |
| Fuel | Carried as cargo; the reactor burns it to produce energy |
| Energy | Produced by a reactor at a rate; the player allocates it to modules; unused energy accumulates up to a cap |
| Ammo | Carried as cargo; consumed by weapons |
| Drone units | Consumed when a drone port launches a drone; not the same as ammo |
| Cargo space | Provided by cargo bays; shared by fuel, ammo, drone units, consumables, ship mods and trade goods |
| Ship space | Grid cells; limits which modules can be installed |
| Hull health | The run is lost at zero |
| Money | Spent in shops |

Cargo space and ship space are separate: modules are installed on the grid, while fuel, ammo, ship mods and trade goods fill the cargo space that cargo bays provide. Each unit of fuel or ammo takes one cargo unit (D32). A cargo bay's capacity is not its number of grid cells, but a bay with more cells holds more. Fuel and energy are also separate: only a reactor turns fuel into energy.

Every battle starts with the same amount of energy, set by each reactor. Energy left over from the previous battle does not carry over. A reactor burns fuel only during combat and stops while its stored energy is at the cap.

The resources should compete with each other. A new ship mod or event should force a trade-off between at least two of them.

## Architecture

- Phaser 4 for rendering, input, scenes and audio. Check the Phaser 4 docs before using an API, because many examples online are for Phaser 3.
- TypeScript in strict mode, Vite, Vitest, npm. No backend. Add a UI framework only with the owner's agreement.
- `src/game/`: rules and state. Pure TypeScript with no Phaser imports, DOM, timers, storage, `Math.random` or `Date.now`.
- `src/content/`: enemies, events, ship mods and upgrades as typed data. Modules are in `src/content/modules/`, one file per type.
- `tools/tracker/`: the progress page, a local development tool. It isn't part of the game or its build.
- `src/scenes/`: Phaser scenes that render state and send player actions. They contain no game rules, and Phaser physics never decides a combat result.

Rules that keep the game testable:

- State changes go through functions that take the current state and an action and return the new state.
- Randomness comes from a seeded generator held in the run state. The same seed and actions must give the same run.
- Automatic combat advances in fixed steps, independent of frame rate. Scenes animate the result.
- Run state is plain serializable data, so it can be saved and used in tests.
- Reject an action the player can't afford. Never clamp a negative resource back to zero.

## Drawing art

Before drawing or changing any graphics, read [docs/design/art-style.md](docs/design/art-style.md). The owner accepted it (T286): follow it, and prefer the owner's newer instructions.

## Docs

- `docs/design/`: how parts of the game work and why, with open questions. Read the file for the part you are changing.
- `docs/tracker/`: versions, epics and tasks, with their specs. See [Tracking progress](#tracking-progress).
- `docs/content/`: catalogues of ships, modules (one file per type in `docs/content/modules/`), ship mods, events and enemies. [docs/content/README.md](docs/content/README.md) explains which files are generated and the format for proposals.
- Exact values for content in the game live only in `src/content/`. Hand-written docs can state the owner's targets and ranges, and link to the generated catalogues for exact values.

## Commands

Needs Node 22.12 or later.

- Install: `npm install`
- Dev server: `npm run dev`, at http://localhost:5173/. Run and verify beta only.
- Local playtesting (T180) — [Play the Act 1 boss](http://localhost:5173/?scenario=boss) or [open the current Act 2 reward](http://localhost:5173/?scenario=reward). Each shortcut runs once on the dev server. The published build ignores these parameters.
- Tests: `npm test`
- Type check: `npm run typecheck`. It checks `src/game/` and `src/content/` a second time without DOM types, so browser APIs fail there.
- Build: `npm run build`. It runs the type check first and writes to `dist/`.
- Serve the build: `npm run preview`
- Publish: a push to `main` tests, builds and deploys the game to GitHub Pages (`.github/workflows/pages.yml`). Only on the owner's request ([Branches](#tracking-progress))
- Progress page: `npm run tracker`. [Content approvals](http://localhost:5180/#/approvals) lists pending entries across catalogues (T261). [In game](http://localhost:5180/#/ingame) rates everything the game holds, to find what to replace (T271).
- Talking characters (T298): `npm run dev`, then http://localhost:5173/tools/characters/ to browse seeds and watch them idle and talk. It is not in the published build. `node tools/art/render.mjs tools/characters/sheets.ts` redraws the pictures in [characters](docs/design/characters.md#what-is-built-t298).
- Get your session tag with `npm run --silent cost -- --session`. `npm run cost` fills in `docs/tracker/costs.md` from Claude Code and Codex logs on this machine
- Simulate three beta acts and rank ship mods: `npm run --silent sim -- --campaign` ranks mods and `npm run --silent sim -- --recovery` compares the four recovery scenarios in [the campaign study](docs/design/recovery-study.md).
- Compare single enemies, pairs and trios on matched starts (T199) with `npm run sim -- --formations`, and support ships (T200) with `npm run sim -- --support`, and the rescued escort (T201) with `npm run sim -- --escort`.
- Compare ordinary enemies on matched act departures (T81): `npm run sim -- --ratings`. The default report includes arrivals and clears in each act.
- Show where runs die by act, jump and cause, with matched variants (T235): `npm run sim -- --difficulty`.
- Compare module upgrades: `npm run sim -- --upgrades` includes both ranks across all three acts.
- Compare station rewards, alone and in pairs, on matched starts (T262): `npm run sim -- --perks`. It takes about eight minutes.
- Compare buying an upgrade with saving the credits over whole runs (T228): `npm run sim -- --upgrade-runs`.
- Compare walking past, paying for and gambling on the Moonlighting welder over whole runs (T285): `npm run sim -- --welder`.
- Compare rest and exploration: `npm run --silent sim -- --rests` runs the five matched policies in the [recovery study](docs/design/recovery-study.md#rest-or-explore-t234).
- Compare fixed and timed power on beta starters and Plasma loadouts with `npm run sim -- --timing` ([T223 and T250 study](docs/design/opening-study.md#power-allocation-after-plasma-t250)).
- Compare shields: `npm run sim -- --shields` reports wins, hull loss and fuel use for three reactors with fast and slow weapons on paired Act 1 encounters (T217).
- Compare Plasma guns with every other weapon (T245): `npm run sim -- --plasma` ([study](docs/design/plasma-study.md)).
- Compare combat mods: `npm run sim -- --combat-mods` runs paired Act 1 battles.
- Compare the faction bonuses with and without, in single fights and whole runs (T273): `npm run sim -- --factions` ([study](docs/design/faction-study.md)).
- Battle report: `npm run sim` compares taking and skipping beta fight choices and tests reference loadouts, timed allocation, the boss and whole runs without rendering. Use `npm run sim -- --fleets` for paired baseline and generated enemies on the same starting ships. Use `npm run sim -- --runs` for the whole-run report and the starting cargo check across 3,000 beta offers and `npm run sim -- --routes` to compare fighting and avoiding fights on matched starts. Use `npm run sim -- --upgrades` for opening upgrade value, `npm run sim -- --modules` for generated loadout comparisons, `npm run sim -- --openings` for opening power choices and `npm run sim -- --rewards` to compare post-fight repairs and upgrade discounts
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

When the owner requests `work_on_ready`, follow the [work-on-ready skill](.agents/skills/work-on-ready/SKILL.md). With no duration, take one Ready build task. With a duration such as `work_on_ready for 1 hour`, repeat for that time. Check owner feedback and document changes before each task. Use the tracker’s Ready order (T247), High before Normal before Low, then numeric task ID within each priority.

## Shared project memory and handoff

Claude Code reads this same file through `CLAUDE.md`. Both agents share the Ready and Add Task skills through links in `.claude/skills/`. Keep durable rules here, design decisions in `docs/design/`, approvals in `docs/content/` and task-specific evidence in the live tracker. Include the source task ID. Keep private chat logs, account data and temporary scripts out of project memory.

- Start from the live working tree. Check `git status --short`, open tracker rows and the latest progress logs, including uncommitted changes from other sessions. Recheck the relevant files immediately before editing. A shared review checkpoint may already have been advanced by another agent.
- Check [page deletion requests](docs/tracker/deletions.md) during documentation cleanup and Ready scans (T259). In that file only rows under **Pending deletion** authorize removal. Recheck the row and the first 16 hex digits of the file's SHA-256 before deleting. If the file changed, leave it on hold. Preserve owner decisions and reviews, fix incoming links and clear the row after removal. A page request covers only that file, never game content or pictures.
- Skip tasks another agent is working on. Avoid overlapping edits and leave another active session's cost interval alone. At handoff record what changed, verification, limitations and the next concrete step in the task.
- Link directly to [My queue](http://localhost:5180/#/queue) when requesting reviews. Include in-game screenshots for visible changes. Keep generator references under `tools/` and respect the owner's approval rules.
- Read the current task before relying on an older proposal. For example, D47 governs starting ship mod synergy, D48 and D51 govern inventory editing (no discards during fights), D49 governs exit terms, and T81 requires procedural enemies for later acts.

Before requesting review, follow [Review cards](docs/tracker/README.md#review-cards). Put the summary and open questions directly on the card and embed in-game screenshots for visible implementations.
