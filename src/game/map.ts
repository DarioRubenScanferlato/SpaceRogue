import { Rng } from "./rng";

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
  /** What waits here: an enemy's id at a battle, an event's id at an event. Chosen when the run starts. */
  encounter?: string;
  enemySeed?: number;
  shopSeed?: number;
  /** Visible even without a sensor. */
  elite?: boolean;
  lane?: Lane;
  connections: Connection[];
}

export type RunMap = Record<string, MapNode>;

export interface Range {
  min: number;
  max: number;
}

export interface MapConfig {
  stationRoutes?: boolean;
  /** Inclusive jump ranges in which every path must visit a rest stop. */
  restWindows?: readonly (readonly [number, number])[];
  proceduralEnemies?: boolean;
  /** Layers between the start and the boss. */
  encounterLayers: number;
  nodesPerLayer: Range;
  fuelCost: Range;
  /** Repeat a kind to make it more common. */
  encounterKinds: readonly [EncounterKind, ...EncounterKind[]];
}

export const laneStart = (config: MapConfig) => Math.floor((config.encounterLayers + 1) / 2);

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

  // Keep the original route draw so changing the exits never rerolls starting ships.
  // Build the fork on a separate stream and keep only the shared approach.
  if (config.stationRoutes && config.encounterLayers >= 5) {
    const fork = laneStart(config);
    layers.splice(fork - 1);
    stationRoutes(layers, config, new Rng(rng.state ^ 0x157));
  }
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

export function restDue(config: MapConfig, layer: number, lastRest: number): boolean {
  return config.encounterKinds.includes("rest") &&
    !!config.restWindows?.some(([first, last]) => layer === last && lastRest < first);
}

/** After elites are placed, retain the original draw wherever the route permits.
 * At a merge the longest forced run and any preceding service both matter.
 * Backtrack if the next elite or a merge makes the current choice impossible. */
export function paceEncounters(map: RunMap, config: MapConfig, rng: Rng): void {
  const service = (kind: NodeKind) => kind === "shop" || kind === "rest";
  const stops = config.encounterKinds.filter(service);
  const encounters = config.encounterKinds.filter(kind => !service(kind));
  if (!stops.length || !encounters.length) return;
  const nodes = Object.values(map).filter(n => n.kind !== "start" && n.kind !== "boss");
  const parents = new Map<string, MapNode[]>();
  for (const node of nodes) {
    for (const { to } of node.connections) {
      const incoming = parents.get(to) ?? [];
      incoming.push(node);
      parents.set(to, incoming);
    }
  }
  const streak = new Map<string, number>();
  const lastRest = new Map<string, number>();
  const recovery = stops.includes("rest") ? config.restWindows : undefined;
  const draw = (pool: EncounterKind[]) => pool[rng.int(0, pool.length - 1)]!;
  // Give displaced shops a later slot before applying the normal spacing rules.
  // Use a separate stream so selecting slots does not change the encounter draws.
  const relocated = new Set<MapNode>();
  const slots = nodes.filter(node => node.layer > 2 && !node.elite && !service(node.kind)
    && !parents.get(node.id)?.some(parent => parent.layer > 2 && service(parent.kind))
    && !node.connections.some(edge => service(map[edge.to]!.kind)));
  const placement = new Rng(rng.state);
  for (const early of nodes) {
    if (early.layer > 2 || early.kind !== "shop" || !slots.length) continue;
    relocated.add(slots.splice(placement.int(0, slots.length - 1), 1)[0]!);
  }
  const options = nodes.map(node => {
    if (node.elite) return [node.kind];
    const combat = service(node.kind) ? draw(encounters) : node.kind;
    const stop = service(node.kind) ? node.kind : draw(stops);
    if (node.layer === 1) return [combat];
    if (node.layer === 2 && stop === "shop") {
      // A forced third and fourth battle may require a rest at step two.
      return stops.includes("rest") ? [combat, "rest" as const] : [combat];
    }
    if (recovery && node.layer > 2 && stops.includes("shop")) {
      // Preserve rolled rests in their windows. Prefer shops for other service slots.
      const inWindow = recovery.some(([first, last]) => first <= node.layer && node.layer <= last);
      if (node.kind === "rest" && inWindow) return [stop, combat];
      if (service(node.kind) || relocated.has(node)) return ["shop" as const, combat, "rest" as const];
      return [combat, "shop" as const, "rest" as const];
    }
    if (relocated.has(node)) return ["shop" as const, combat];
    return service(node.kind) ? [stop, combat] : [combat, stop];
  });
  // Only the preceding layer can constrain a suffix. Cache failed layer
  // boundaries so a late merge cannot make us retry every earlier route.
  const failed = new Set<string>();
  const place = (index: number): boolean => {
    const node = nodes[index];
    if (!node) return true;
    const boundary = nodes[index - 1]?.layer !== node.layer
      ? node.layer + ":" + nodes.filter(n => n.layer === node.layer - 1).map(n =>
        [streak.get(n.id), lastRest.get(n.id)].join("/")).join(",")
      : undefined;
    if (boundary && failed.has(boundary)) return false;
    const incoming = parents.get(node.id) ?? [];
    const length = 1 + Math.max(0, ...incoming.map(parent =>
      recovery || parent.connections.length === 1 ? streak.get(parent.id)! : 0));
    // At a merge the path with the oldest rest decides whether all paths qualify.
    const previous = recovery && incoming.length ? Math.min(...incoming.map(p => lastRest.get(p.id)!)) : 0;
    const due = restDue(config, node.layer, previous);
    for (const kind of options[index]!) {
      if (due && kind !== "rest") continue;
      if (service(kind) ? incoming.some(parent => service(parent.kind)) : length > 3) continue;
      node.kind = kind;
      lastRest.set(node.id, kind === "rest" ? node.layer : previous);
      streak.set(node.id, service(kind) ? 0 : length);
      if (place(index + 1)) return true;
    }
    if (boundary) failed.add(boundary);
    return false;
  };
  if (!place(0)) throw new Error("No valid spacing for these encounters");
}

export const lanes = ["dealer", "blockade", "smugglers"] as const;
export type Lane = typeof lanes[number];

/** From the halfway junction, each lane alternates forks and merges.
 * All paths can reach the junction. The choice of lane is final. */
function stationRoutes(layers: MapNode[][], layout: MapConfig, rng: Rng): void {
  const end = layout.encounterLayers + 1;
  const junction = layers.length;
  for (let layer = junction; layer <= end; layer++) {
    const parents = layers[layer - 1]!;
    const fork = layer > junction && layer < end && (end - layer) % 2 === 1;
    const count = layer === junction ? 1 : lanes.length * (fork ? 2 : 1);
    const row = createLayer(layer, Array.from({ length: count }, () =>
      layer === end ? "boss" : rng.pick(layout.encounterKinds)));
    row.forEach((node, i) => {
      if (layer > junction) node.lane = lanes[Math.floor(i / (fork ? 2 : 1))]!;
    });
    layers.push(row);
    for (const parent of parents) {
      parent.connections = row.filter(n => !parent.lane || n.lane === parent.lane).map(n =>
        ({ to: n.id, fuelCost: rng.int(layout.fuelCost.min, layout.fuelCost.max) }));
    }
  }
}
