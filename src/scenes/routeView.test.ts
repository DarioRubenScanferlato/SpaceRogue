import { describe, expect, it } from "vitest";
import { betaRun } from "../content/run";
import { applyAction, createRun, manifests, scannedNodes, type RunState } from "../game/run";
import { canViewMap, routePreview } from "./routeView";

const picked = () => {
  const run = createRun(betaRun, 1);
  if (run.stage.name !== "pickShip") throw new Error("expected the ship pick");
  return { run, port: applyAction(betaRun, run, { type: "pickShip", designId: run.stage.offers[0]!.design.id }) };
};

describe("looking at the route (T251)", () => {
  it("is available at a port, but not before a ship or after a win", () => {
    const { run, port } = picked();
    expect(canViewMap(run)).toBe(false);
    expect(canViewMap(port)).toBe(true);
    expect(canViewMap({ ...port, stage: { name: "victory", ship: (port.stage as unknown as { ship: never }).ship } })).toBe(false);
  });

  it("is closed during a fight and after a loss, and open over a fight's rewards", () => {
    const { port } = picked();
    const fight = (outcome?: string) => ({ ...port, stage: { name: "battle", battle: { outcome } } }) as unknown as RunState;
    expect(canViewMap(fight())).toBe(false);
    expect(canViewMap(fight("lost"))).toBe(false);
    expect(canViewMap(fight("won"))).toBe(true);
  });

  it("shows the fuel left after a fight", () => {
    const { port } = picked();
    const stage = { name: "battle", ship: (port.stage as unknown as { ship: never }).ship, battle: { outcome: "won", fuel: 7 } };
    expect(routePreview({ ...port, stage } as unknown as RunState).fuel).toBe(7);
  });

  it("previews without changing the run", () => {
    const { port } = picked();
    const before = JSON.stringify(port);
    const view = routePreview(port);
    expect(view.stage.name).toBe("travel");
    manifests(betaRun.port, view);
    scannedNodes(view);
    expect(JSON.stringify(port)).toBe(before);
  });
});
