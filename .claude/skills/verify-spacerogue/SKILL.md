---
name: verify-spacerogue
description: Launch SpaceRogue in headless Chrome, play it with real clicks and capture screenshots. Use to check any change a player can see (ship pick, space port, shop, map travel, rest stop, battle) before calling it done.
---

# Verify SpaceRogue

The game is a Phaser canvas, so there are no DOM elements to select: `drive.mjs` clicks canvas coordinates. It needs Node 22+, Google Chrome and `npm install`.

## Doctor

```bash
node .claude/skills/verify-spacerogue/drive.mjs doctor
```

Prints `Ready to drive.` or what is missing. It changes nothing.

## Launch and drive

By default the driver clicks New Game before the test starts. Pass `home: true` in the options to stay at the home screen and exercise `game.at.tutorial`, `game.at.options` and `game.at.newGame` manually. The mirrored run is available before clicking New Game, so verify the visible menu with screenshots.

Write a script outside the repository and run it with `node` from the repository root. `play` starts its own dev server (port 5190, or `VERIFY_PORT`) and its own Chrome, and stops both.

```js
import { play } from "/absolute/path/to/repo/.claude/skills/verify-spacerogue/drive.mjs";

await play({ seed: 1, out: "/tmp/evidence" }, async (game) => {
  await game.pickShip(0);
  await game.takeBonus(0);
  await game.shot("port");
  await game.leave();
  const run = await game.run();
  await game.travel(run.map[run.currentNodeId].connections[0].to);
  await game.shot("arrived");
});
```

| Call | Does |
| --- | --- |
| `game.pickShip(i)`, `game.takeBonus(i)`, `game.leave()`, `game.travel(nodeId)` | Clicks, and keeps the mirrored run in step |
| `game.do(action, point)` | Any other button that changes the run: buy, sell, move, upgrade, dump, re-roll, rest, explore |
| `game.space()` | Presses space, which starts and pauses a battle |
| `game.key(letter)` | Presses a letter key, such as M for the route |
| `game.click(point)` | Buttons that only change the view: tabs, selecting a module, turning a removed one |
| `game.fight({ speed })`, `game.winnings()` | Plays a paused battle to its result, then returns to the map |
| `game.run()` | The mirrored run: `stage`, `map`, `fuel`, `credits`, `currentNodeId` |
| `game.shot(name)` | Saves a PNG to `out` and returns its path |

The same seed gives the same run, so try seeds until one has what you need (`run.stage.shop`, a node of a kind).

```js
await game.do({ type: "explore" }, game.at.explore);
await game.do({ type: "buyGood", id: "ore", units: 5 }, game.at.trade(0, "buy5"));
```

The actions are `RunAction` in `src/game/run.ts`. Changing the run with `click` leaves the mirror behind, and because exploring, re-rolling and arriving at a shop draw random numbers, later shops in the mirror then differ from the screen.

In `run()`, a node's type is `map[id].kind`, and `stage.name` is `port` both at the space port and at a shop, `rest` at a rest stop and `travel` on the map.

## Evidence

- Read the screenshots. A script that finishes proves only that the page logged no error.
- Capture before and after the action you are checking.
- `game.run()` is a copy made to aim clicks. It is not proof of what the screen shows.

## Features

[features/](features/README.md) says how to reach and prove each part of the game.
