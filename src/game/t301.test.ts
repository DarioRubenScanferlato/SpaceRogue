import { describe, expect, it } from "vitest";
import { betaRun, scarceModules } from "../content/run";
import { createBattle, stepBattle, type BattleEvent, type BattleState, type Enemy } from "./battle";
import { fusablePairs } from "./fuse";
import { buildShip, canUpgrade, moduleOnShip, type InstalledModule, type Module, type Ship, type Weapon } from "./ship";
import { vowable } from "./deckEvents";

const echo = betaRun.port.modules.find((m) => m.id === "echo-barrel") as Weapon;
const hull = { id: "t", name: "T", description: "", maxHull: 30, grid: ["####", "####", "####"] };
const reactor = { ...betaRun.startingModules.reactors[0]!, shape: ["#"], startingEnergy: 40, energyCap: 40 };
const base: Weapon = { ...betaRun.startingModules.weapons[0]!, trait: undefined };
// Ready at once, then not again for a long while, so there is exactly one volley to copy.
const gun: Weapon = { ...base, id: "t-gun", name: "Gun", shape: ["#"], damage: 2, shots: 3, cooldownSeconds: 100,
  energyPerShot: 10, ammoPerShot: 2, openingCharge: 1, overheat: 1 };

function fit(...modules: Module[]): Ship {
  const ship = buildShip(hull, []);
  [reactor, ...modules].forEach((module, y) =>
    ship.installed.push({ module, x: 0, y, rotation: 0, uid: ship.nextUid++, upgrades: 0 } as InstalledModule));
  return ship;
}

const dummy: Enemy = { id: "d", name: "Dummy", hull: 200, challenge: 1, drawing: ["#"], rewards: { credits: 0, fuel: 0 },
  weapons: [{ name: "Claw", damage: 1, shots: 1, cooldownSeconds: 1000 }] };

/** The echo starts charged, so what holds it back is only what it has to repeat. */
function fight(ship: Ship, ammo = 20): BattleState {
  const battle = createBattle(ship, dummy, 1, { fuel: 40, ammo, goods: [] });
  for (const weapon of battle.weapons.filter((w) => w.echo)) weapon.charge = weapon.energyPerShot;
  return battle;
}

function run(state: BattleState, seconds: number) {
  const shots: Extract<BattleEvent, { type: "shot" }>[] = [];
  for (let i = 0; i < seconds * 10; i++) {
    const next = stepBattle(state);
    state = next.state;
    shots.push(...next.events.filter((e): e is Extract<BattleEvent, { type: "shot" }> => e.type === "shot" && e.by === "player"));
  }
  return { state, shots };
}

describe("Echo barrel", () => {
  it("is a rare two-cell weapon at 40 credits with no refit", () => {
    expect(echo).toMatchObject({ price: 40, shape: ["##"], cooldownSeconds: 8, energyPerShot: 12 });
    expect(scarceModules).toContain("echo-barrel");
    expect(canUpgrade(echo)).toBe(false);
  });

  it("repeats another gun's volley under its own name and pays that ammo again", () => {
    const { state, shots } = run(fight(fit(gun, echo)), 2);
    // Charged already, it answers the gun at once and the two volleys leave side by side.
    expect(shots.map((s) => [s.name, s.damage])).toEqual([
      ["Gun", 2], ["Echo barrel", 2], ["Gun", 2], ["Echo barrel", 2], ["Gun", 2], ["Echo barrel", 2],
    ]);
    expect(state.ammo).toBe(16);
    expect(state.enemy.heat).toBeGreaterThan(0);
  });

  it("waits, charged, until something else has fired", () => {
    const { state, shots } = run(fight(fit(echo)), 5);
    expect(shots).toEqual([]);
    const barrel = state.weapons[0]!;
    expect(barrel.charge).toBe(barrel.energyPerShot);
  });

  it("fires with exactly the ammo, and not with one less", () => {
    expect(run(fight(fit(gun, echo), 4), 2).shots).toHaveLength(6);
    const short = run(fight(fit(gun, echo), 3), 2);
    expect(short.shots.map((s) => s.name)).toEqual(["Gun", "Gun", "Gun"]);
    expect(short.state.ammo).toBe(1);
  });

  it("can repeat the same volley again once it has recharged", () => {
    const { shots, state } = run(fight(fit(gun, echo)), 14);
    expect(shots.filter((s) => s.name === "Echo barrel")).toHaveLength(6);
    expect(state.lastVolley!.from).toBe("Gun");
  });

  it("can't be fused or take the vow", () => {
    const ship = fit(gun, echo);
    expect(fusablePairs(ship)).toEqual([]);
    expect(vowable(ship, { fuel: 0, ammo: 0, droneUnits: 0, goods: [] } as never)).not.toContain(3);
    expect(moduleOnShip(ship, ship.installed[2]!)).toMatchObject({ echo: true, damage: 0 });
  });
});
