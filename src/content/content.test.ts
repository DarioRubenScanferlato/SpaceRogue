import { startingShips } from "./ships";
import { describe, expect, it } from "vitest";
import { maxAllocation, powerUp } from "../game/battle";
import { baseModule, buildShip, moduleOnShip, cellsOf, fitModules, hasRoomFor, type Module } from "../game/ship";
import { portModules } from "./modules";
import { betaRun, defaultRun } from "./run";

const { startingModules, startingFuel, port } = defaultRun;

describe("starting content", () => {
  it("fits every combination of starting modules in every starting ship", () => {
    for (const design of startingShips) {
      for (const reactor of startingModules.reactors) {
        for (const weapon of startingModules.weapons) {
          for (const cargoBay of startingModules.cargoBays) {
            const placed = fitModules(design.grid, [reactor, weapon, cargoBay]);
            const powered = powerUp(buildShip(design, [reactor, weapon, cargoBay]));
            expect(powered.weapons[0]!.allocation).toBe(maxAllocation(powered.weapons[0]!));
            expect(placed, `${design.name}: ${reactor.name}, ${weapon.name}, ${cargoBay.name}`).toBeDefined();
          }
        }
      }
    }
  });

  it("gives every starting cargo bay room for the starting fuel", () => {
    for (const cargoBay of startingModules.cargoBays) {
      expect(cargoBay.capacity, cargoBay.name).toBeGreaterThanOrEqual(startingFuel);
    }
  });

  it("gives a starting cargo bay with more cells more capacity", () => {
    const capacities = [...startingModules.cargoBays]
      .sort((a, b) => cellsOf(a.shape).length - cellsOf(b.shape).length)
      .map(({ capacity }) => capacity);
    expect(capacities).toEqual([...capacities].sort((a, b) => a - b));
  });

  it("sells only modules that fit every ship's empty grid", () => {
    for (const design of startingShips) {
      const empty = buildShip(design, []);
      for (const module of port.modules) {
        expect(hasRoomFor(empty, module), `${design.name}: ${module.name}`).toBe(true);
      }
    }
  });

  it("sustains the starter alone and spends reserves early under continuous extra demand", () => {
    const demand = (ship: ReturnType<typeof buildShip>) => {
      const { weapons, shields, devices } = powerUp(ship);
      return [...weapons, ...shields, ...devices].reduce((sum, module) => sum + maxAllocation(module), 0);
    };
    const design = { id: "test", name: "Test", description: "", maxHull: 20, grid: Array<string>(6).fill("########") };
    const bought = port.modules.filter(({ id }) => id === "deflector-screen" || id === "vector-jets");
    expect(bought).toHaveLength(2);
    for (const reactor of startingModules.reactors) {
      for (const weapon of startingModules.weapons) {
        const name = `${reactor.name}, ${weapon.name}`;
        expect(demand(buildShip(design, [reactor, weapon])), name).toBeLessThanOrEqual(reactor.energyPerSecond);
        for (const extra of bought) {
          const deficit = demand(buildShip(design, [reactor, weapon, extra])) - reactor.energyPerSecond;
          expect(deficit, name).toBeGreaterThan(0);
          expect(reactor.startingEnergy / deficit, name).toBeLessThan(15);
        }
      }
    }
  });

  it("excludes rejected items from the shared shop, bonus and elite pool", () => {
    expect(port.items.map(item => item.id)).not.toContain("lean-injectors");
    expect(port.items.map(item => item.id)).not.toContain("ram-scoop");
    expect(port.items.length).toBeGreaterThanOrEqual(port.itemsOnOffer);
  });

  it("uses unique ids", () => {
    const { reactors, weapons, cargoBays } = startingModules;
    const everything = [...startingShips, ...reactors, ...weapons, ...cargoBays, ...port.modules, ...port.items];
    const ids = everything.map(({ id }) => id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("energy a second", () => {
  const all = [...startingModules.reactors, ...startingModules.weapons, ...startingModules.cargoBays, ...portModules];

  /** What a module draws when fully powered. */
  function draws(module: Module): number | undefined {
    if (module.type === "weapon") return module.energyPerShot / module.cooldownSeconds;
    if (module.type === "shield") return module.energyPerPoint === 0 ? 0 : module.energyPerPoint / module.restoreSeconds;
    if (module.type === "thrusters") return module.upkeep ?? 0;
    if (module.type !== "utility" || !module.job) return undefined;
    return "upkeep" in module.job ? module.job.upkeep : module.job.energy / module.job.seconds;
  }

  it("is a multiple of 0.5 for every module, upgraded or not", () => {
    const odd = all.flatMap((module) =>
      [0, 1, 2].flatMap((upgrades) => {
        const rate = draws(baseModule({ uid: 1, module, upgrades }));
        return rate === undefined || Math.abs(rate * 2 - Math.round(rate * 2)) < 1e-9 ? [] : [`${module.name} +${upgrades}: ${rate}`];
      }),
    );
    expect(odd).toEqual([]);
  });

  it("is still a multiple of 0.5 with the items that change weapons", () => {
    const coils = port.items.filter(({ effects }) => effects.some(({ kind }) => kind === "energyWeapons"));
    expect(coils).not.toHaveLength(0);
    for (const module of all.filter((candidate) => candidate.type === "weapon")) {
      const ship = { ...buildShip(startingShips[2]!, []), items: coils.map((item, uid) => ({ uid, item })) };
      const worn = moduleOnShip(ship, { uid: 9, module, upgrades: 0 });
      const halves = draws(worn)! * 2;
      expect(halves, module.name).toBeCloseTo(Math.round(halves), 9);
    }
  });
});

it("gives every eligible beta module two distinct mechanical refits on the original footprint", () => {
  const stock = [...startingModules.reactors, ...startingModules.weapons, ...startingModules.cargoBays, ...betaRun.port.modules];
  for (const module of stock) {
    // The T270 and T294 modules have no reviewed refits yet.
    const fixed = module.type === "booster" || module.type === "dronePort" ||
      ["sensor-mast", "backdraft", "last-gun", "welding-plant", "feed-hopper",
        "cowards-core", "bounce-screen", "jumper-cables", "blood-lance", "echo-barrel"].includes(module.id);
    let last = module;
    for (const upgrades of [1, 2]) {
      const current = baseModule({ module, uid: 1, upgrades });
      if (fixed) {
        expect(current).toBe(module);
        continue;
      }
      expect(current, module.id).toMatchObject({ rank: upgrades, id: module.id, type: module.type, price: module.price, shape: module.shape });
      expect(current.name, module.id).not.toBe(last.name);
      expect({ ...current, rank: undefined, name: "" }, module.id).not.toEqual({ ...last, rank: undefined, name: "" });
      if (current.type === "weapon" && module.type === "weapon") {
        expect(current.energyPerShot / current.cooldownSeconds, current.name).toBeLessThanOrEqual(module.energyPerShot / module.cooldownSeconds + 1e-9);
        expect({ ...current, rank: undefined, name: "", damage: 0 }).not.toEqual({ ...last, rank: undefined, name: "", damage: 0 });
      }
      last = current;
    }
  }
});
