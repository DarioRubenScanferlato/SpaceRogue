import type { RunConfig } from "../game/run";

export const startingShips: RunConfig["startingShips"] = [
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
];
