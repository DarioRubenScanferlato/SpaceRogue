import { expect, it } from "vitest";
import { betaRun } from "../content/run";
import { applyAction, createRun } from "./run";

const acts = [betaRun, ...betaRun.laterActs!];

/** The names an ordinary fight can draw on each third of an act's jumps. */
const pools = (act: number) => [1, 6, 11].map(jump => acts[act]!.enemies
  .filter(enemy => enemy.challenge === acts[act]!.fightRatings[jump - 1]).map(enemy => enemy.id).sort());

it("puts each later act's enemies in thirds of the jumps, weakest first (D37)", () => {
  expect(acts.map(a => a.fightRatings.join(""))).toEqual(["111111122222222", "444445555566666", "777778888899999"]);
  expect(pools(1)).toEqual([["cinder-moth", "ore-crawler", "scrap-skiff"], ["bastion-picket", "static-wisp"],
    ["corsair-cutter", "corsair-support", "lancer-interceptor"]]);
  expect(pools(2)).toEqual([["cinder-moth", "scrap-skiff"], ["bastion-picket", "ore-crawler", "static-wisp"],
    ["corsair-cutter", "lancer-interceptor"]]);
});

it("keeps elites apart from ordinary ratings", () => {
  for (const act of acts) {
    expect(act.fightRatings).not.toContain(act.eliteRating);
    expect(act.enemies.filter(e => e.challenge === act.eliteRating).map(e => e.id).sort())
      .toEqual(["pyre-carrier", "wooden-frigate"]);
  }
});

it("draws each jump's fight from its rating on seeded Act 2 and 3 maps", () => {
  for (const act of [1, 2]) for (let seed = 1; seed <= 20; seed++) {
    // The first map uses the run's base config, so a later act's pool can stand in for it.
    const config = { ...betaRun, ...acts[act] };
    let run = createRun(config, seed);
    if (run.stage.name !== "pickShip") throw new Error();
    run = applyAction(config, run, { type: "pickShip", designId: run.stage.offers[0]!.design.id });
    const fights = Object.values(run.map).filter(node => node.kind === "battle");
    expect(fights.length).toBeGreaterThan(0);
    for (const node of fights) {
      const enemy = config.enemies.find(e => e.id === node.encounter)!;
      expect(enemy.challenge).toBe(node.elite ? config.eliteRating : config.fightRatings[node.layer - 1]);
    }
  }
});
