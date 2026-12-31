import type { Faction } from "../game/factions";

/** The factions the owner approved for battle (D62). Backstories and fleet studies are in docs/content/factions.md. */
export const factions: readonly Faction[] = [
  {
    id: "armrest",
    name: "Armrest Liberation Front",
    short: "Armrest",
    bonus: "Momentum",
    sentence: "Their guns reload 10% faster for every 10 seconds of the fight, up to 40%.",
    enemies: ["scrap-skiff", "ore-crawler"],
    rule: { kind: "momentum", everySeconds: 10, step: 0.1, cap: 0.4 },
  },
  {
    id: "dominion",
    name: "Unflinching Dominion",
    short: "Dominion",
    bonus: "Parade armour",
    sentence: "1 plating until half hull, then it drops and their guns reload 25% faster.",
    enemies: ["bastion-picket", "lancer-interceptor"],
    rule: { kind: "paradeArmour", plating: 1, haste: 0.25 },
  },
  {
    id: "omnigrasp",
    name: "Omnigrasp Holdings",
    short: "Omnigrasp",
    bonus: "Itemised damage",
    sentence: "Each shot that reaches your hull bills you 2 credits, up to 14 a fight.",
    enemies: ["static-wisp", "corsair-cutter"],
    rule: { kind: "itemised", credits: 2, cap: 14 },
  },
  {
    id: "long-table",
    name: "The Long Table",
    short: "Long Table",
    bonus: "Low and slow",
    sentence: "Shots past your shields add 1 Overheat and deal 1 less damage, down to 1.",
    enemies: ["cinder-moth"],
    rule: { kind: "slowCook", overheat: 1, less: 1 },
  },
];
