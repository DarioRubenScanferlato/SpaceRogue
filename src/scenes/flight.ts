import type { GameObjects, Scene } from "phaser";
import type { Thruster } from "./art/generatedShip";

export interface Flight {
  /** How far the ship has drifted from where it was drawn. */
  offset: { x: number; y: number };
  /** How far it has been flown from there. */
  travel: { x: number; y: number };
  /** `thrust` is 1 when cruising and more while the thrusters work. */
  update(time: number, thrust: number): void;
}

/**
 * Puts a drawn ship in flight: its parts drift and bank together, and exhaust flickers behind each
 * nozzle. It only reads the clock, never the battle's steps.
 */
export function fly(
  scene: Scene,
  parts: GameObjects.GameObject[],
  centre: { x: number; y: number },
  /** Where the hull's art pixel 0,0 is on screen, and how big one art pixel is. */
  art: { x: number; y: number; zoom: number },
  nozzles: readonly Thruster[],
): Flight {
  const flames = scene.add.graphics();
  const ship = scene.add.container(0, 0, [...parts, flames]);
  // The container turns about the ship's middle, so its parts sit around it.
  for (const part of parts) {
    const placed = part as unknown as { x: number; y: number };
    placed.x -= centre.x;
    placed.y -= centre.y;
  }
  const offset = { x: 0, y: 0 };
  const travel = { x: 0, y: 0 };
  return {
    offset,
    travel,
    update(time, thrust) {
      offset.x = Math.sin(time / 1400) * 3;
      offset.y = Math.sin(time / 900) * 3;
      ship.setPosition(centre.x + travel.x + offset.x, centre.y + travel.y + offset.y).setAngle(Math.sin(time / 1100) * 0.7);
      flames.clear();
      const size = Math.max(1, art.zoom);
      for (const [index, jet] of nozzles.entries()) {
        // Whole pixels, so the plume stays in the style of the hull.
        const flicker = 0.75 + 0.25 * Math.sin(time / 45 + index * 2.4) * Math.sin(time / 71 + index);
        const length = Math.max(2, Math.round(Math.min(jet.len, 8) * thrust * flicker));
        const x = art.x + (jet.x + 1) * art.zoom - centre.x;
        const y = art.y + jet.y * art.zoom - centre.y;
        flames.fillStyle(0x4fc3ff, 0.14).fillRect(x - (length + 2) * size, y - size, (length + 2) * size, size * 3);
        for (let i = 0; i < length; i++) {
          const near = i < length / 3;
          flames.fillStyle(near ? 0xe8fbff : 0x4fc3ff, near ? 1 : 1 - i / length).fillRect(x - (i + 1) * size, y, size, size);
        }
      }
    },
  };
}
