import { expect, it } from "vitest";
import { applyAction, createRun } from "../game/run";
import { runConfig } from "./runConfig";
import { tutorialSeed } from "./tutorial";

it("keeps the recommended tutorial route playable as the generator changes", () => {
  let run = createRun(runConfig, tutorialSeed);
  if (run.stage.name !== "pickShip") throw new Error();
  const ship = run.stage.offers[0]!;
  expect(ship.design.name).toBe("Quoin of Charter");
  run = applyAction(runConfig, run, { type: "pickShip", designId: ship.design.id });
  if (run.stage.name !== "bonus") throw new Error();
  expect(run.stage.bonuses[0]?.kind).toBe("maxHull");
  run = applyAction(runConfig, run, { type: "takeBonus", index: 0 });
  run = applyAction(runConfig, run, { type: "buyModule", index: 2 });
  if (run.stage.name !== "port") throw new Error();
  expect(run.stage.ship.installed.map(part => part.module.name)).toContain("Vector jets");
  run = applyAction(runConfig, run, { type: "undock" });
  run = applyAction(runConfig, run, { type: "travel", to: "1-0" });
  if (run.stage.name !== "battle") throw new Error();
  const gun = run.stage.battle.weapons[0]!;
  expect(gun.allocation).toBeGreaterThan(0);
  expect(() => applyAction(runConfig, run, { type: "allocate", uid: gun.uid, energyPerSecond: 0 })).not.toThrow();
});
