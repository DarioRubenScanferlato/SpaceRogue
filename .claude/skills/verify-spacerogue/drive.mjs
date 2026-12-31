// Drives the real game in headless Chrome. Run from the repository root. Needs Node 22+.
//   node .claude/skills/verify-spacerogue/drive.mjs doctor
//   import { play } from "<repo>/.claude/skills/verify-spacerogue/drive.mjs"
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const repo = fileURLToPath(new URL("../../../", import.meta.url));
const chromePath = process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const port = Number(process.env.VERIFY_PORT ?? 5190);
const base = `http://localhost:${port}/`;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Where things are on the 1280x720 canvas. These follow src/scenes: check there if a click misses.
const columns = [580, 808, 1036];
const at = {
  newGame: [310, 441], tutorial: [310, 519], options: [310, 597],
  card: (i) => [30 + i * 415 + 195, 680],
  bonus: (i) => [columns[i] + 110, 421],
  buyModule: (i) => [columns[i] + 110, 359],
  buyItem: (i) => [columns[i] + 110, 521],
  stowed: (i) => [506, 419 + (i % 9) * 29],
  ownedItem: (i) => [712 + (i % 4) * 171, 587],
  shipPanel: [250, 28],
  /** Count headings and packed modules when finding the visible cargo row, starting at zero. */
  panelRow: (row, x = 1095) => [x, 165 + row * 42],
  dumpOnTradeTab: (row, amount) => [amount === 1 ? 748 : 838, 366 + row * 34],
  cell: (x, y, deck) => [66 + 6 * (deck.x + (x + .5) * deck.pitch), 62 + 6 * (deck.y + (y + .5) * deck.pitch)],
  turn: [123, 632], remove: [327, 632], upgrade: [123, 672], sell: [327, 672],
  outfitTab: [1067, 76], tradeTab: [1195, 76],
  /** Row 0 to 2 is ore, scrap, data core. */
  trade: (row, button) => [921 + ["buy1", "buy5", "sell1", "sellAll"].indexOf(button) * 95, 129 + row * 66],
  fuel: (amount) => [amount === 1 ? 650 : 709, 666],
  ammo: (amount) => [amount === 1 ? 815 : 874, 666],
  reroll: [1040, 666],
  rest: [690, 235], explore: [918, 235],
  leave: [1171, 666],
  newRun: [640, 690],
  /** Battle: start and pause, the speed, a module's off switch (rate 0) or power cell, and the button on the result.
   *  `extra` is how far a ship with few rows pushes them down: go by a screenshot. */
  start: [99, 680], speed: [241, 680],
  power: (row, rate, extra = 0) => [rate === 0 ? 446 : 469 + (rate / 0.5 - 1) * 17, 427 + extra + row * 62],
  result: [640, 440],
  // With something to take or to make room for, the result's buttons move with what it holds: go by a screenshot.
  /** Event: a choice's button, top to bottom, and the button on what came of it. */
  choice: (i) => [870, 427 + i * 98],
  eventContinue: [640, 590],
};

async function startServer() {
  const answering = await fetch(base).then(() => true, () => false);
  if (answering) throw new Error(`Port ${port} is already in use. Set VERIFY_PORT to a free one.`);
  const server = spawn(join(repo, "node_modules/.bin/vite"), ["--port", String(port), "--strictPort", "--bypass-lock"], { cwd: repo, stdio: "ignore" });
  for (let i = 0; i < 60; i++) {
    await sleep(250);
    if (await fetch(base).then((r) => r.ok, () => false)) return server;
  }
  server.kill();
  throw new Error("The dev server didn't start. Run `npm run dev` to see why.");
}

async function startChrome() {
  const profile = await mkdtemp(join(tmpdir(), "verify-chrome-"));
  const chrome = spawn(chromePath, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--no-first-run", "--use-angle=swiftshader", "--mute-audio", "about:blank"], { stdio: "ignore" });
  const active = join(profile, "DevToolsActivePort");
  for (let i = 0; i < 80; i++) {
    await sleep(250);
    if (!existsSync(active)) continue;
    const debug = (await readFile(active, "utf8")).split("\n")[0];
    const target = await fetch(`http://localhost:${debug}/json`).then((r) => r.json(), () => []).then((t) => t.find((e) => e.type === "page"));
    if (target) return { chrome, profile, url: target.webSocketDebuggerUrl };
  }
  chrome.kill();
  throw new Error("Chrome didn't start");
}

/**
 * Starts the game with a fixed seed, runs `script(game)`, then tears everything down.
 * Screenshots go to `out` and stay there. Throws if the page logged an error.
 */
export async function play({ seed = 1, out, home = false }, script) {
  if (!out) throw new Error("Say where screenshots go: play({ seed, out }, script)");
  await mkdir(out, { recursive: true });
  const server = await startServer();
  let browser;
  try {
    browser = await startChrome();
    const socket = new WebSocket(browser.url);
    await new Promise((resolve) => socket.addEventListener("open", resolve));
    let id = 0;
    const pending = new Map();
    const errors = [];
    socket.addEventListener("message", (event) => {
      const message = JSON.parse(event.data);
      if (message.id) pending.get(message.id)?.(message);
      if (message.method === "Runtime.exceptionThrown") errors.push(message.params.exceptionDetails.exception?.description ?? message.params.exceptionDetails.text);
      if (message.method === "Runtime.consoleAPICalled" && message.params.type === "error") errors.push(JSON.stringify(message.params.args));
    });
    const send = (method, params = {}) => new Promise((resolve) => {
      pending.set(++id, resolve);
      socket.send(JSON.stringify({ id, method, params }));
    });
    const js = async (expression) => {
      const { result } = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
      if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception.description);
      return result.result.value;
    };
    await send("Runtime.enable");
    await send("Page.enable");
    await send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
    // The game seeds a run from the clock, so the ship pick is given a fixed one. The rest of
    // the page keeps the real clock: Phaser's animations stop without it.
    const clock = `const now = Date.now; Date.now = () => new Error().stack.includes("ShipSelectScene") ? ${Number(seed)} : now();`;
    await send("Page.addScriptToEvaluateOnNewDocument", { source: clock });
    await send("Page.navigate", { url: base });
    await sleep(2500);
    const box = await js(`(() => { const r = document.querySelector("canvas").getBoundingClientRect(); return { x: r.x, y: r.y, s: r.width / 1280 }; })()`);
    // A copy of the run, built with the game's own rules, only to know where to click.
    await js(`(async () => {
      const { createRun, applyAction, advanceBattle } = await import("/src/game/run.ts");
      const { runConfig } = await import("/src/scenes/runConfig.ts");
      const { verticalRoute } = await import("/src/scenes/mapLayout.ts");
      let run = createRun(runConfig, ${Number(seed)});
      window.verify = {
        run: () => run,
        apply: (action) => { run = applyAction(runConfig, run, action); },
        positions: () => {
          const { positions, home } = verticalRoute(run.map, run.currentNodeId);
          return [...positions].map(([id, p]) => [id, { x: p.x, y: p.y + home }]);
        },
        fight: () => {
          const before = run.stage.battle.step;
          run = advanceBattle(run, 1e5).state;
          return { steps: run.stage.battle.step - before, outcome: run.stage.battle.outcome };
        },
      };
    })()`);

    const click = async ([x, y]) => {
      const point = { x: box.x + x * box.s, y: box.y + y * box.s };
      await send("Input.dispatchMouseEvent", { type: "mouseMoved", ...point });
      await sleep(60);
      await send("Input.dispatchMouseEvent", { type: "mousePressed", button: "left", clickCount: 1, ...point });
      await send("Input.dispatchMouseEvent", { type: "mouseReleased", button: "left", clickCount: 1, ...point });
      await sleep(350);
    };
    const pointer = async (type, [x, y], held) => {
      const at = { x: box.x + x * box.s, y: box.y + y * box.s };
      await send("Input.dispatchMouseEvent", { type, button: held || type !== "mouseMoved" ? "left" : "none", buttons: held ? 1 : 0, clickCount: 1, ...at });
      await sleep(120);
    };
    const mirror = (action) => js(`window.verify.apply(${JSON.stringify(action)})`);
    const game = {
      at,
      click,
      /** Moves the pointer there without pressing. */
      hover: (point) => pointer("mouseMoved", point, false),
      /** Presses at one point, moves to another and lets go. */
      async drag(from, to) {
        await pointer("mouseMoved", from, false);
        await pointer("mousePressed", from, true);
        await pointer("mouseMoved", to, true);
        await pointer("mouseReleased", to, false);
      },
      /** Presses a letter key. */
      async key(letter) {
        const key = { key: letter, code: `Key${letter.toUpperCase()}`, windowsVirtualKeyCode: letter.toUpperCase().charCodeAt(0) };
        await send("Input.dispatchKeyEvent", { type: "keyDown", ...key });
        await send("Input.dispatchKeyEvent", { type: "keyUp", ...key });
        await sleep(500);
      },
      /** Presses the space bar, which starts and pauses a battle. */
      async escape() {
        const key = { key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 };
        await send("Input.dispatchKeyEvent", { type: "keyDown", ...key });
        await send("Input.dispatchKeyEvent", { type: "keyUp", ...key });
        await sleep(300);
      },
      async space() {
        const key = { key: " ", code: "Space", windowsVirtualKeyCode: 32 };
        await send("Input.dispatchKeyEvent", { type: "keyDown", ...key });
        await send("Input.dispatchKeyEvent", { type: "keyUp", ...key });
        await sleep(100);
      },
      /** Clicks a button that changes the run, and keeps the mirrored run in step. */
      async do(action, point) {
        await mirror(action);
        await click(point);
      },
      shot: async (name) => {
        const { result } = await send("Page.captureScreenshot", { format: "png" });
        const path = join(out, `${name}.png`);
        await writeFile(path, Buffer.from(result.data, "base64"));
        return path;
      },
      /** The mirrored run: stage, map, fuel, credits. */
      run: () => js("window.verify.run()"),
      async pickShip(index) {
        const { stage } = await game.run();
        await mirror({ type: "pickShip", designId: stage.offers[index].design.id });
        await click(at.card(index));
      },
      async takeBonus(index) {
        await mirror({ type: "takeBonus", index });
        await click(at.bonus(index));
      },
      /** Leaves a port, shop or rest stop. Throws if the rules don't allow it. */
      async leave() {
        const { stage } = await game.run();
        await mirror({ type: "undock" });
        await click(at.leave);
        // A port shows the ship flying off before the map.
        if (stage.name === "port") await sleep(5000);
      },
      /** Starts a paused battle and waits for the result. Set energy first: later clicks aren't mirrored. */
      async fight({ speed = 1 } = {}) {
        const result = await js("window.verify.fight()");
        if (speed === 2) await click(at.speed);
        await click(at.start);
        await sleep((result.steps * 100) / speed + 1500);
        return result.outcome;
      },
      /** Takes a won or drawn battle's rewards and returns to the map. */
      async winnings() {
        await mirror({ type: "leaveBattle" });
        await click(at.result);
      },
      async travel(to) {
        const positions = new Map(await js("window.verify.positions()"));
        await mirror({ type: "travel", to });
        const { x, y } = positions.get(to);
        await click([x, y]);
      },
    };
    if (!home) await click(at.newGame);
    await script(game);
    if (errors.length) throw new Error(`The page logged errors:\n${errors.join("\n")}`);
    socket.close();
  } finally {
    server.kill();
    if (browser) {
      browser.chrome.kill();
      await sleep(500);
      await rm(browser.profile, { recursive: true, force: true }).catch(() => {});
    }
  }
}

if (process.argv[2] === "doctor") {
  const problems = [];
  if (!existsSync(chromePath)) problems.push(`No Chrome at ${chromePath}. Set CHROME_PATH.`);
  if (!existsSync(join(repo, "node_modules/.bin/vite"))) problems.push("Run `npm install` first.");
  if (await fetch(base).then(() => true, () => false)) problems.push(`Port ${port} is in use. Set VERIFY_PORT.`);
  if (Number(process.versions.node.split(".")[0]) < 22) problems.push("Node 22 or later is needed.");
  console.log(problems.length ? problems.join("\n") : "Ready to drive.");
  process.exit(problems.length ? 1 : 0);
}
