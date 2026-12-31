import { describe, expect, it } from "vitest";
import { betaRun } from "../content/run";
import { createBattle, stepBattle, type BattleEvent, type BattleState, type Enemy } from "./battle";
import { weldPairs } from "./deckEvents";
import { fusablePairs, fusedId, fuseGuns } from "./fuse";
import { whyNot } from "./event";
import { applyAction, createRun, type RunAction, type RunState } from "./run";
import {
  buildShip, canUpgrade, emptyCells, extensionSpots, moduleOnShip, sealCells,
  type InstalledModule, type Module, type Ship, type Weapon,
} from "./ship";

const hull = { id: "t", name: "T", description: "", maxHull: 30, grid: ["####", "####", "####"] };
const reactor = { ...betaRun.startingModules.reactors[0]!, shape: ["#"], startingEnergy: 12, energyCap: 30 };
const base: Weapon = { ...betaRun.startingModules.weapons[0]!, trait: undefined };
const big: Weapon = { ...base, id: "t-big", name: "Big", shape: ["##"], damage: 5, shots: 1, cooldownSeconds: 5, energyPerShot: 10 };
const small: Weapon = { ...base, id: "t-small", name: "Small", shape: ["#"], damage: 2, shots: 3, cooldownSeconds: 3, energyPerShot: 6 };

/** A reactor at the top left, then each module on its own row. */
function fit(modules: Module[] = [big, small], design = hull): Ship {
  const ship = buildShip(design, []);
  [reactor, ...modules].forEach((module, y) =>
    ship.installed.push({ module, x: 0, y, rotation: 0, uid: ship.nextUid++, upgrades: 0 } as InstalledModule));
  return ship;
}

const start = (eventId: string, ship = fit(), over: Partial<RunState> = {}): RunState => {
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
const at = ({ x, y }: { x: number; y: number }) => `${x},${y}`;

describe("an event that reshapes the deck", () => {
  it("gives way to another when the ship can't take it up", () => {
    const met = start("foundry-twins", fit([big]));
    expect(event(met).eventId).not.toBe("foundry-twins");
    expect(met.map.b!.encounter).toBe(event(met).eventId);
    expect(event(start("foundry-twins")).eventId).toBe("foundry-twins");
  });
});

describe("Foundry twins", () => {
  const fused = () => act(start("foundry-twins"), { type: "choose", index: 0, pair: [2, 3] });

  it("makes one gun in the larger footprint, with both costs and the slower cooldown", () => {
    const ship = shipOf(fused());
    expect(ship.installed.map(m => m.module.id)).toEqual([reactor.id, fusedId]);
    const gun = moduleOnShip(ship, ship.installed[1]!) as Weapon;
    // 16 energy over 5 seconds is 3.2 a second, taken up to 3.5.
    expect(gun).toMatchObject({ shape: ["##"], cooldownSeconds: 5, energyPerShot: 17.5, damage: 5, shots: 1 });
    expect(gun.second).toMatchObject({ name: "Small", damage: 2, shots: 3 });
    expect(canUpgrade(gun)).toBe(false);
    expect(fusablePairs(ship)).toEqual([]);
  });

  it("leaves out guns that keep their own trigger", () => {
    expect(fusablePairs(fit([big, { ...small, release: "damage" }]))).toEqual([]);
    expect(() => fuseGuns(fit([big, { ...small, grows: true }]), 2, 3)).toThrow("can't be fused");
  });

  it("fires one volley and then the other from one charge", () => {
    const ship = shipOf(fused());
    const dummy: Enemy = { id: "d", name: "Dummy", hull: 100, challenge: 1, drawing: ["#"], rewards: { credits: 0, fuel: 0 },
      weapons: [{ name: "Claw", damage: 1, shots: 1, cooldownSeconds: 100 }] };
    let battle: BattleState = createBattle(ship, dummy, 1, { fuel: 20, ammo: 0, goods: [] });
    expect(battle.weapons).toHaveLength(1);
    battle.weapons[0]!.charge = battle.weapons[0]!.energyPerShot;
    const shots: BattleEvent[] = [];
    for (let i = 0; i < 6; i++) {
      const next = stepBattle(battle);
      battle = next.state;
      shots.push(...next.events.filter(e => e.type === "shot"));
    }
    expect(shots.map(e => e.type === "shot" && [e.name, e.damage, e.nth ?? 0]))
      .toEqual([["Big + Small", 5, 0], ["Small", 2, 1], ["Small", 2, 2], ["Small", 2, 3]]);
    expect(battle.enemy.hull).toBe(89);
    expect(battle.weapons[0]!.volley).toBeUndefined();
  });
});

describe("Sealed gallery", () => {
  const met = () => start("sealed-gallery");

  it("shows the Rare module before the choice, then welds two cells for it", () => {
    const vault = event(met()).terms!.vault!;
    expect(betaRun.vaultModules).toContain(vault.id);
    const chosen = act(met(), { type: "choose", index: 0 });
    expect(event(chosen).result).toMatchObject({ weld: { by: "weld" }, offer: { id: vault.id } });
    expect(() => act(chosen, { type: "leaveEvent" })).toThrow("two cells");

    const [a, b] = weldPairs(shipOf(chosen), chosen, { by: "weld" }, vault)[0]!;
    const welded = act(chosen, { type: "weld", cells: [a, b] });
    const ship = shipOf(welded);
    expect(ship.design.sealed).toEqual([{ ...a, by: "weld" }, { ...b, by: "weld" }]);
    expect(emptyCells(ship).map(at)).not.toContain(at(a));
    expect(extensionSpots(ship).map(at)).not.toContain(at(a));
    expect(shipOf(act(welded, { type: "leaveEvent", take: true })).installed.concat(
      shipOf(act(welded, { type: "leaveEvent", take: true })).stowed as InstalledModule[]).map(m => m.module.id)).toContain(vault.id);
  });

  it("won't weld a cell with something in it", () => {
    const chosen = act(met(), { type: "choose", index: 0 });
    expect(() => act(chosen, { type: "weld", cells: [{ x: 0, y: 0 }, { x: 3, y: 0 }] })).toThrow("can't be given up");
    expect(() => sealCells(fit(), [{ x: 0, y: 0 }], "weld")).toThrow("empty");
  });
});

describe("Shipwright’s crate", () => {
  const hauling = () => act(start("shipwrights-crate"), { type: "choose", index: 0 });
  /** Arrives at a station that has nothing left to shoot with, so the fight is won. */
  const clear = (state: RunState): RunState => {
    const ship = shipOf(state);
    const map: RunState["map"] = {
      b: { id: "b", kind: "event", layer: 1, connections: [{ to: "c", fuelCost: 0 }] },
      c: { id: "c", kind: "boss", layer: 2, connections: [] },
    };
    const there = act({ ...state, map, stage: { name: "travel", ship } }, { type: "travel", to: "c" });
    if (there.stage.name !== "battle") throw new Error("No fight");
    return act({ ...there, stage: { ...there.stage, battle: { ...there.stage.battle, outcome: "won" } } }, { type: "leaveBattle" });
  };

  it("rides on three deck cells", () => {
    const ship = shipOf(hauling());
    expect(ship.installed.at(-1)!.module.id).toBe("shipwright-crate");
    expect(emptyCells(ship)).toHaveLength(emptyCells(fit()).length - 3);
  });

  it("unfolds into three cells at the port after the station", () => {
    const docked = clear(hauling());
    if (docked.stage.name !== "bonus") throw new Error("No port");
    expect(docked.stage.gift).toEqual({ cells: 3, upgrades: 0 });
    expect(shipOf(docked).installed.map(m => m.module.id)).not.toContain("shipwright-crate");
    expect(act(docked, { type: "skipActReward" }).stage).toMatchObject({ name: "port", freeCells: 3 });
  });

  it("isn't met in the last act, which has no port after it", () => {
    expect(event(start("shipwrights-crate", fit(), { act: 3 })).eventId).not.toBe("shipwrights-crate");
  });
});

describe("The stowaway tinker", () => {
  const taken = () => {
    const chosen = act(start("stowaway-tinker"), { type: "choose", index: 0 });
    const [a, b] = weldPairs(shipOf(chosen), chosen, { by: "workshop", adjacent: true })[0]!;
    return act(chosen, { type: "weld", cells: [a, b] }, { type: "leaveEvent" });
  };
  /** Wins a fight from the map. */
  const win = (state: RunState): RunState => {
    const map: RunState["map"] = {
      b: { id: "b", kind: "event", layer: 1, connections: [{ to: "c", fuelCost: 0 }] },
      c: { id: "c", kind: "battle", encounter: "scrap-skiff", layer: 2, connections: [] },
    };
    const there = act({ ...state, map, currentNodeId: "b" }, { type: "travel", to: "c" });
    if (there.stage.name !== "battle") throw new Error("No fight");
    return act({ ...there, stage: { ...there.stage, battle: { ...there.stage.battle, outcome: "won" } } }, { type: "leaveBattle" });
  };

  it("takes two cells that touch", () => {
    const sealed = shipOf(taken()).design.sealed!;
    expect(sealed.map(c => c.by)).toEqual(["workshop", "workshop"]);
    expect(Math.abs(sealed[0]!.x - sealed[1]!.x) + Math.abs(sealed[0]!.y - sealed[1]!.y)).toBe(1);
    expect(shipOf(taken()).tinker).toEqual({ wins: 0 });
  });

  it("upgrades a module of your choice after every third win", () => {
    const twice = win(win(taken()));
    expect(twice.stage.name).toBe("travel");
    expect(shipOf(twice).tinker).toEqual({ wins: 2 });
    const third = win(twice);
    expect(event(third).eventId).toBe("tinker-work");
    const uid = event(third).terms!.refit!.at(-1)!;
    const done = act(third, { type: "choose", index: 0, uid }, { type: "leaveEvent" });
    expect(shipOf(done).installed.find(m => m.uid === uid)!.upgrades).toBe(1);
    expect(shipOf(done).tinker).toEqual({ wins: 0 });
  });

  it("can be dropped off for nothing, and only comes aboard once", () => {
    const dropped = act(start("stowaway-tinker"), { type: "choose", index: 1 });
    expect(shipOf(dropped).tinker).toBeUndefined();
    const again = { ...fit(), tinker: { wins: 0 } };
    expect(event(start("stowaway-tinker", again)).eventId).not.toBe("stowaway-tinker");
    const choice = betaRun.events.find(e => e.id === "stowaway-tinker")!.choices[0]!;
    expect(whyNot(start("stowaway-tinker"), again, choice, {}, betaRun)).toBe("One tinker is plenty");
  });
});
