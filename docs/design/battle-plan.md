# Battle plan

How to build the battle gameplay and playtest it. This is a proposal. It doesn't settle any design question: each one is a decision task in the [tracker](../tracker/README.md), with a suggested answer you can change.

The rules it builds on are in [combat](combat.md) and [AGENTS.md](../../AGENTS.md#combat). Status lives only in the task files, not here.

## One thing to know first

When battles were planned, a starting reactor made 3 energy a second and a starting weapon spent about 1. With one weapon, energy was never short, so allocation changed nothing. The first slice can prove that battles work and read well, but not that they are fun. A second consumer (another weapon, a shield or a thruster) is what makes the choice real, so shields come early and playtest 2 is the one that judges the design. Playtest 2 found energy still too plentiful, so energy costs were raised (T99): the owner still found a surplus through most of Act 1. T99 now awaits a playtest of the higher starting weapon demand on every hull. T119 added attack warnings and openings so the timing of power changes matters.

## Shape of the code

- `src/game/battle.ts` holds the rules: `createBattle(ship, enemy, seed)`, `applyBattleAction(state, action)` and `stepBattle(state)`.
- A step is 0.1 seconds. The scene collects frame time and calls `stepBattle` as many times as it covers, so frame rate never changes a result.
- A battle is plain data with its own seeded generator state. A step also returns what happened (shot, hit, miss, energy short) for the scene to animate.
- `src/content/enemies.ts` holds enemies. `src/scenes/BattleScene.ts` draws them and sends switches.

## Order of work

| Slice | You can then | Decisions needed | Tasks |
| --- | --- | --- | --- |
| 1. First battle | Win or lose a fight against a Scrap skiff, with rewards and run over | D09 to D13 | T19 to T26, then P01 |
| 2. Real choices | Split energy between weapons, shields and thrusters on several reactors | D15, D20 | T27 to T31, T34, T35, T37, T45, then P02 |
| 3. Full act | Meet elites | None | T33, then P03 |

The beta has Strike, Guard and Repair drone ports (T32). T82 adds per-gun targeting and a two-launch Act 2 support frigate. For Acts 2 and 3, tune generated enemies from the T162 pilot by faction and class (D43, T81). Do not fill the roster with new catalogue enemies.

The mechanics you approved in D14 are split into one story each, with a size. T36, T38, T39, T44, T46, T47 and T48 can follow playtest 2.

## Playtest

Three layers, each catching what the others can't.

**Automated rules tests**, in every task. Fixed seeds, and the boundaries AGENTS.md asks for.

**Simulator** (T23). Runs every starting ship and loadout against each enemy over 200 seeds and reports win rate, length, hull lost and fuel burned. From slice 2 it also compares allocation strategies: everything on, weapons first and shields first. If they give the same results, the energy numbers are wrong.

**You play** (P01 to P04). Each playtest task has a script and questions. Write findings in the task, and each problem becomes a task.

## How each promise is checked

| Promise | Check |
| --- | --- |
| Same seed and actions give the same battle | Unit test in T19 |
| Frame rate doesn't change a result | Unit test: the same frame time cut into different frames |
| Weapons start uncharged and fire at full charge | Unit test on the exact step |
| Energy and fuel can't go negative | Tests at exactly enough and one too few |
| Hull 0 ends the run | Run test, and played in a browser |
| Switching a module in a shop works | Unit test, and played in a browser |
| Fights last 15 to 25 seconds at level 1 | Simulator report, then P01 |
| Allocation changes outcomes | Simulator comparison, then P02 |

## Risks

- **Allocation may not matter even with shields.** If P02 says so, change reactor output or energy costs before adding content.
- **Fuel pressure is low.** A level-1 fight burns 1 or 2 fuel of 40. T51 revisits it across whole runs.
- **The enemy numbers come from a rough simulation** that isn't in the repository. T23 replaces it.
