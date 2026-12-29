import type { Consumable } from "../game/ship";

export function describeSupply(item: Consumable): string {
  switch (item.id) {
    case "exit-interview": return "Mark an enemy module. Win to take it as cargo instead of base credits.";
    case "patch-kit": return `Use on the map in Ship → Cargo to restore up to ${item.hull} hull.`;
    case "phoenix-foam": return `Repair up to ${item.hull} hull. Gain ${item.stacks} Overheat.`;
    case "cold-snap": return `Remove up to ${item.stacks} Overheat. Reactors stop producing for ${item.seconds}s.`;
    case "decoy-crate": return `Spend one trade good to divert the entire next enemy volley.`;
    case "pressure-valve": return `Convert up to ${item.points} shield points into ${item.energy} stored energy each.`;
    case "flask": return "Fill every reactor’s energy store.";
    case "chaff": return `The next ${item.shots} enemy shots miss. Each shot in a volley counts.`;
    case "thermite": return `Plant ${item.stacks} Overheat directly on the enemy hull through shields.`;
    case "primer": return "Restore every shield to full strength.";
  }
}
