import { createRun } from "../game/run";
import { betaRun } from "./run";

export function starterExamples() {
  const { stage } = createRun(betaRun, 1);
  if (stage.name !== "pickShip") throw Error("Expected ship offers");
  return stage.offers.map(ship => ship.design);
}

// Keep the first appearance of each template, including later-act exclusives.
export function enemyExamples() {
  const seen = new Set<string>();
  return [betaRun, ...betaRun.laterActs ?? []].flatMap((pool, index) =>
    [...pool.enemies, pool.boss].filter(enemy => {
      if (seen.has(enemy.id)) return false;
      seen.add(enemy.id);
      return true;
    }).map(enemy => ({ enemy, act: index + 1 })));
}
