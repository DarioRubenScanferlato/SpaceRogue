import { expect, it } from "vitest";
import { betaRun } from "../content/run";
import { advanceBattle, applyAction, createRun, currentNode, type RunConfig } from "./run";

// Keep the full route length. Isolate transitions from shop decisions and combat balance.
function journey(seed: number) {
  const config: RunConfig = {
    ...betaRun,
    // Keep item surcharges and bounties out of the fixed fuel and credit budget.
    port: { ...betaRun.port, items: betaRun.port.items.filter(item =>
      item.effects.every(e => e.kind !== "jumpCost" && e.kind !== "licence" && e.kind !== "salvage")) },
    startingModules: {
      ...betaRun.startingModules,
      weapons: [{ ...betaRun.startingModules.weapons[0], damage: 200, cooldownSeconds: 1, energyPerShot: 1 }],
    },
    map: { ...betaRun.map, encounterKinds: ["shop"], fuelCost: { min: 1, max: 1 } },
  };
  let run = createRun(config, seed);
  if (run.stage.name !== "pickShip") throw new Error();
  const ship = run.stage.offers[0]!;
  run = applyAction(config, run, { type: "pickShip", designId: ship.design.id });
  run = { ...run, fuel: 42, ammo: 1, credits: 99 };
  const maps = [];
  for (let act = 1; act <= 3; act++) {
    if (run.stage.name !== "bonus") throw new Error();
    expect(run.act).toBe(act);
    expect(run.stage.ship.design).toEqual(ship.design);
    maps.push([run.map, run.stage.bonuses]);
    const index = run.stage.bonuses.findIndex(b => b.kind !== "upgrade" && b.kind !== "gridExtension" && b.kind !== "module" && b.kind !== "goods");
    run = applyAction(config, run, { type: "takeBonus", index });
    for (let step = 1; step <= 12; step++) {
      run = applyAction(config, run, { type: "undock" });
      run = applyAction(config, run, { type: "travel", to: currentNode(run).connections.find(c => !run.map[c.to]!.lane || run.map[c.to]!.lane === "blockade")!.to });
      expect(currentNode(run).layer).toBe(step);
    }
    expect(currentNode(run).kind).toBe("boss");
    run = advanceBattle(run, 1000).state;
    if (run.stage.name !== "battle") throw new Error();
    const { battle, ship: before } = run.stage;
    expect(battle.outcome).toBe("won");
    const leave = () => applyAction(config, run, { type: "leaveBattle" });
    if (act === 3) {
      expect(leave).toThrow(/over/);
      break;
    }
    const next = leave();
    expect(next).toMatchObject({
      credits: run.credits, fuel: battle.fuel, ammo: battle.ammo, goods: run.goods,
      stage: { name: "bonus", ship: { ...before, hull: battle.hull } },
    });
    expect(currentNode(next).kind).toBe("start");
    run = next;
  }
  return maps;
}

it("replays 36 beta steps, keeping the ship and supplies through two new ports", () => {
  expect(journey(12)).toEqual(journey(12));
  expect(journey(13)).not.toEqual(journey(12));
});
