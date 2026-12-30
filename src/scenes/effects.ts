/** Shots, hits and explosions. They only follow what the battle says happened. */
import { BlendModes, type Scene } from "phaser";
import type { ShotLook } from "./art/shots";

export interface Shot {
  from: number;
  to: number;
  y: number;
  /** Milliseconds it takes to cross. */
  duration: number;
  /** Where it ends: on the hull, on a shield, or past the ship. */
  missed: boolean;
  shielded: boolean;
  hull: boolean;
  /** Where the shot meets the shield, when it has one in the way. */
  shieldAt?: number;
}

/** A burst of specks flying out from a point. */
function sparks(scene: Scene, x: number, y: number, colour: number, count: number, reach: number, size = 4) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const far = reach * (0.4 + Math.random() * 0.6);
    const speck = scene.add.rectangle(x, y, size, size, i % 3 === 0 ? 0xffffff : colour).setDepth(5);
    scene.tweens.add({
      targets: speck,
      x: x + Math.cos(angle) * far,
      y: y + Math.sin(angle) * far,
      alpha: 0,
      duration: 260 + Math.random() * 240,
      ease: "Quad.easeOut",
      onComplete: () => speck.destroy(),
    });
  }
}

/** The curve of a shield lighting up where it takes a hit. */
function ripple(scene: Scene, x: number, y: number, facing: 1 | -1) {
  // The front of the curve sits on `x`, where the shield was struck.
  const arc = scene.add.graphics({ x: x + facing * 34, y }).setDepth(5);
  const middle = facing === 1 ? Math.PI : 0;
  for (const [radius, width, colour] of [[34, 4, 0x8fd6e4], [28, 2, 0xd6f4f8]] as const) {
    arc.lineStyle(width, colour).beginPath().arc(0, 0, radius, middle - 1.1, middle + 1.1).strokePath();
  }
  scene.tweens.add({ targets: arc, alpha: 0, scale: 1.3, duration: 340, onComplete: () => arc.destroy() });
}

function arrive(scene: Scene, shot: Shot, look: ShotLook) {
  // Which way the struck ship faces: towards the side the shot came from.
  const facing = shot.from < shot.to ? 1 : -1;
  if (shot.shielded) ripple(scene, shot.shieldAt ?? shot.to - facing * 8, shot.y, facing);
  if (shot.hull) sparks(scene, shot.to, shot.y, look.colour, 10, 34);
}

/** Draws one shot crossing from one ship to the other. */
export function fire(scene: Scene, look: ShotLook, shot: Shot) {
  const { from, to, y, duration, missed } = shot;
  const way = from < to ? 1 : -1;
  // A shot that misses goes on past, and high.
  // One the shield takes whole stops there.
  const stop = shot.shielded && !shot.hull ? shot.shieldAt ?? to : to;
  const end = missed ? { x: to + way * 120, y: y - 46 } : { x: stop, y };

  if (look.kind === "beam") {
    const beam = scene.add.graphics().setDepth(4).setBlendMode(BlendModes.ADD);
    for (const [width, colour, alpha] of [[12, look.colour, 0.3], [5, look.colour, 1], [2, 0xffffff, 1]] as const) {
      beam.lineStyle(width, colour, alpha).lineBetween(from, y, end.x, end.y);
    }
    scene.tweens.add({ targets: beam, alpha: 0, duration: duration + 120, ease: "Quad.easeIn", onComplete: () => beam.destroy() });
    if (!missed) arrive(scene, shot, look);
    return;
  }

  const body = scene.add.graphics({ x: from, y }).setDepth(4);
  body.setRotation(Math.atan2(end.y - y, end.x - from));
  // Drawn pointing right, with its tip at 0, then turned to fly.
  switch (look.kind) {
    case "slug":
      body.fillStyle(look.colour, 0.35).fillRect(-36, -2, 26, 4).fillStyle(look.colour).fillRect(-12, -4, 12, 8);
      body.fillStyle(0xffffff).fillRect(-4, -2, 4, 4);
      break;
    case "needles":
      // One needle a shot, so a volley's shots can be counted.
      body.fillStyle(look.colour, 0.4).fillRect(-48, -1, 20, 3).fillStyle(look.colour).fillRect(-28, -3, 28, 6);
      body.fillStyle(0xffffff).fillRect(-8, -1, 8, 3);
      break;
    case "lance":
      body.fillStyle(look.colour, 0.4).fillRect(-90, -2, 70, 4).fillStyle(look.colour);
      body.fillTriangle(-34, -5, 0, 0, -34, 5).fillStyle(0xffffff).fillRect(-40, -1, 30, 2);
      break;
    case "flare":
      for (const [dx, radius, alpha] of [[-30, 4, 0.4], [-18, 6, 0.65], [-4, 9, 1]] as const) body.fillStyle(look.colour, alpha).fillCircle(dx, 0, radius);
      body.fillStyle(0xfee761).fillCircle(-2, 0, 4);
      break;
    case "ring":
      body.lineStyle(3, look.colour).strokeCircle(-10, 0, 10).lineStyle(2, 0xffffff).strokeCircle(-10, 0, 4);
      break;
  }
  scene.tweens.add({
    targets: body,
    x: end.x,
    y: end.y,
    ...(missed && { alpha: 0 }),
    duration: missed ? duration * 1.5 : duration,
    onComplete: () => {
      body.destroy();
      if (!missed) arrive(scene, shot, look);
    },
  });
}

/** Flames licking up where overheat does its damage. */
export function burnPuff(scene: Scene, x: number, y: number) {
  for (let i = 0; i < 7; i++) {
    const flame = scene.add.circle(x + Math.random() * 40 - 20, y + Math.random() * 24, 3 + Math.random() * 4, i % 2 ? 0xf77622 : 0xfee761).setDepth(5);
    scene.tweens.add({ targets: flame, y: flame.y - 34, alpha: 0, scale: 0.3, duration: 420 + Math.random() * 200, onComplete: () => flame.destroy() });
  }
}

/** A ship coming apart. */
export function explode(scene: Scene, x: number, y: number) {
  [0, 120, 260].forEach((delay, at) => {
    const [dx, dy] = [[0, 0], [-34, 18], [30, -16]][at] as [number, number];
    scene.time.delayedCall(delay, () => {
      for (const [radius, colour] of [[46, 0xbe4a2f], [32, 0xf77622], [18, 0xfee761]] as const) {
        const ball = scene.add.circle(x + dx, y + dy, radius, colour).setDepth(6).setScale(0.2);
        scene.tweens.add({ targets: ball, scale: 1.25, alpha: 0, duration: 420, ease: "Quad.easeOut", onComplete: () => ball.destroy() });
      }
      sparks(scene, x + dx, y + dy, 0xfeae34, 14, 110, 5);
      sparks(scene, x + dx, y + dy, 0x8b9bb4, 8, 90, 6);
    });
  });
}
