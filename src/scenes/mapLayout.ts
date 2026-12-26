import type { RunMap } from "../game/map";

export interface Point {
  x: number;
  y: number;
}

export interface Area extends Point {
  width: number;
  height: number;
}

/** Places layers left to right and spreads the nodes of each layer evenly from top to bottom. */
export function layOutMap(map: RunMap, area: Area): Map<string, Point> {
  const nodes = Object.values(map);
  const layerCount = Math.max(...nodes.map((node) => node.layer)) + 1;
  const positions = new Map<string, Point>();
  for (let layer = 0; layer < layerCount; layer++) {
    const layerNodes = nodes.filter((node) => node.layer === layer);
    layerNodes.forEach((node, index) => {
      positions.set(node.id, {
        x: area.x + (area.width * layer) / (layerCount - 1),
        y: area.y + (area.height * (index + 0.5)) / layerNodes.length,
      });
    });
  }
  return positions;
}

/** Beta shows several jumps at once. World Y grows toward the start. */
export function verticalRoute(map: RunMap, current: string) {
  const last = Math.max(...Object.values(map).map(n => n.layer));
  const spacing = 164;
  const height = last * spacing;
  const positions = new Map<string, Point>();
  for (let layer = 0; layer <= last; layer++) {
    const row = Object.values(map).filter(n => n.layer === layer);
    row.forEach((node, i) => positions.set(node.id, {
      x: 76 + 1128 * (i + 0.5) / row.length,
      y: (last - layer) * spacing,
    }));
  }
  const min = Math.min(148, 544 - height);
  const clamp = (offset: number) => Math.min(148, Math.max(min, offset));
  return { positions, min, max: 148, clamp, home: clamp(509 - positions.get(current)!.y) };
}
