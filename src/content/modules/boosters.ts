import type { Booster } from "../../game/ship";

export const boosters: readonly Booster[] = [
  { type: "booster", id: "punch-die", name: "Punch die", shape: ["#"], price: 18,
    boost: { kind: "punch", damage: 1 } },
  { type: "booster", id: "long-cycle-governor", name: "Long-cycle governor", shape: ["##"], price: 24,
    boost: { kind: "governor", threshold: 5, seconds: 1, start: 0.1 } },
  { type: "booster", id: "salvage-breech", name: "Salvage breech", shape: ["##"], price: 21,
    boost: { kind: "salvage", every: 3 } },
  { type: "booster", id: "siege-cradle", name: "Siege cradle", shape: ["##"], price: 32,
    boost: { kind: "siege", threshold: 5, damage: 2, discount: 2 } },
  { type: "booster", id: "field-spacer", name: "Field spacer", shape: ["#"], price: 20,
    boost: { kind: "spacer", capacity: 2 } },
  { type: "booster", id: "fast-fuse", name: "Fast fuse", shape: ["##"], price: 22,
    boost: { kind: "fuse", progress: 0.5 } },
  { type: "booster", id: "vector-vanes", name: "Vector vanes", shape: ["##"], price: 19,
    boost: { kind: "vanes", evasion: 0.05, limit: 0.1 } },
  { type: "booster", id: "copper-braid", name: "Copper braid", shape: ["##"], price: 25,
    boost: { kind: "braid", gun: 1, shield: 0.5 } },
  { type: "booster", id: "slipstream-coil", name: "Slipstream coil", shape: ["##", ".#"], price: 26,
    boost: { kind: "coil", discount: 0.5, progress: 0.25, seconds: 1 } },
];
