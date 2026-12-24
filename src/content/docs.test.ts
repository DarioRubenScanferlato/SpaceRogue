import { expect, it } from "vitest";
import { cellsOf, type Shape } from "../game/ship";
import { startingModules } from "./modules";
import { startingShips } from "./ships";

// Writes docs/content/ships.md and docs/content/starting-modules.md from the content files.
// `npm test` fails while they are out of date. `npm run docs` rewrites them.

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
    "# Starting ships",
    generatedNote("src/content/ships.ts"),
    "The run starts with a pick between these ships. Each one comes with a reactor, a weapon and a cargo bay, drawn at random from the [starting modules](starting-modules.md). [Run start](../design/run-start.md) explains the pick.",
    "In a grid, `#` is a cell a module can use and `.` is empty.",
    ...ships,
  ].join("\n\n");
  await expect(`${markdown}\n`).toMatchFileSnapshot("../../docs/content/ships.md");
});

it("keeps docs/content/starting-modules.md in step with src/content/modules.ts", async () => {
  const { reactors, weapons, cargoBays } = startingModules;
  const markdown = [
    "# Starting modules",
    generatedNote("src/content/modules.ts"),
    "Each starting ship gets one reactor, one weapon and one cargo bay from these pools. Starting modules are slightly weaker than the modules found later in a run. Other module types and the later modules aren't in the game yet. [Modules](modules.md) holds the proposals.",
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
      ["Weapon", "Damage", "Cooldown", "Damage per second", "Energy per shot", "Energy per second", "Cells", "Shape"],
      weapons.map((weapon) => [
        weapon.name,
        weapon.damage,
        `${weapon.cooldownSeconds} s`,
        round(weapon.damage / weapon.cooldownSeconds),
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

function round(value: number): number {
  return Math.round(value * 100) / 100;
}
