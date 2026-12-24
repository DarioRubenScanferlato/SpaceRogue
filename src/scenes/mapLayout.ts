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
