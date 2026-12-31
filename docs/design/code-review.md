# Code review (T283)

Reviewed on `development` at `34cf292`, 2026-12-30. No game code was changed. `npm test` (889 tests), `npm run typecheck` and `npm run build` all passed.

Sizes: **S** is under an hour of agent work, **M** a few hours, **L** more.

## Flaws

Ranked by what each costs if left alone.

### F1. A hull module from an event raises maximum hull but not current hull

**Fixed after review (T283).** The owner selected F1 only. Fitting an event reward now preserves existing damage, including bonuses calculated from other installed modules. Packing or declining the reward grants no hull. The original findings below describe the reviewed commit.

- **Where:** `src/game/event.ts:375`, the take path of `leaveEvent`.
- **What goes wrong:** the module is placed on the deck and current hull stays as it was. Buying the same module in a shop, or taking it from a trader, adds the hull too. With a Keel frame taken from an event, a ship with 20 of 20 hull left the event at 20 of 23. The shop path gave 23 of 23.
- **Which modules:** Hull bracing (+5), Armoured hold (+4), Keel frame (up to +9), and any large module taken while a Keel frame is fitted. Stranded pilot, Wired weapon rack and Derelict tender can offer them.
- **What it costs you:** the player is missing 3 to 9 hull, or pays 3 credits a point to repair hull they should have had.
- **Confidence:** high. Reproduced with a fixed state.
- **Fix:** add the difference in maximum hull, as `src/game/event.ts:245` already does for the trader, with a test. **S**

### F2. Throwing away goods bought at this shop still counts them as bought

- **Where:** `dumpCargo`, `src/game/port.ts:519`. The count is used by `sellGood`, `src/game/port.ts:478`.
- **What goes wrong:** carry in 5 ore, buy 5 more, throw 5 away. The ship holds 5 and the shop still counts 5 as bought here, so selling them pays no carried-goods bonus.
- **What it costs you:** a few credits, only with a ship mod that pays for carried goods, and only in this odd sequence.
- **Confidence:** high that it happens. Whether it is wrong depends on which 5 you think were thrown away.
- **Fix:** have throwing away count against the bought units first. **S**

### F3. A map layout nothing uses

- **Where:** `layOutMap`, `src/scenes/mapLayout.ts:14`, the alpha's left-to-right map.
- **What goes wrong:** nothing calls it. It reads as a second layout to maintain.
- **Confidence:** high. Searched `src/` and `tools/`.
- **Fix:** delete it. **S**

### F4. Recut hull is missing from the in-game events catalogue

Found during T285, after the rest of this review.

- **Where:** `src/content/docs.test.ts`, the list that writes `docs/content/events-in-game.md`. `recutEvent` is not in it, and its effect has no description there.
- **What goes wrong:** the catalogue of events in the game leaves one out.
- **Confidence:** high.
- **Fix:** add the event and a line for the `recut` effect. **S**

## Improvement ideas

Ranked the same way. None of these is broken today.

### I1. Save the run, so a refresh or a closed tab doesn't lose it

- **Where:** no file stores anything. `src/scenes/HomeScene.ts` always starts fresh.
- **Why:** a run is three acts of sixteen jumps, and any reload ends it.
- **What is already there:** the run state is plain data, and `src/game/run.test.ts:108` checks that it survives a JSON round trip.
- **Catch:** boss and event enemies are seeded from the text of the map (`src/game/event.ts`, `startBattle`), so a save from an older version needs a version number and a way to be turned down.
- **Confidence:** high that nothing is saved. This is a design choice for you: "nothing carries over between runs" is about progression, and this would only resume the same run.
- **Size:** **M**

### I2. Test `development`, not only `main`

- **Where:** `.github/workflows/pages.yml` runs on pushes to `main` only.
- **Why:** nothing checks a push to `development` or a cloud agent's pull request against it. A broken commit waits until you ask to publish.
- **Fix:** a second workflow that runs `npm ci`, `npm test` and `npm run build` for `development` and its pull requests. **S**

### I3. Drop or re-point the alpha setup nobody plays

- **Where:** `defaultRun` in `src/content/run.ts:19`. The game uses `betaRun` (`src/scenes/runConfig.ts`).
- **Why:** six rule test files test only the alpha setup: `run`, `encounter`, `boss`, `elite`, `reward` and `swap`. A change that breaks only the beta can pass them. The screens also keep branches for it, such as `src/scenes/PortScene.ts:563`.
- **What I did not check:** how many of those tests would fail on the beta setup, or how much the other files already cover.
- **Fix:** move those tests to the beta setup or to small setups built in the test, then remove the alpha branches. **M** to **L**

### I4. An automated smoke run of the screens

- **Where:** `src/scenes/`. The scene tests cover helpers only. None opens the port, map, event or battle screen.
- **Why:** a screen that throws is found only by someone playing to it.
- **Fix:** a short scripted run in headless Chrome, built on the `verify-spacerogue` driver, that fails on any console error. **M**

### I5. Split the largest files

- **Where:** `src/game/battle.ts` (2169 lines), `src/scenes/BattleScene.ts` (1352), `src/scenes/PortScene.ts` (1106), `src/game/ship.ts` (1039).
- **Why:** several agents work in this repository at once, and they meet in these files.
- **Fix:** split along seams that exist, for example enemy behaviour, drones and power out of `battle.ts`. Move code without changing it. **M**

### I6. Type-check the art tools

- **Where:** `tools/art/` is in no TypeScript project, so `npm run typecheck` skips it.
- **Why:** the generators the art rules ask agents to start from can break unnoticed. They type-check cleanly today.
- **Fix:** add the folder to `tools/tracker/tsconfig.json`. **S**

### I7. Free old backgrounds

- **Where:** `src/scenes/art/textures.ts:57`. The star chart removes its old picture (line 79). Skies, stores and yards are never removed.
- **Why:** each shop, port and event visit keeps new full-screen pictures, roughly 1 to 2 MB, until the page closes.
- **Confidence:** from reading the code. The memory use was not measured, and nothing suggests it matters in one run.
- **Fix:** remove the previous place's pictures when drawing a new one. **S**

## Checked and found sound

- `src/game/` and `src/content/` use no Phaser, DOM, `Math.random` or `Date.now`. The type check builds them without DOM types.
- Scenes change the run only through rule functions. A search found no scene writing to run state.
- `Math.random` appears only in visual effects, and `Date.now` only to seed a new run.
- The `?scenario=` shortcuts are not in the built game.
- The progress page's server accepts only this machine, needs its own header to write, writes only markdown under `docs/` and `AGENTS.md`, and shows raw HTML in a file as text.
- Station upgrade descriptions match their values.

## Not reviewed

- Balance and the numbers in `src/content/`. The simulation studies cover those.
- The art generators in `src/scenes/art/` and `tools/art/`, and the music, beyond the type check and existing tests.
- `src/game/variants.ts`, `starters.ts`, `starterItems.ts`, `hull.ts`, `frame.ts`, and the type definitions at the top of `ship.ts`.
- Most of the map, event and ship-panel screens, which were searched rather than read.
- The simulation reports in `tools/sim/` and the progress page's screens in `tools/tracker/app/`.
- What the tests assert. They were run, not read.
- Performance, accessibility and other browsers.
