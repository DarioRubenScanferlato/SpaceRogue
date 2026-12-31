import { fightOut } from "./release";
import { betaRun, defaultRun } from "../../src/content/run";
import { stepSeconds } from "../../src/game/battle";
import { eventById, whyNot } from "../../src/game/event";
import { chooseAction, deckAction, keepAction } from "./deckChoices";
import { advanceBattle, applyAction, canTravel, createRun, currentNode, isOutOfFuel,
  type RunAction, type RunConfig, type RunState } from "../../src/game/run";
import { cellsOf, ammoSize, cargoRoom, cargoOverflow, extensionSpots, maxHull, openCargo, hasRoomFor, type Ship } from "../../src/game/ship";

export type Policy = "No shopping" | "Upgrades" | "Seek Slug cannon" | "Other ammo weapons" | "Avoid battles";
const policies: Policy[] = ["No shopping", "Upgrades", "Seek Slug cannon", "Other ammo weapons", "Avoid battles"];

const rewards = ["Current", "Repair 2", "Half-price upgrade"] as const;
type Reward = typeof rewards[number];

interface Result {
  rewardsUsed: number;
  ranDry: boolean;
  end: "hull" | "fuel" | "won" | "draw";
  credits: number;
  fuel: number;
  fights: number;
  damage: number;
  extraGun?: string;
  boss?: { hull: number; ammo: number };
}

function ammoGun(ship: Ship) {
  return ship.installed.find(({ module }) => module.type === "weapon" && module.ammoPerShot > 0);
}

/** Use the same legal purchases and placements as a player. Never inject a weapon into stock. */
function shop(config: RunConfig, state: RunState, policy: Policy): RunState {
  const { stage } = state;
  if (stage.name !== "port") throw Error("Expected a shop");
  const { ship, freeUpgrades, freeCells } = stage;
  const act = (action: RunAction) => applyAction(config, state, action);
  const spot = extensionSpots(ship)[0];
  if (freeCells && spot) return act({ type: "extendGrid", ...spot });
  const primary = ship.installed.find(({ module }) => module.type === "weapon")!;
  if (freeUpgrades) return act({ type: "upgradeModule", uid: primary.uid });
  const goods = state.goods[0];
  if (policy === "No shopping") {
    const { used, size } = openCargo(ship, state);
    if (goods && used > size) return act({ type: "dump", what: goods.good.id, units: goods.units });
    return act({ type: "undock" });
  }
  if (goods) return act({ type: "sellGood", id: goods.good.id, units: goods.units });
  const { prices } = config.port;
  // Budget two fuel per remaining layer. Don't buy back more than the starting load.
  const goal = Math.min(config.startingFuel, 2 * (config.map.encounterLayers + 1 - currentNode(state).layer));
  const fuel = Math.min(goal - state.fuel, cargoRoom(ship, state, "fuel"), Math.floor(state.credits / prices.fuel));
  if (fuel > 0) return act({ type: "buySupplies", resource: "fuel", amount: fuel });
  if (!ammoGun(ship) && policy !== "Upgrades") {
    for (const [index, offer] of stage.shop.modules.entries()) {
      const gun = offer.goods;
      if (offer.bought || gun.type !== "weapon" || !gun.ammoPerShot || offer.price > state.credits) continue;
      if (policy !== "Avoid battles" && (gun.id === "slug-cannon") !== (policy === "Seek Slug cannon")) continue;
      if (hasRoomFor(ship, gun)) return act({ type: "buyModule", index });
    }
  }
  if (ammoGun(ship)) {
    const room = Math.floor(cargoRoom(ship, state, "ammo") / ammoSize(ship));
    const ammo = Math.min(20 - state.ammo, room, Math.floor(state.credits / prices.ammo));
    if (ammo > 0) return act({ type: "buySupplies", resource: "ammo", amount: ammo });
  }
  if (primary.upgrades < config.port.maxUpgrades && state.credits >= prices.upgrade) {
    return act({ type: "upgradeModule", uid: primary.uid });
  }
  return act({ type: "undock" });
}

export function simulate(seed: number, pick: number, policy: Policy, config = defaultRun, seekBattles = false,
  reward: Reward = "Current"): Result {
  let coupon = false;
  let rewardsUsed = 0;
  let ranDry = false;
  const discounted = { ...config, port: { ...config.port, prices: {
    ...config.port.prices, upgrade: Math.ceil(config.port.prices.upgrade / 2),
  } } };
  let fights = 0;
  let damage = 0;
  let state = createRun(config, seed);
  let boss: Result["boss"];
  let extraGun: string | undefined;
  const act = (action: RunAction) => applyAction(config, state, action);
  const finish = (end: Result["end"]): Result => ({
    end, boss, ranDry, rewardsUsed, extraGun, fights, damage, credits: state.credits,
    fuel: state.stage.name === "battle" ? state.stage.battle.fuel : state.fuel,
  });
  for (let turn = 0; turn < 500; turn++) {
    const stage = state.stage;
    switch (stage.name) {
      case "pickShip":
        state = act({ type: "pickShip", designId: stage.offers[pick]!.design.id });
        break;
      case "bonus": {
        const preference = ["upgrade", "maxHull", "credits", "fuel", "bounty", "blueprint", "gridExtension", "goods", "glassGunner", "module", "item"];
        const kind = preference.find(k => stage.bonuses.some(b => b.kind === k));
        state = stage.bonuses.some(b => b.kind === "perk" || (b.kind === "module" && b.edge)) ? act({ type: "skipActReward" })
          : act({ type: "takeBonus", index: stage.bonuses.findIndex(b => b.kind === kind) });
        break;
      }
      case "port":
        extraGun = ammoGun(stage.ship)?.module.name;
        {
          const keep = keepAction(state);
          state = keep ? act(keep) : shop(coupon ? discounted : config, state, policy);
        }
        // Consume a coupon only on a paid upgrade, never on a free bonus.
        if (coupon && !stage.freeUpgrades && state.stage.name === "port" &&
          state.stage.ship.installed.some(m => m.upgrades > (stage.ship.installed.find(p => p.uid === m.uid)?.upgrades ?? 0))) {
          rewardsUsed++;
          coupon = false;
        }
        break;
      case "travel": {
        if (isOutOfFuel(state)) return finish("fuel");
        const edges = currentNode(state).connections.filter(c => canTravel(state, c.to));
        if (policy === "Avoid battles") {
          const order = stage.ship.hull < maxHull(stage.ship) ? ["rest", "shop", "event", "battle"] : ["shop", "event", "rest", "battle"];
          const rank = (id: string) => {
            const kind = state.map[id]!.kind;
            return seekBattles && kind === "battle" ? -1 : order.indexOf(kind);
          };
          edges.sort((a, b) => rank(a.to) - rank(b.to) || a.fuelCost - b.fuelCost);
        }
        state = act({ type: "travel", to: edges[0]!.to });
        break;
      }
      case "rest":
        state = act(stage.rested ? { type: "undock" } : { type: stage.ship.hull < maxHull(stage.ship) ? "rest" : "explore" });
        break;
      case "event": {
        if (stage.ship.hull <= 0) return finish("hull");
        const choices = eventById(config, stage.eventId).choices;
        const index = choices.findIndex(choice => !whyNot(state, stage.ship, choice, stage.terms, config));
        state = act(deckAction(state, config, stage) ?? (stage.result ? { type: "leaveEvent" } : chooseAction(stage.ship, choices, index, stage.terms?.guns)));
        break;
      }
      case "battle": {
        const final = currentNode(state).kind === "boss";
        if (final) boss = { hull: stage.ship.hull, ammo: state.ammo };
        if (state.stage.name !== "battle") throw new Error("Missing battle");
        state = state.stage.battle.weapons.some(gun => gun.release)
          ? { ...state, stage: { ...state.stage, battle: fightOut(state.stage.battle, 600 / stepSeconds) } }
          : advanceBattle(state, 600 / stepSeconds).state;
        if (state.stage.name !== "battle" || !state.stage.battle.outcome) throw Error(`Unfinished fight on seed ${seed}`);
        if (stage.battle.ammo > 0 && state.stage.battle.ammo === 0) ranDry = true;
        const { outcome } = state.stage.battle;
        if (!final) {
          fights++;
          damage += stage.ship.hull - Math.max(0, state.stage.battle.hull);
        }
        if (outcome === "lost") return finish("hull");
        if (final) return finish(outcome);
        state = act({ type: "leaveBattle" });
        if (outcome === "won" && state.stage.name === "travel") {
          if (reward === "Half-price upgrade") coupon = true;
          if (reward === "Repair 2") {
            const { ship } = state.stage;
            const hull = Math.min(maxHull(ship), ship.hull + 2);
            if (hull > ship.hull) rewardsUsed++;
            state = { ...state, stage: { ...state.stage, ship: { ...ship, hull } } };
          }
        }
        break;
      }
    }
  }
  throw Error(`Run did not terminate on seed ${seed}`);
}

/** All starting offers, before the free bonus or any purchases. */
function starterCargoReport(seeds: number): string {
  let total = 0, overloaded = 0, fullLoad = 0;
  let minFuel = Infinity, minAmmo = Infinity;
  for (let seed = 1; seed <= seeds; seed++) {
    const run = createRun(betaRun, seed);
    if (run.stage.name !== "pickShip") throw Error("Missing ship offers");
    for (const ship of run.stage.offers) {
      total++;
      if (cargoOverflow(ship, run)) overloaded++;
      const ammo = Math.floor(cargoRoom(ship, run, "ammo") / ammoSize(ship));
      minFuel = Math.min(minFuel, cargoRoom(ship, run, "fuel"));
      minAmmo = Math.min(minAmmo, ammo);
      if (ammo >= 12) fullLoad++;
    }
  }
  return `Beta starter cargo · seeds 1–${seeds} · ${overloaded}/${total} overloaded. With starting fuel and mod, ` +
    `every offer fits at least ${minFuel} more fuel or ${minAmmo} ammo. ${fullLoad}/${total} fit the campaign pilot’s 12 ammo.`;
}

export function runReport(seeds = 200): string {
  const lines = [
    starterCargoReport(1000), "",
    "Act 1 whole runs",
    "",
    `Seeds 1–${seeds}, each starting offer. First affordable route and event option, repair when hurt, default power, take supplies and skip optional prizes.`,
    "Shoppers sell goods, top up fuel for two per remaining jump, then pursue one fitting ammo weapon if specified, up to 20 ammo and starter upgrades. No rerolls.",
    "Avoid battles prefers repairs when hurt, shops, events and cheaper ties. It accepts any ammo weapon.",
    "All policies take free bonuses. Gun subsets overlap their policy totals. Boss hull and ammo are player averages on arrival.",
    "",
    "| Policy | Runs | Hull loss | Fuel loss | Victory | Draw | Reached boss | Boss hull | Boss ammo | End fuel | End credits |",
    "| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |",
  ];
  function row(label: string, runs: Result[]) {
    if (!runs.length) return;
    const arrivals = runs.flatMap(r => r.boss ? [r.boss] : []);
    const avg = (xs: number[]) => xs.length ? (xs.reduce((a, b) => a + b) / xs.length).toFixed(1) : "—";
    const share = (n: number) => `${n} (${(100 * n / runs.length).toFixed(1)}%)`;
    const cells = ["hull", "fuel", "won", "draw"].map(end => share(runs.filter(r => r.end === end).length));
    lines.push(`| ${[label, runs.length, ...cells, share(arrivals.length), avg(arrivals.map(a => a.hull)),
      avg(arrivals.map(a => a.ammo)), avg(runs.map(r => r.fuel)), avg(runs.map(r => r.credits))].join(" | ")} |`);
  }
  for (const policy of policies) {
    const runs: Result[] = [];
    for (let seed = 1; seed <= seeds; seed++) {
      const start = createRun(defaultRun, seed).stage;
      if (start.name !== "pickShip") throw Error("Missing offers");
      for (const pick of start.offers.keys()) runs.push(simulate(seed, pick, policy));
    }
    row(policy, runs);
    if (policy === "Avoid battles") continue;
    for (const gun of new Set(runs.map(r => r.extraGun))) {
      if (gun) row(`↳ Equipped ${gun}`, runs.filter(r => r.extraGun === gun));
    }
  }
  return lines.join("\n");
}

const bands = ["14–16 cells", "17–20 cells", "21–24 cells"] as const;
const deckBand = (cells: number) => bands[cells <= 16 ? 0 : cells <= 20 ? 1 : 2];

/** Change only the priority of battle edges. Both pilots accept any fitting ammo weapon. */
export function routeReport(seeds = 200): string {
  const pairs: { hull: string; avoid: Result; seek: Result }[] = [];
  for (let seed = 1; seed <= seeds; seed++) {
    const { stage } = createRun(defaultRun, seed);
    if (stage.name !== "pickShip") throw Error("Expected offers");
    for (const [index, offer] of stage.offers.entries()) {
      pairs.push({
        hull: deckBand(cellsOf(offer.design.grid).length),
        avoid: simulate(seed, index, "Avoid battles"),
        seek: simulate(seed, index, "Avoid battles", defaultRun, true),
      });
    }
  }
  const lines = [
    `Matched Act 1 starts, seeds 1–${seeds}. Each offer plays twice, moving battles from last to first priority.`,
    "Identical shopping policy, repairs, first affordable event choice and automatic power. Later shops can differ.",
    "Fights and cumulative net combat damage exclude the boss. Credits are unspent at run end. All starts count.",
    "",
    "Fuel loss counts stranded runs. Ammo dry counts runs that spent their last round during a fight.",
    "",
    "| Ship | Route | Starts | Fights | Damage | Credits | Reached boss | Won | Fuel loss | Ammo dry |",
    "| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |",
  ];
  for (const hull of ["All", ...bands]) {
    const group = pairs.filter(pair => hull === "All" || pair.hull === hull);
    if (!group.length) continue;
    for (const route of ["avoid", "seek"] as const) {
      const mean = (value: (r: Result) => number) => group.reduce((sum, pair) => sum + value(pair[route]), 0) / group.length;
      const stats = [mean(r => r.fights), mean(r => r.damage), mean(r => r.credits)].map(value => value.toFixed(1));
      const rates = [mean(r => Number(!!r.boss)), mean(r => Number(r.end === "won")),
        mean(r => Number(r.end === "fuel")), mean(r => Number(r.ranDry))].map(value => (value * 100).toFixed(1) + "%");
      lines.push(`| ${[hull, route, group.length, ...stats, ...rates].join(" | ")} |`);
    }
  }
  return lines.join("\n");
}

/** Apply one reward variant per matched start. Preserve T122's shopping and travel rules. */
export function rewardReport(seeds = 200): string {
  const starts = [];
  for (let seed = 1; seed <= seeds; seed++) {
    const { stage } = createRun(defaultRun, seed);
    if (stage.name !== "pickShip") throw Error("Expected offers");
    for (const [index, ship] of stage.offers.entries()) {
      starts.push({ seed, index, band: deckBand(cellsOf(ship.design.grid).length) });
    }
  }
  const lines = [
    `Seeds 1–${seeds}. Each offer plays both routes under all three reward rules.`,
    "",
    "| Deck | Route | Reward | Starts | Used at least once | Reached boss | Won |",
    "| --- | --- | --- | ---: | ---: | ---: | ---: |",
  ];
  for (const seek of [false, true]) {
    for (const reward of rewards) {
      const results = starts.map(({ seed, index, band }) => ({
        ...simulate(seed, index, "Avoid battles", defaultRun, seek, reward), band,
      }));
      for (const band of ["All", ...bands]) {
        const sample = results.filter(r => band === "All" || r.band === band);
        const percent = (predicate: (r: Result) => boolean) =>
          (100 * sample.filter(predicate).length / sample.length).toFixed(1) + "%";
        lines.push(`| ${band} | ${seek ? "seek" : "avoid"} | ${reward} | ${sample.length} | ${reward === "Current" ? "—" : percent(r => r.rewardsUsed > 0)} | ${percent(r => !!r.boss)} | ${percent(r => r.end === "won")} |`);
      }
    }
  }
  return lines.join("\n");
}
