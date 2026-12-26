import { expect, it } from "vitest";
import { baseModule, cellsOf, type Shape } from "../game/ship";
import type { EventChoice } from "../game/event";
import { dreadnought, enemies } from "./enemies";
import { events } from "./events";
import { startingModules } from "./modules";
import { portShields } from "./modules/shields";
import { portThrusters } from "./modules/thrusters";
import { startingShips } from "./ships";

// Writes the generated catalogues in docs/content from the content files.
// `npm test` fails while they are out of date. `npm run docs` rewrites them.

function terms(choice: EventChoice): string {
  if (choice.detail) return choice.detail;
  const price = choice.fuelCost ? `${choice.fuelCost} fuel` : choice.ammoCost ? `${choice.ammoCost} ammo` :
    choice.creditCost ? `${choice.creditCost} credits` : "";
  const results = choice.outcomes.map(outcome => {
    const odds = choice.outcomes.length > 1 ? `${outcome.weight}%: ` : "";
    const gains = outcome.effects.map(effect => {
      switch (effect.kind) {
        case "fuel": case "credits": return `+${effect.amount} ${effect.kind}`;
        case "goods": return `+${effect.units} ${effect.good.name}`;
        case "repair": return `repair up to ${effect.hull} hull`;
        case "damage": return `lose ${effect.hull} hull`;
        case "charged": return "full energy next battle";
        case "battle": return `fight ${effect.enemyId}`;
        default: throw Error("Missing event description");
      }
    });
    return odds + (gains.join(", ") || "no change");
  });
  return (price ? `Pay ${price}. ` : "") + results.join(". ");
}

const generatedNote = (source: string) =>
  `<!-- Generated from ${source} by \`npm run docs\`. Edit that file, not this one. -->`;

const inlineShape = (shape: Shape) => `\`${shape.join(" / ")}\``;

const table = (header: string[], rows: (string | number)[][]) =>
  [header, header.map(() => "---"), ...rows].map((row) => `| ${row.join(" | ")} |`).join("\n");

it("keeps docs/content/ships.md in step with src/content/ships.ts", async () => {
  const ships = startingShips.map((design) =>
    [
      `## ${design.name}`,
      design.description,
      `- Hull: ${design.maxHull}\n- Ship space: ${cellsOf(design.grid).length} cells`,
      ["```text", ...design.grid, "```"].join("\n"),
    ].join("\n\n"),
  );
  const markdown = [
    "# Starting ships and reference hulls",
    generatedNote("src/content/ships.ts"),
    "Every run generates three new hulls and their deck layouts. The five ships below are fixed benchmarks for historical simulations and are no longer starting options. Each one comes with a reactor, a weapon and a cargo bay, drawn at random from the [starting modules](starting-modules.md). [Run start](../design/run-start.md) explains the pick.",
    "In a grid, `#` is a cell a module can use and `.` is empty.",
    ...ships,
  ].join("\n\n");
  await expect(`${markdown}\n`).toMatchFileSnapshot("../../docs/content/ships.md");
});

it("keeps docs/content/starting-modules.md in step with src/content/modules.ts", async () => {
  const { reactors, weapons, cargoBays } = startingModules;
  const markdown = [
    "# Starting modules",
    generatedNote("src/content/modules/"),
    "Each starting ship gets one reactor, one weapon and one cargo bay from these pools. Starting modules are slightly weaker than the modules found later in a run. The space port also sells some later modules. [Modules](modules/README.md) holds the proposals.",
    "In a shape, `#` is a cell and `.` is empty. Rows are separated by `/`.",
    "## Reactors",
    "The reactor burns fuel only in combat, and stops while stored energy is at the cap.",
    table(
      ["Reactor", "Energy per second", "Energy cap", "Energy at battle start", "Burns 1 fuel every", "Cells", "Shape"],
      reactors.map((reactor) => [
        reactor.name,
        reactor.energyPerSecond,
        reactor.energyCap,
        reactor.startingEnergy,
        `${reactor.secondsPerFuel} s`,
        cellsOf(reactor.shape).length,
        inlineShape(reactor.shape),
      ]),
    ),
    "## Weapons",
    "Starting weapons use energy from the reactor, not ammo.",
    table(
      ["Weapon", "Direct damage", "Overheat", "Cooldown", "Direct DPS", "Energy per volley", "Energy per second", "Cells", "Shape"],
      weapons.map((weapon) => [
        weapon.name,
        `${weapon.shots} × ${weapon.damage}`,
        weapon.overheat ?? 0,
        `${weapon.cooldownSeconds} s`,
        round(weapon.damage * weapon.shots / weapon.cooldownSeconds),
        weapon.energyPerShot,
        round(weapon.energyPerShot / weapon.cooldownSeconds),
        cellsOf(weapon.shape).length,
        inlineShape(weapon.shape),
      ]),
    ),
    "## Cargo bays",
    "Cargo space holds fuel, ammo and trade goods. One unit of fuel or ammo takes one unit of cargo space. Capacity is not the number of grid cells, but a bay with more cells holds more.",
    table(
      ["Cargo bay", "Capacity", "Cells", "Capacity per cell", "Shape"],
      cargoBays.map((bay) => {
        const cells = cellsOf(bay.shape).length;
        return [bay.name, bay.capacity, cells, round(bay.capacity / cells), inlineShape(bay.shape)];
      }),
    ),
  ].join("\n\n");
  await expect(`${markdown}\n`).toMatchFileSnapshot("../../docs/content/starting-modules.md");
});

it("keeps docs/content/enemies-in-game.md in step with src/content/enemies.ts", async () => {
  const entries = [...enemies, dreadnought].map((enemy) =>
    [
      `## ${enemy.name}`,
      [
        `- Challenge rating: ${enemy.challenge} of 10`,
        `- Hull: ${enemy.hull}`,
        `- Shields: ${enemy.shields ? `${enemy.shields.capacity} points, restores 1 every ${enemy.shields.restoreSeconds} s` : "none"}`,
        ...(enemy.plating ? [`- Plating: ${enemy.plating}`] : []),
        ...(enemy.evasion ? [`- Evasion: ${round(enemy.evasion * 100)}%`] : []),
        ...(enemy.note ? [`- Behaviour: ${enemy.note}`] : []),
        ...(enemy.overdrive ? [`- At half hull: ${enemy.overdrive.note}`] : []),
        `- Rewards: ${[
          `${enemy.rewards.credits} credits`,
          ...(enemy.rewards.fuel ? [`${enemy.rewards.fuel} fuel`] : []),
          ...(enemy.rewards.ammo ? [`${enemy.rewards.ammo} ammo`] : []),
          ...(enemy.rewards.goods ?? []).map(({ good, units }) => `${units} ${good.name.toLowerCase()}`),
          ...(enemy.rewards.offer
            ? [`one of ${enemy.rewards.offer.choices} ${enemy.rewards.offer.kind}(s), or nothing`]
            : []),
        ].join(", ")}`,
      ].join("\n"),
      table(
        ["Weapon", "Damage", "Shots", "Cooldown", "Also"],
        [...enemy.weapons, ...(enemy.overdrive ? [enemy.overdrive] : [])].map((weapon) => [
          weapon.name,
          weapon.damage,
          weapon.shots,
          `${weapon.cooldownSeconds} s`,
          [weapon.piercing ? "piercing" : "", weapon.overheat ? `overheat ${weapon.overheat}` : ""].filter(Boolean).join(", ") || "none",
        ]),
      ),
    ].join("\n\n"),
  );
  const markdown = [
    "# Enemies in the game",
    generatedNote("src/content/enemies.ts"),
    "Battle nodes draw from enemies of the appropriate rating. The final node always holds the Dreadnought. [Enemies](enemies.md) holds the proposals and your reviews.",
    ...entries,
  ].join("\n\n");
  await expect(`${markdown}\n`).toMatchFileSnapshot("../../docs/content/enemies-in-game.md");
});

it("keeps docs/content/events-in-game.md in step with src/content/events.ts", async () => {
  const entries = events.map((event) =>
    [
      `## ${event.name}`,
      event.situation,
      table(["Choice", "Price and odds"], event.choices.map((choice) => [choice.label, terms(choice)])),
    ].join("\n\n"),
  );
  const markdown = [
    "# Events in the game",
    generatedNote("src/content/events.ts"),
    "An event node picks one of these at random. [Events](events.md) holds the proposals and your reviews.",
    ...entries,
  ].join("\n\n");
  await expect(`${markdown}\n`).toMatchFileSnapshot("../../docs/content/events-in-game.md");
});

function round(value: number): number {
  return Math.round(value * 100) / 100;
}

it("lists both upgrades of every available shield and thruster", async () => {
  const percent = (rate: number) => `${Math.round(rate * 1000) / 10}%`;
  const rows = [...portShields, ...portThrusters].map(module => [
    module.name,
    ...[0, 1, 2].map(upgrades => {
      const current = baseModule({ module, uid: 1, upgrades });
      if (current.type === "shield") return current.emergency?.points ?? current.capacity;
      if (current.type !== "thrusters") throw Error("Expected thrusters");
      const small = current.perSmallModule;
      return small ? `${percent(small.evasion)} per one-cell module, max ${percent(small.max)}` : percent(current.evasion!);
    }),
  ]);
  const markdown = [
    "# Shield and thruster upgrades",
    generatedNote("src/content/modules/ and src/game/ship.ts"),
    "Each upgrade adds half the original bonus. Shield gains round up to whole points. Emergency bubble shows points on activation. Micro-jets count one-cell modules. Ship evasion stops at 60% even when the listed bonuses add up to more.",
    table(["Module", "Base", "First upgrade", "Second upgrade"], rows),
  ].join("\n\n");
  await expect(`${markdown}\n`).toMatchFileSnapshot("../../docs/content/upgrades.md");
});
