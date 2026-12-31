import { expect, it } from "vitest";
import { perks } from "./perks";
import { baseModule, canUpgrade, cellsOf, type Shape } from "../game/ship";
import type { EventChoice } from "../game/event";
import { betaRun } from "./run";
import { courierEvents, escortEvent, events, lastingEvents, upgradeEvent } from "./events";
import { startingModules } from "./modules";
import { describeEffect, moduleNotes, moduleStats } from "../scenes/stats";
import { enemyExamples } from "./wikiFleet";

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
        case "module": return effect.pool === "weapon" ? "non-starter weapon" : "later thruster, shield or utility";
        case "tuning": return describeEffect(effect);
        case "delivery": return `carry ${effect.space} crates for ${effect.payout} credits at the next shop`;
        case "ammo": return `up to ${effect.amount} ammo`;
        case "fuel": case "credits": return `+${effect.amount} ${effect.kind}`;
        case "goods": return `+${effect.units} ${effect.good.name}`;
        case "repair": return `repair up to ${effect.hull} hull`;
        case "damage": return `lose ${effect.hull} hull`;
        case "charged": return "full energy next battle";
        case "battle": return `fight ${effect.enemyId}`;
        case "passenger": return effect.mod ? `${effect.payout} credits and a ship mod on reaching the marked stop (${effect.space} cargo)`
          : `${effect.advance} credits now, ${effect.payout} on arrival (${effect.space} cargo)`;
        case "trade": return effect.stock === "module" ? "one refitted module at list price" : "two ship mods at list price";
        case "cutModule": return "a common or uncommon module";
        case "refit": return `upgrade one module for ${effect.units} ${effect.good.name.toLowerCase()}`;
        case "cabins": return effect.guarded ? "win a fight for a ship mod" : "a ship mod";
        case "rescue": return "fight beside them; if they survive the win they escort you until the next act";
        case "perk": return "one of the [station upgrades](ship-upgrades.md) you don't have, shown first";
        default: throw Error("Missing event description");
      }
    });
    return odds + (gains.join(", ") || "no change");
  });
  return (choice.cargoRequired ? `Needs ${choice.cargoRequired} cargo. ` : "") + (price ? `Pay ${price}. ` : "") + results.join(". ");
}

const generatedNote = (source: string) =>
  `<!-- Generated from ${source} by \`npm run docs\`. Edit that file, not this one. -->`;

const inlineShape = (shape: Shape) => `\`${shape.join(" / ")}\``;

const table = (header: string[], rows: (string | number)[][]) =>
  [header, header.map(() => "---"), ...rows].map((row) => `| ${row.join(" | ")} |`).join("\n");

it("keeps docs/content/ships.md in step with the starting ship generator", async () => {
  const markdown = [
    "# Starting ships",
    generatedNote("src/content/docs.test.ts"),
    "Each run seed generates three different offers. The seed fixes their names, appearance, decks, hull health and starting equipment; the same seed reproduces the same choices. [Run start](../design/run-start.md) explains the pick.",
    "## Hull and space",
    "The generator draws one compact, one medium and one spacious deck and shuffles their order. Their targets are 14–16, 17–20 and 21–24 cells respectively, and a deck can land one cell either side of its target within that range. Compact ships have more base hull health and spacious ships less; the hull shape also affects the result. Ship mods can adjust the final health.",
    "## Deck layout",
    "Starters wear grey, white, beige or dark grey primer and have a single engine; colour, wings and hardware come from station rewards. Cells are centred on the hull's axis, narrow where it narrows and stay between the engine and the cockpit, with room for future expansion. The generator retries hulls that cannot fit the starting equipment or leave enough expansion space. Some hulls have separate weapon-only wing bays; other decks may reserve empty edge cells for weapons or thrusters. The remaining cells accept any module that fits.",
    "## Starting equipment",
    "Each offer independently draws a reactor, weapon and cargo bay from the [starting modules](starting-modules.md), and fits them on its deck. Offers can share a module. Each also receives a different compatible ship mod if one fits alongside the starting fuel. The mod is chosen from the shop's pool; some combinations get extra hull to compensate for weaker starting synergy.",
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
  const entries = enemyExamples().map(({ enemy, act }) =>
    [
      `## ${enemy.name}`,
      [
        `- First appearance: Act ${act}`,
        `- Challenge rating: ${enemy.challenge} of 10`,
        `- Hull: ${enemy.hull}`,
        `- Shields: ${enemy.shields ? `${enemy.shields.capacity} maximum, starts empty, restores 1 every ${enemy.shields.restoreSeconds} s at 1 energy/s` : "none"}`,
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
            ? enemy.rewards.offer.chance !== undefined
              ? [`${enemy.rewards.offer.chance * 100}% chance of one of ${enemy.rewards.offer.ids?.join(", ")}`]
              : enemy.rewards.offer.kind === "item"
                ? [enemy.rewards.offer.choices === 1 ? "one optional ship mod" : `one of ${enemy.rewards.offer.choices} ship mods, or nothing`]
                : [`one optional module`]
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
    "Battle nodes draw from enemies of the appropriate rating. Each template shows its first available act and base stats. Seeded variants and later acts can change them. Ordinary victories also offer three choices including credits. Station guards do not pay ordinary rewards. A lane can end in a battle or a station. [Enemies](enemies.md) holds the proposals and your reviews.",
    ...entries,
  ].join("\n\n");
  await expect(`${markdown}\n`).toMatchFileSnapshot("../../docs/content/enemies-in-game.md");
});

it("keeps docs/content/events-in-game.md in step with src/content/events.ts", async () => {
  const entries = [...events, ...courierEvents, ...lastingEvents, escortEvent, upgradeEvent].map((event) =>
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

it("keeps docs/content/ship-upgrades.md in step with src/content/perks.ts", async () => {
  const hardware = { mount: "Gun mounts", wing: "Armoured wings", drive: "Drive assembly" };
  const markdown = [
    "# Station upgrades",
    generatedNote("src/content/perks.ts"),
    "Ship parts, offered with the three station modules before Acts 2 and 3: one part each of three types, never one the ship has. Each takes no deck space, and stays until another part of its type replaces it.",
    table(["Upgrade", "What it does", "Component"], perks.map(perk => [perk.name, perk.description, hardware[perk.fitting]])),
  ].join("\n\n");
  await expect(`${markdown}\n`).toMatchFileSnapshot("../../docs/content/ship-upgrades.md");
});

it("lists both forms of every upgradeable module", async () => {
  const stock = [...startingModules.reactors, ...startingModules.weapons, ...startingModules.cargoBays, ...betaRun.port.modules];
  const rows = stock.filter(canUpgrade).map(module => [
    module.name,
    ...[0, 1, 2].map(upgrades => {
      const current = baseModule({ module, uid: 1, upgrades });
      const stats = moduleStats(current).filter(stat => stat.label !== "Grid cells").map(stat => stat.label + " " + stat.text);
      if (current.type === "weapon") stats.push(current.energyPerShot ? `${current.energyPerShot} energy/volley` : `${current.ammoPerShot} ammo/volley`);
      return [upgrades ? `**${current.name}**` : "", ...stats, moduleNotes(current)].filter(Boolean).join(" · ");
    }),
  ]);
  const markdown = [
    "# Module upgrades",
    generatedNote("src/content/modules/upgrades.ts"),
    "Both steps keep the same footprint and sell price. Stats exclude neighbouring modules and ship mods. Evasion caps at 60%.",
    table(["Module", "Stock", "First upgrade", "Second upgrade"], rows),
  ].join("\n\n");
  await expect(`${markdown}\n`).toMatchFileSnapshot("../../docs/content/upgrades.md");
});
