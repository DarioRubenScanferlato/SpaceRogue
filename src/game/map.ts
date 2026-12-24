import type { Rng } from "./rng";

export type EncounterKind = "battle" | "event" | "shop" | "rest";
export type NodeKind = "start" | EncounterKind | "boss";

export interface Connection {
  to: string;
  fuelCost: number;
}

export interface MapNode {
  id: string;
  kind: NodeKind;
  /** Distance from the start. Connections always lead to the next layer. */
  layer: number;
  connections: Connection[];
}

export type RunMap = Record<string, MapNode>;

export interface Range {
  min: number;
  max: number;
}

export interface MapConfig {
  /** Layers between the start and the boss. */
  encounterLayers: number;
  nodesPerLayer: Range;
  fuelCost: Range;
  /** Repeat a kind to make it more common. */
  encounterKinds: readonly [EncounterKind, ...EncounterKind[]];
}

export function generateMap(config: MapConfig, rng: Rng): RunMap {
  const layers = [createLayer(0, ["start"])];
  for (let layer = 1; layer <= config.encounterLayers; layer++) {
    const size = rng.int(config.nodesPerLayer.min, config.nodesPerLayer.max);
    const kinds = Array.from({ length: size }, () => rng.pick(config.encounterKinds));
    layers.push(createLayer(layer, kinds));
  }
  layers.push(createLayer(config.encounterLayers + 1, ["boss"]));

  layers.forEach((from, index) => {
    const to = layers[index + 1];
    if (to) connectLayers(from, to, config.fuelCost, rng);
  });

  return Object.fromEntries(layers.flat().map((node) => [node.id, node]));
}

function createLayer(layer: number, kinds: NodeKind[]): MapNode[] {
  return kinds.map((kind, index) => ({ id: `${layer}-${index}`, kind, layer, connections: [] }));
}

/**
 * Walks both layers from first to last node, connecting each pair on the way.
 * Every node ends up connected and no two connections cross.
 */
function connectLayers(from: MapNode[], to: MapNode[], fuelCost: Range, rng: Rng): void {
  let fromIndex = 0;
  let toIndex = 0;
  for (;;) {
    const source = from[fromIndex];
    const target = to[toIndex];
    if (!source || !target) return;
    source.connections.push({ to: target.id, fuelCost: rng.int(fuelCost.min, fuelCost.max) });

    const canAdvanceFrom = fromIndex < from.length - 1;
    const canAdvanceTo = toIndex < to.length - 1;
    if (!canAdvanceFrom && !canAdvanceTo) return;
    if (canAdvanceFrom && canAdvanceTo) {
      const step = rng.pick(["from", "to", "both"]);
      if (step !== "to") fromIndex++;
      if (step !== "from") toIndex++;
    } else if (canAdvanceFrom) {
      fromIndex++;
    } else {
      toIndex++;
    }
  }
}
