/**
 * Everything the game holds, read from the content itself, and where the owner's rating of each thing is kept (T271).
 * A thing with an "In game" proposal keeps its rating there. The rest go in a hand-written file that `npm run docs`
 * never writes. Rating something changes no content.
 */
import { consumables } from "../../../src/content/consumables.ts";
import { startingModules } from "../../../src/content/modules/index.ts";
import { perks } from "../../../src/content/perks.ts";
import { betaRun } from "../../../src/content/run.ts";
import { enemyExamples } from "../../../src/content/wikiFleet.ts";
import { formAt } from "../../../src/content/modules/upgrades.ts";
import { canUpgrade, type Module } from "../../../src/game/ship.ts";
import { supportFleet } from "../../../src/game/support.ts";
import { generateEnemy } from "../../../src/game/variants.ts";
import { describeEffect, moduleNotes, moduleStats } from "../../../src/scenes/stats.ts";
import { describeSupply } from "../../../src/scenes/supplies.ts";
import { parseEntries, removeEntry, type Entry } from "./wiki.ts";

export const ratingsPath = "docs/content/in-game-ratings.md";

export const contentKinds = [
  "Module", "Ship mod", "Consumable", "Station upgrade", "Enemy", "Faction", "Boss", "Event", "Bonus", "Trade good",
] as const;
export type ContentKind = (typeof contentKinds)[number];

export interface InGameItem {
  kind: ContentKind;
  name: string;
  /** What the game does with it, in a sentence or two. */
  about: string;
  /** The page its picture is registered under, when it has one. */
  picture?: string;
}

const typeNames: Record<Module["type"], [string, string]> = {
  weapon: ["Weapon", "weapons"], reactor: ["Reactor", "reactors"], shield: ["Shield", "shields"],
  thrusters: ["Thrusters", "thrusters"], cargoBay: ["Cargo bay", "cargo-bays"], utility: ["Utility", "utilities"],
  dronePort: ["Drone port", "drone-ports"], booster: ["Upgrade module", "upgrade-modules"],
};

function moduleItem(module: Module, where: string): InGameItem {
  const stats = moduleStats(module).map(stat => `${stat.label} ${stat.text}`).join(", ");
  const refits = canUpgrade(module) ? ` Upgrades: ${formAt(module, 1).name}, ${formAt(module, 2).name}.` : "";
  const notes = moduleNotes(module);
  const [type, page] = typeNames[module.type];
  return {
    kind: "Module", name: module.name, picture: `docs/content/modules/${page}.md`,
    about: `${type}, ${where}. ${stats}.${notes ? " " + notes.replace(/\.?$/, ".") : ""}${refits}`,
  };
}

function bonuses(): InGameItem[] {
  const { bonus, stationModules } = betaRun.port;
  const heirloom = bonus.special?.heirloom;
  const port = (name: string, about: string): InGameItem => ({ kind: "Bonus", name, about: `First port bonus. ${about}` });
  const reward = (name: string, about: string): InGameItem => ({ kind: "Bonus", name, about: `Offered after winning a fight. ${about}` });
  return [
    port("Free module", "One module from the port's stock."),
    port("Free ship mod", "One ship mod."),
    port("Free upgrade", "Upgrade one module at no cost before leaving the port."),
    port("Credits", `+${bonus.credits} credits.`),
    port("Reinforced hull", `+${bonus.maxHull} maximum hull for the run.`),
    port("Grid extension", `${bonus.cells} more cells of ship space, placed by you.`),
    port("Hull refit", `${bonus.cells} more cells on blisters the yard adds to the hull. Sometimes replaces the grid extension.`),
    port("Trade goods", `${bonus.goods.units} ${bonus.goods.good.name.toLowerCase()}, to sell at a shop.`),
    port("Extra fuel", `+${bonus.fuel} fuel.`),
    port("Blueprint", "Unlocks one module to buy later."),
    port("Bounty contract", `${bonus.bounty} credits for beating a named enemy.`),
    ...(heirloom ? [
      port("Glass gunner", "The starting weapon deals double damage. Maximum hull is cut by a third."),
      { ...port("Heirloom gun", moduleItem(heirloom, "only from this bonus").about),
        picture: "docs/content/modules/weapons.md" },
    ] : []),
    reward("Fight repair", "Repairs hull. Harder enemies repair more."),
    reward("Fight fuel", "Fuel. Harder enemies give more."),
    reward("Fight ammo", "Ammo. Harder enemies give more."),
    reward("Fight credits", "Credits. Harder enemies give more."),
    ...(stationModules.length ? [{
      kind: "Bonus" as const, name: "Station clear repair",
      about: `Clearing a station before Acts 2 and 3 repairs ${Math.round((betaRun.transitionRepair ?? 0) * 100)}% of the missing hull.`,
    }] : []),
  ];
}

function enemyItems(): InGameItem[] {
  const bosses = new Set([betaRun, ...betaRun.laterActs ?? []].map(act => act.boss.id));
  const listed = enemyExamples().map(({ enemy, act }): InGameItem => ({
    kind: bosses.has(enemy.id) ? "Boss" : "Enemy", name: enemy.name, picture: "docs/content/enemies.md",
    about: `Act ${act}. ${enemy.hull} hull. Guns: ${enemy.weapons.map(gun => gun.name).join(", ")}.` +
      (enemy.note ? ` ${enemy.note}` : ""),
  }));
  const lead = generateEnemy(betaRun.enemies.find(enemy => enemy.id === "scrap-skiff")!, 216);
  const support = (["repair", "jammer"] as const).map((role): InGameItem => {
    const [, ship] = supportFleet(lead, role);
    return { kind: "Enemy", name: ship.name, picture: "docs/content/enemies.md", about: ship.note ?? "Support ship." };
  });
  const factions = (betaRun.factions ?? []).map((faction): InGameItem => ({
    kind: "Faction", name: faction.name, picture: "docs/content/factions.md", about: `${faction.bonus}. ${faction.sentence}`,
  }));
  return [...listed.filter(item => item.kind === "Enemy"), ...support, ...factions, ...listed.filter(item => item.kind === "Boss")];
}

/** Everything in the game, grouped by kind in the order of `contentKinds`. */
export function inGameContent(): InGameItem[] {
  const { reactors, weapons, cargoBays } = startingModules;
  const starting = [...reactors, ...weapons, ...cargoBays, ...(betaRun.startingModules.plasma ? [betaRun.startingModules.plasma] : [])];
  const seen = new Set<string>();
  const modules = [
    ...starting.map(module => moduleItem(module, "starting")),
    ...betaRun.port.modules.map(module => moduleItem(module, "sold in shops")),
    ...betaRun.port.stationModules.map(module => moduleItem(module, "offered after a station")),
  ].filter(item => !seen.has(item.name) && !!seen.add(item.name));
  const events = [betaRun, ...betaRun.laterActs ?? []].flatMap(act => act.events)
    .filter(event => !seen.has("event:" + event.id) && !!seen.add("event:" + event.id));
  return [
    ...modules,
    ...betaRun.port.items.map((item): InGameItem => ({
      kind: "Ship mod", name: item.name, picture: "docs/content/items.md",
      about: `${item.rewardOnly ? "Only as a reward." : `${item.price} credits.`} ${item.effects.map(describeEffect).join(". ")}.`,
    })),
    ...consumables.map((item): InGameItem => ({
      kind: "Consumable", name: item.name, picture: "docs/content/items.md",
      about: `${item.price} credits, ${item.size} cargo. ${describeSupply(item)}`,
    })),
    ...perks.map((perk): InGameItem => ({ kind: "Station upgrade", name: perk.name, about: perk.description })),
    ...enemyItems(),
    ...events.map((event): InGameItem => ({
      kind: "Event", name: event.name, picture: "docs/content/events.md",
      about: `${event.situation} Choices: ${event.choices.map(choice => choice.label).join(" · ")}.`,
    })),
    ...bonuses(),
    ...betaRun.port.tradeGoods.map((good): InGameItem => ({
      kind: "Trade good", name: good.name, picture: "docs/content/trade-goods.md",
      about: `Bought and sold in shops. A shop with normal supply charges ${good.prices.normal.charges} credits a unit and pays ${good.prices.normal.pays}.`,
    })),
  ];
}

/** The hand-written catalogues that may already hold an "In game" entry for a thing of this kind. */
function cataloguesFor(kind: ContentKind, paths: Iterable<string>): string[] {
  const named: Partial<Record<ContentKind, string[]>> = {
    "Ship mod": ["items"], Consumable: ["items"], Enemy: ["enemies"], Faction: ["factions"], Boss: ["bosses", "enemies"],
    Event: ["events"], Bonus: ["bonuses"], "Trade good": ["trade-goods"],
  };
  if (kind === "Module") return [...paths].filter(path => /^docs\/content\/modules\/(?!README)[\w-]+\.md$/.test(path));
  return (named[kind] ?? []).map(page => `docs/content/${page}.md`);
}

export interface RatedItem extends InGameItem {
  /** The file its rating is kept in, and the heading it has or will have there. */
  source: string;
  heading: string;
  entry?: Entry;
}

export function ratedContent(files: ReadonlyMap<string, { text: string }>, items = inGameContent()): RatedItem[] {
  const parsed = new Map<string, Entry[]>();
  const entries = (path: string) => {
    if (!parsed.has(path)) parsed.set(path, parseEntries(files.get(path)?.text ?? ""));
    return parsed.get(path)!;
  };
  const shared = new Set(items.map(item => item.name).filter((name, i, all) => all.indexOf(name) !== i));
  return items.map(item => {
    for (const source of cataloguesFor(item.kind, files.keys())) {
      const entry = entries(source).find(candidate => candidate.name === item.name && candidate.status.startsWith("In game"));
      if (entry) return { ...item, source, heading: item.name, entry };
    }
    // Two kinds can share a name; the ratings file needs one heading each.
    const heading = shared.has(item.name) ? `${item.name} (${item.kind.toLowerCase()})` : item.name;
    return { ...item, source: ratingsPath, heading, entry: entries(ratingsPath).find(candidate => candidate.name === heading) };
  });
}

/**
 * Applies the owner's change to the ratings file. A thing gets its entry with the first thing said about it, and
 * loses it once it has no rating, flag or comment, so the file holds only what was said.
 */
export function editRating(markdown: string, heading: string, kind: string, edit: (text: string) => string): string {
  const known = parseEntries(markdown).some(entry => entry.name === heading);
  const next = edit(known ? markdown
    : `${markdown.trimEnd()}\n\n### ${heading}\n\n- Status: In game\n- Kind: ${kind}\n\n> **Owner comment:** _none yet_\n`);
  const entry = parseEntries(next).find(candidate => candidate.name === heading)!;
  return entry.rating || entry.flags.length || entry.comment || entry.review ? next : removeEntry(next, heading);
}

export interface InGameView {
  kind: string;
  filter: string;
  order: string;
  search: string;
}

export function pickContent(all: readonly RatedItem[], { kind, filter, order, search }: InGameView): RatedItem[] {
  const needle = search.toLowerCase();
  const matches = all.filter(({ entry, ...item }) =>
    (kind === "all" || item.kind === kind) &&
    (filter === "all" ||
      (filter === "unrated" && !entry?.rating) ||
      (filter === "rated" && !!entry?.rating) ||
      (filter === "low" && !!entry?.rating && entry.rating <= 2) ||
      (filter === "commented" && !!entry?.comment) ||
      !!entry?.flags.some(flag => flag === filter)) &&
    `${item.name} ${item.about}`.toLowerCase().includes(needle));
  if (order === "low") matches.sort((a, b) => (a.entry?.rating ?? 6) - (b.entry?.rating ?? 6));
  if (order === "high") matches.sort((a, b) => (b.entry?.rating ?? 0) - (a.entry?.rating ?? 0));
  return matches;
}
