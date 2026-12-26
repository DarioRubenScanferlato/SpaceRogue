import type { ShipDesign } from "../game/ship";

/** Fixed benchmarks for reproducing historical balance reports. Never used to draw offers. */
export const startingShips: readonly [ShipDesign, ...ShipDesign[]] = [
  {
    id: "bulwark",
    name: "Bulwark",
    description: "Thick armour on a cramped frame.",
    maxHull: 30,
    grid: [
      ".####.",
      "######",
      ".####.",
    ],
  },
  {
    id: "pathfinder",
    name: "Pathfinder",
    description: "Middling armour and room to grow.",
    maxHull: 22,
    grid: [
      "..##..",
      "######",
      "######",
      "..##..",
    ],
  },
  {
    id: "hauler",
    name: "Hauler",
    description: "Thin plating around a roomy frame.",
    maxHull: 15,
    grid: [
      "######",
      "######",
      "######",
      "######",
    ],
  },
  {
    id: "kestrel", name: "Kestrel",
    description: "A broad lower deck under stout armour.",
    maxHull: 26, grid: [".####.", "######", "#####."],
  },
  {
    id: "manta", name: "Manta",
    description: "Wide wings around two long decks.",
    maxHull: 18, grid: ["##..##", "######", "######", "##..##"],
  },
];
