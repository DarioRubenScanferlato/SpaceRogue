import { betaRun } from "../../src/content/run";
import { stepSeconds } from "../../src/game/battle";
import { eventById, whyNot } from "../../src/game/event";
import { lanes, type Lane } from "../../src/game/map";
import { addItem } from "../../src/game/port";
import type { Rested } from "../../src/game/rest";
import { advanceBattle, applyAction, battleReport, canTravel, createRun, currentNode, gatePrice, isOutOfFuel,
  stationRefusal, stationWeapons, type RunAction, type RunConfig, type RunState } from "../../src/game/run";
import { attachments, ammoSize, baseModule, canUpgrade, cargoRoom, extensionSpots, hasRoomFor, maxHull, openCargo, type Item, type ModuleType } from "../../src/game/ship";

export interface RestPolicy {
  healBelow: number;
  record: (result: Rested) => void;
}

/** A paired study of one paid purchase. The rest of the pilot stays as it is. */
export interface Study {
  /** The module type to buy this many levels for. Null saves the credits. */
  upgrade: { type: ModuleType; level: 1 | 2 } | null;
  /** Buy it as soon as it is affordable, or only with what the pilot's other shopping leaves. */
  early: boolean;
  /** A module type the pilot also fits when it has none, in the purchase and its control alike. */
  fit?: ModuleType;
  /** Fight the battle in the run state to its end. */
  fight: (state: RunState, config: RunConfig) => RunState;
  /** A wanted module on sale that had no room on the deck. */
  blocked: (key: string) => void;
  departed: (state: RunState) => void;
  sold: (credits: number) => void;
  bought: () => void;
}

type Policy = "Cautious" | "Aggressive";
type End = "hull" | "fuel" | "draw" | "win";
interface Entry { hull: number; max: number; fuel: number; credits: number; fights: number; rests: number; exit?: Lane; paid?: boolean }
export interface Attempt { policy: Policy; entries: Entry[]; end: End; jumps: number }

function shop(state: RunState, config: RunConfig, lane: Lane, study?: Study): RunAction {
  const { stage } = state;
  if (stage.name !== "port") throw Error("Expected port");
  const { ship, freeUpgrades, freeCells } = stage;
  const { prices, maxUpgrades } = config.port;
  if (freeCells) {
    const spot = extensionSpots(ship)[0];
    if (spot) return { type: "extendGrid", ...spot };
  }
  const eligible = ship.installed.filter(m => m.upgrades < maxUpgrades && canUpgrade(baseModule(m)));
  const upgrade = eligible.find(m => m.module.type === "weapon") ?? eligible.find(m => m.module.type === "shield") ?? eligible[0];
  if (freeUpgrades && upgrade) return { type: "upgradeModule", uid: upgrade.uid };
  const goods = state.goods[0];
  if (goods) return { type: "sellGood", id: goods.good.id, units: goods.units };
  const { used, size } = openCargo(ship, state);
  if (used > size) return { type: "dump", what: state.ammo ? "ammo" : "fuel", units: 1 };
  const fuel = Math.min(config.startingFuel - state.fuel, cargoRoom(ship, state, "fuel"), Math.floor(state.credits / prices.fuel));
  if (fuel > 0) return { type: "buySupplies", resource: "fuel", amount: fuel };
  const guns = stationWeapons(ship);
  const kinetic = guns.some(m => m.module.type === "weapon" && m.module.ammoPerShot);
  if (kinetic) {
    const ammo = Math.min(12 - state.ammo, Math.floor(cargoRoom(ship, state, "ammo") / ammoSize(ship)), Math.floor(state.credits / prices.ammo));
    if (ammo > 0) return { type: "buySupplies", resource: "ammo", amount: ammo };
  }
  const reserve = lane === "smugglers" && currentNode(state).layer >= 8 ? gatePrice : 0;
  const budget = state.credits - reserve;
  const wanted = study?.upgrade;
  const target = wanted && ship.installed.find(m => m.module.type === wanted.type);
  const studied: RunAction | undefined = wanted && target && budget >= prices.upgrade && target.upgrades < wanted.level &&
    canUpgrade(baseModule(target)) ? { type: "upgradeModule", uid: target.uid } : undefined;
  if (studied && study?.early) return studied;
  if (prices.repair) {
    const target = Math.ceil(maxHull(ship) * 0.75);
    const amount = Math.min(target - ship.hull, Math.floor(budget / prices.repair));
    if (amount > 0) return { type: "buyRepair", amount };
  }
  for (const type of [...(study?.fit ? [study.fit] : []), "shield", "weapon"]) {
    if (type !== "weapon" && ship.installed.some(m => m.module.type === type)) continue;
    if (type === "weapon" && guns.length >= (lane === "dealer" ? 3 : 2)) continue;
    const index = stage.shop.modules.findIndex(({ goods: m, bought, price }) => !bought && price <= budget &&
      m.type === type && (m.type !== "weapon" || m.ammoPerShot > 0) && hasRoomFor(ship, m));
    if (index >= 0) return { type: "buyModule", index };
    for (const [at, { goods: m, bought, price }] of stage.shop.modules.entries()) {
      if (!bought && price <= budget && m.type === type && !hasRoomFor(ship, m)) study?.blocked(`${state.act}:${state.currentNodeId}:${at}`);
    }
  }
  if (studied) return studied;
  // A study spends on its own target only.
  if (!study && upgrade && budget >= prices.upgrade) return { type: "upgradeModule", uid: upgrade.uid };
  return { type: "undock" };
}

// Null removes the starter mod for the control. Undefined keeps a normal live beta start.
export function campaign(seed: number, pick: number, policy: Policy, lane: Lane, mod?: Item | null,
  config: RunConfig = betaRun, rest?: RestPolicy, onDeparture?: (run: RunState) => void, study?: Study): Attempt {
  let state = createRun(mod === undefined ? config : { ...config, starterItems: false }, seed);
  if (state.stage.name !== "pickShip") throw Error("Missing offers");
  state = applyAction(config, state, { type: "pickShip", designId: state.stage.offers[pick]!.design.id });
  // Apply the intervention after the opening offers and shop were rolled.
  if (mod && state.stage.name === "bonus") {
    const ship = addItem(state.stage.ship, mod);
    state = { ...state, stage: { ...state.stage, ship: { ...ship, hull: maxHull(ship) } } };
  }
  const entries: Entry[] = [];
  let jumps = 0;
  const finish = (end: End): Attempt => ({ policy, entries, end, jumps });
  const act = (a: RunAction): RunState => applyAction(config, state, a);
  for (let turn = 0; turn < 1000; turn++) {
    const stage = state.stage;
    const number = state.act ?? 1;
    const node = currentNode(state);
    if (stage.name === "bonus") {
      entries.push({ hull: stage.ship.hull, max: maxHull(stage.ship), fuel: state.fuel, credits: state.credits, fights: 0, rests: 0 });
      const index = stage.bonuses.findIndex(b => b.kind === "module" && b.edge && b.module.type === "cargoBay");
      const bunker = stage.bonuses[index];
      if (bunker?.kind === "module") {
        const at = attachments(stage.ship, bunker.module, 0)[0] ?? attachments(stage.ship, bunker.module, 1)[0];
        state = act(at ? { type: "takeBonus", index, at } : { type: "skipActReward" });
        continue;
      }
      const order = ["maxHull", "upgrade", "credits", "fuel", "gridExtension", "goods", "bounty", "blueprint"];
      const kind = order.find(k => stage.bonuses.some(b => b.kind === k));
      state = act({ type: "takeBonus", index: stage.bonuses.findIndex(b => b.kind === kind) });
      continue;
    }
    const stats = entries[number - 1]!;
    if (node.kind === "boss") stats.exit = node.lane;
    switch (stage.name) {
      case "victory": return finish("win");
      case "pickShip": throw Error("Unexpected ship selection");
      case "port": {
        const action = shop(state, config, lane, study);
        const before = state.credits;
        state = act(action);
        if (action.type === "sellGood") study?.sold(state.credits - before);
        if (action.type === "upgradeModule" && state.credits < before) study?.bought();
        break;
      }
      case "travel": {
        if (isOutOfFuel(state)) return finish("fuel");
        if (node.layer === 0) {
          onDeparture?.(state);
          study?.departed(state);
        }
        const order = stage.ship.hull < maxHull(stage.ship) ? ["rest", "shop", "event", "battle"] : ["shop", "event", "rest", "battle"];
        const rank = (id: string) => {
          const next = state.map[id]!;
          if (!node.lane && next.lane && next.lane !== lane) return 20;
          return policy === "Aggressive" && next.kind === "battle" ? -1 : order.indexOf(next.kind);
        };
        const edges = node.connections.filter(c => canTravel(state, c.to));
        edges.sort((a, b) => rank(a.to) - rank(b.to) || a.fuelCost - b.fuelCost);
        state = act({ type: "travel", to: edges[0]!.to });
        jumps++;
        break;
      }
      case "rest": {
        if (stage.rested) rest?.record(stage.rested);
        const heal = stage.ship.hull < maxHull(stage.ship) * (rest?.healBelow ?? 1);
        if (!stage.rested && heal) stats.rests++;
        state = act(stage.rested ? { type: "undock" } : { type: heal ? "rest" : "explore" });
        break;
      }
      case "event": {
        if (stage.ship.hull <= 0) return finish("hull");
        if (stage.result) { state = act({ type: "leaveEvent" }); break; }
        const pool = config.laterActs?.[number - 2] ?? config;
        const choices = eventById({ ...config, ...pool }, stage.eventId).choices;
        const safe = choices.findIndex(c => !whyNot(state, stage.ship, c, stage.terms) && !c.fuelCost && !c.ammoCost && !c.creditCost &&
          c.outcomes.every(o => o.effects.every(e => e.kind !== "battle" && e.kind !== "damage" && e.kind !== "delivery" && e.kind !== "rescue")));
        const index = safe >= 0 ? safe : choices.findIndex(c => !whyNot(state, stage.ship, c, stage.terms));
        state = act({ type: "choose", index });
        break;
      }
      case "station": {
        const weapons = stationWeapons(stage.ship).slice(1, 3).map(m => m.uid);
        stats.paid = !stationRefusal(state, weapons);
        state = act(!stats.paid ? { type: "fightStation" } : { type: "payStation", weapons });
        break;
      }
      case "battle": {
        stats.fights++;
        state = study ? study.fight(state, config) : advanceBattle(state, 600 / stepSeconds).state;
        if (state.stage.name !== "battle") throw Error("Missing battle");
        const outcome = state.stage.battle.outcome;
        if (outcome === "lost") return finish("hull");
        if (!outcome || (node.kind === "boss" && outcome === "draw")) return finish("draw");
        if (node.kind === "boss" && !config.laterActs?.[number - 1]) return finish("win");
        // Preserve the old skip policy for the matched control. Avoid spending cargo on unneeded supplies.
        const offers = config.fightChoices ? battleReport(state).offer : undefined;
        const { battle } = state.stage;
        const order = ["repair", ...(battle.fuel < 15 ? ["fuel"] : []),
          ...(battle.ammo < 5 && battle.weapons.some(w => w.ammoPerShot) ? ["ammo"] : []), "credits"];
        const take = order.map(kind => offers?.findIndex(o => !o.reason && o.prize.kind === kind)).find(i => i !== undefined && i >= 0);
        state = act({ type: "leaveBattle", take });
      }
    }
  }
  throw Error(`Action limit on seed ${seed}`);
}

export function sample(first: number, count: number, mod?: Item | null, config = betaRun, rest?: RestPolicy) {
  const runs: Attempt[] = [];
  for (let seed = first; seed < first + count; seed++) {
    for (let pick = 0; pick < 3; pick++) {
      for (const policy of ["Cautious", "Aggressive"] as const) {
        try {
          runs.push(campaign(seed, pick, policy, lanes[(seed + pick) % 3]!, mod, config, rest));
        } catch (error) {
          throw Error(`Seed ${seed}, pick ${pick}, ${policy}, ${mod?.name ?? "baseline"}`, { cause: error });
        }
      }
    }
  }
  return runs;
}
