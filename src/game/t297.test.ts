import { describe, expect, it } from "vitest";
import { betaRun } from "../content/run";
import { heirloomGun } from "../content/modules/weapons";
import { createBattle, stepBattle, type BattleEvent, type BattleState, type Enemy } from "./battle";
import { fusablePairs, fuseGuns } from "./fuse";
import { placeModule } from "./port";
import { applyAction, createRun, type RunAction, type RunState } from "./run";
import { buildShip, maxHull, moduleOnShip, type InstalledModule, type Module, type Ship, type Weapon } from "./ship";

const hull = { id: "t", name: "T", description: "", maxHull: 30, grid: ["####", "####", "####"] };

function fit(modules: Module[], design = hull): Ship {
  const ship = buildShip(design, []);
  modules.forEach((module, y) =>
    ship.installed.push({ module, x: 0, y, rotation: 0, uid: ship.nextUid++, upgrades: 0 } as InstalledModule));
  return ship;
}

describe("a module's history", () => {
  const grown = () => {
    const ship = fit([heirloomGun]);
    ship.installed[0] = { ...ship.installed[0]!, kills: 3, doubled: true };
    return ship;
  };

  it("stays with it when it moves", () => {
    expect(placeModule(grown(), { uid: 1, x: 2, y: 1, rotation: 0 }).installed[0]).toMatchObject({ kills: 3, doubled: true });
  });

  it("stays with it through the hold", () => {
    const state: RunState = { ...createRun(betaRun, 1), stage: { name: "rest", ship: grown() } };
    const packed = applyAction(betaRun, state, { type: "stowModule", uid: 1 });
    if (packed.stage.name !== "rest") throw new Error("Not resting");
    expect(packed.stage.ship.stowed[0]).toMatchObject({ kills: 3, doubled: true });
  });
});

const reactor = { ...betaRun.startingModules.reactors[0]!, shape: ["#"], startingEnergy: 12, energyCap: 30 };
const base: Weapon = { ...betaRun.startingModules.weapons[0]!, trait: undefined };
const big: Weapon = { ...base, id: "t-big", name: "Big", shape: ["##"], damage: 5, shots: 1, cooldownSeconds: 5, energyPerShot: 10 };
const small: Weapon = { ...base, id: "t-small", name: "Small", shape: ["#"], damage: 2, shots: 3, cooldownSeconds: 3, energyPerShot: 6 };
const hold = betaRun.startingModules.cargoBays[0]!;
/** A reactor, the guns, and a hold on the bottom row to pack things into. */
const loadout = (...guns: Module[]) => {
  const ship = fit([reactor, ...guns], { ...hull, grid: ["####", "####", "####", "####", "####"] });
  ship.installed.push({ module: hold, x: 0, y: 3, rotation: 0, uid: ship.nextUid++, upgrades: 0 } as InstalledModule);
  return ship;
};

const start = (eventId: string, ship = loadout(big, small), over: Partial<RunState> = {}): RunState => {
  const state: RunState = {
    ...createRun(betaRun, 1), fuel: 30, ammo: 10, credits: 40,
    stage: { name: "travel", ship },
    currentNodeId: "a",
    map: {
      a: { id: "a", kind: "start", layer: 0, connections: [{ to: "b", fuelCost: 1 }] },
      b: { id: "b", kind: "event", encounter: eventId, layer: 1, connections: [] },
    },
    ...over,
  };
  return applyAction(betaRun, state, { type: "travel", to: "b" });
};
const act = (state: RunState, ...actions: RunAction[]) => actions.reduce((now, action) => applyAction(betaRun, now, action), state);
const event = (state: RunState) => {
  if (state.stage.name !== "event") throw new Error(`Expected an event, not ${state.stage.name}`);
  return state.stage;
};
const shipOf = (state: RunState) => {
  if (!("ship" in state.stage)) throw new Error("No ship");
  return state.stage.ship;
};
const gunAt = (ship: Ship, uid: number) => moduleOnShip(ship, [...ship.installed, ...ship.stowed].find((m) => m.uid === uid)!) as Weapon;
/** A stop at a shop that already has the ship aboard. */
const shop = (state: RunState, over: Partial<RunState> = {}): RunState => {
  const docked = createRun(betaRun, 1);
  const port = act(docked, { type: "pickShip", designId: docked.stage.name === "pickShip" ? docked.stage.offers[0]!.design.id : "" });
  if (port.stage.name !== "bonus") throw new Error("No port");
  const open = act(port, { type: "takeBonus", index: 0 });
  if (open.stage.name !== "port") throw new Error("No shop");
  return { ...state, stage: { ...open.stage, ship: shipOf(state) }, ...over };
};

/** Arrives at a station that has nothing left to shoot with, so the fight is won. */
const clear = (state: RunState): RunState => {
  const map: RunState["map"] = {
    b: { id: "b", kind: "event", layer: 1, connections: [{ to: "c", fuelCost: 0 }] },
    c: { id: "c", kind: "boss", layer: 2, connections: [] },
  };
  const there = act({ ...state, map, stage: { name: "travel", ship: shipOf(state) } }, { type: "travel", to: "c" });
  if (there.stage.name !== "battle") throw new Error("No fight");
  return act({ ...there, stage: { ...there.stage, battle: { ...there.stage.battle, outcome: "won" } } }, { type: "leaveBattle" });
};

describe("Vow of one gun", () => {
  const sworn = () => act(start("vow-of-one-gun"), { type: "choose", index: 0, uid: 2 });

  it("tunes one gun by 60% and packs the others", () => {
    const ship = shipOf(sworn());
    expect(ship.vow).toBe(2);
    expect(ship.installed.map((m) => m.module.id)).toEqual([reactor.id, "t-big", hold.id]);
    expect(ship.stowed.map((m) => m.module.id)).toEqual(["t-small"]);
    expect(gunAt(ship, 2)).toMatchObject({ damage: 8, vowed: true });
    expect(gunAt(ship, 3).damage).toBe(2);
  });

  it("lets no other weapon be fitted, and the one gun not leave", () => {
    const state = shop(sworn());
    expect(() => act(state, { type: "placeModule", uid: 3, x: 0, y: 2, rotation: 0 })).toThrow("Your vow allows one weapon");
    expect(() => act(state, { type: "stowModule", uid: 2 })).toThrow("vow");
    expect(() => act(state, { type: "sellModule", uid: 2 })).toThrow("vow");
    // The gun can still be moved about.
    expect(shipOf(act(state, { type: "placeModule", uid: 2, x: 2, y: 2, rotation: 0 })).installed).toHaveLength(3);
  });

  it("isn't offered twice", () => {
    const state = sworn();
    expect(event(start("vow-of-one-gun", shipOf(state))).eventId).not.toBe("vow-of-one-gun");
  });

  it("can be declined", () => {
    expect(shipOf(act(start("vow-of-one-gun"), { type: "choose", index: 1 })).installed).toHaveLength(4);
  });
});

describe("Loaned legend", () => {
  const borrowed = () => act(start("loaned-legend"), { type: "choose", index: 0 });
  const lent = (ship: Ship) => ship.installed.find((m) => m.module.id === "backdraft")!;

  it("shows the Legendary module and fits it", () => {
    expect(event(start("loaned-legend")).terms!.loan!.id).toBe("backdraft");
    expect(lent(shipOf(borrowed())).loan).toBe(30);
  });

  it("is kept for 30 credits at a shop, and not one fewer", () => {
    const uid = lent(shipOf(borrowed())).uid;
    expect(() => act(shop(borrowed(), { credits: 29 }), { type: "keepLoan", uid })).toThrow();
    const kept = act(shop(borrowed(), { credits: 30 }), { type: "keepLoan", uid });
    expect(kept.credits).toBe(0);
    expect(lent(shipOf(kept)).loan).toBeUndefined();
    expect(() => act(kept, { type: "keepLoan", uid })).toThrow("already yours");
  });

  it("can't be sold, upgraded or paid for away from a shop", () => {
    const state = shop(borrowed());
    const uid = lent(shipOf(state)).uid;
    expect(() => act(state, { type: "sellModule", uid })).toThrow("on loan");
    expect(() => act(state, { type: "upgradeModule", uid })).toThrow();
    expect(() => act({ ...state, stage: { name: "rest", ship: shipOf(state) } }, { type: "keepLoan", uid })).toThrow("no shop here");
  });

  it("is collected at the station if it isn't paid for", () => {
    const docked = clear(borrowed());
    expect(shipOf(docked).installed.map((m) => m.module.id)).not.toContain("backdraft");
    expect(docked.news).toContain("The clerk collects the Backdraft");
  });

  it("isn't offered without the deck for it, or when you own one", () => {
    const full = fit([reactor, big, small], { ...hull, grid: ["##", "##", "#."] });
    expect(event(start("loaned-legend", full)).eventId).not.toBe("loaned-legend");
    expect(event(start("loaned-legend", shipOf(borrowed()))).eventId).not.toBe("loaned-legend");
  });
});

describe("The grafting table", () => {
  const grafted = (index: number, ship?: Ship) => act(start("grafting-table", ship), { type: "choose", index, uid: 2 });
  const dummy = (hulls: number): Enemy => ({ id: "d", name: "Dummy", hull: hulls, challenge: 1, drawing: ["#"],
    rewards: { credits: 0, fuel: 0 }, weapons: [{ name: "Claw", damage: 1, shots: 1, cooldownSeconds: 100 }] });
  /** One volley of the first gun against the given enemies, and what it left. */
  const volley = (ship: Ship, hulls: number[]) => {
    let battle: BattleState = createBattle(ship, dummy(hulls[0]!), 1, { fuel: 20, ammo: 0, goods: [] }, false, hulls.slice(1).map(dummy));
    battle.hull = 10;
    const gun = battle.weapons[0]!;
    gun.charge = gun.energyPerShot;
    const shots: Extract<BattleEvent, { type: "shot" }>[] = [];
    for (let i = 0; i < 2; i++) {
      const next = stepBattle(battle);
      battle = next.state;
      shots.push(...next.events.filter((e): e is Extract<BattleEvent, { type: "shot" }> => e.type === "shot" && e.by === "player"));
    }
    return { battle, shots };
  };

  it("takes 4 maximum hull for a graft", () => {
    const before = loadout(big, small);
    const after = shipOf(grafted(0));
    expect(maxHull(after)).toBe(maxHull(before) - 4);
    expect(after.hull).toBe(before.hull - 4);
    expect(gunAt(after, 2).graft).toBe("splinter");
    expect(event(grafted(0)).result!.gained).toContain("Big grafted");
  });

  it("isn't offered to a hull with 4 or less, or with every weapon grafted", () => {
    const low = loadout(big, small);
    low.hull = 4;
    expect(event(start("grafting-table", low)).eventId).not.toBe("grafting-table");
    const done = loadout(big);
    done.installed[1] = { ...done.installed[1]!, graft: "leech" };
    expect(event(start("grafting-table", done)).eventId).not.toBe("grafting-table");
  });

  it("splinters each volley into everything not aimed at, at half damage", () => {
    const one = volley(shipOf(grafted(0, loadout(big))), [20]);
    expect(one.shots.map((s) => s.damage)).toEqual([5]);
    const three = volley(shipOf(grafted(0, loadout(big))), [20, 20, 2]);
    expect([three.battle.enemy, ...three.battle.escorts!]).toMatchObject([{ hull: 15 }, { hull: 18 }, { hull: 0 }]);
  });

  it("repairs 3 hull when a leeching gun kills", () => {
    const ship = shipOf(grafted(1, loadout(big)));
    expect(volley(ship, [20]).battle.hull).toBe(10);
    expect(volley(ship, [5, 20]).battle.hull).toBe(13);
  });

  it("starts a sparked gun charged", () => {
    const ship = shipOf(grafted(2, loadout(big)));
    const battle = createBattle(ship, dummy(20), 1, { fuel: 20, ammo: 0, goods: [] });
    expect(battle.weapons[0]!.charge).toBe(battle.weapons[0]!.energyPerShot);
  });
});

describe("with Foundry twins", () => {
  it("leaves a borrowed gun alone and keeps a graft from either half", () => {
    const ship = loadout(big, small);
    expect(fusablePairs({ ...ship, installed: ship.installed.map((m) => m.uid === 3 ? { ...m, loan: 30 } : m) })).toEqual([]);
    ship.installed[2] = { ...ship.installed[2]!, graft: "leech" };
    expect(gunAt(fuseGuns(ship, 2, 3), 2).graft).toBe("leech");
  });
});
