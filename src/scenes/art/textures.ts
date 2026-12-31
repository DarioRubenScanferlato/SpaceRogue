import { rewardSprite, type RewardIcon } from "./rewards";
import { launch, shipyard } from "./shipyard";
import { marker, starChart, titleSky, type Marker } from "./starChart";
/** Turns a drawing into a Phaser texture, once for the whole game. */
import type { Scene } from "phaser";
import type { Enemy } from "../../game/battle";
import type { RunState } from "../../game/run";
import type { Module, Rotation, Ship } from "../../game/ship";
import { background, seedOf, type Place } from "./backgrounds";
import { shopfront } from "./shopfront";
import { installedSprite } from "./installedModule";
import { moduleSprite } from "./modules";
import { instruments, eventPicture, goodSprite, itemSprite } from "./pictures";
import { mute, type Pixels } from "./pixels";
import { gearOf, generatedSprite, playerSprite } from "./generatedShip";
import { fleetSprite } from "./fleet";

function texture(scene: Scene, key: string, draw: () => Pixels): string {
  if (scene.textures.exists(key)) return key;
  const art = draw();
  const made = scene.textures.createCanvas(key, art.width, art.height);
  if (!made) throw new Error(`Can't make the texture ${key}`);
  const context = made.getContext();
  const image = context.createImageData(art.width, art.height);
  art.data.forEach((colour, at) => {
    if (colour) image.data.set([...mute(colour), 255], at * 4);
  });
  context.putImageData(image, 0, 0);
  made.refresh();
  return key;
}

export const homeSky = (scene: Scene) => texture(scene, "home:sky", titleSky);
export const homeShip = (scene: Scene, seed: number) => texture(scene, `home:ship:${seed}`, () => generatedSprite(seed));

export const moduleTexture = (scene: Scene, module: Module, rotation: Rotation = 0) =>
  texture(scene, `module:${module.id}:${module.rank ?? 0}:${rotation}`, () => moduleSprite(module, rotation));
export const fittedTexture = (scene: Scene, module: Module, rotation: Rotation, seed: number) =>
  texture(scene, `fitted:${seed}:${module.id}:${module.rank ?? 0}:${rotation}`, () => installedSprite(module, rotation, seed));
/** The rescued ship flying with the player. */
export const allyTexture = (scene: Scene, seed: number) => texture(scene, `ally:${seed}`, () => generatedSprite(seed));

/** Everything a player's hull is drawn from: what it has grown, what rides on that and its deck. */
export const hullKey = ({ design, installed }: Pick<Ship, "design" | "installed">) =>
  `hull:${design.id}:${design.grid.join("/")}:${JSON.stringify([design.deck, design.parts, gearOf({ installed })])}`;
export const hullTexture = (scene: Scene, ship: Ship) =>
  texture(scene, hullKey(ship), () => playerSprite(ship));
export const enemyTexture = (scene: Scene, enemy: Pick<Enemy, "id" | "drawing" | "build" | "frame" | "faction">) =>
  texture(scene, `enemy:${enemy.id}:${enemy.build}:${enemy.faction?.id ?? ""}`, () => fleetSprite(enemy));
export const instrumentTexture = (scene: Scene, id: keyof typeof instruments) =>
  texture(scene, `instrument:${id}`, instruments[id]);
export const itemTexture = (scene: Scene, id: string) => texture(scene, `item:${id}`, () => itemSprite(id));
export const goodTexture = (scene: Scene, id: string) => texture(scene, `good:${id}`, () => goodSprite(id));
export const eventTexture = (scene: Scene, id: string) => texture(scene, `event:${id}`, () => eventPicture(id));

/** Fills the screen with a place's sky. The same place in the same run looks the same each time. */
export function drawBackground(scene: Scene, place: Place, run: Pick<RunState, "map" | "currentNodeId">, opacity = 0.8) {
  const seed = seedOf(`${JSON.stringify(run.map)} ${run.currentNodeId}`);
  const key = texture(scene, `sky:${place}:${seed}`, () => background(place, seed));
  // A little dimmed, so that text stays easy to read over it.
  const sky = scene.add.image(0, 0, key).setOrigin(0).setAlpha(opacity).setDepth(-10);
  if (place === "shop") {
    const store = texture(scene, `store:${seed}`, () => shopfront(seed));
    return scene.add.image(0, 0, store).setOrigin(0).setScale(2).setAlpha(Math.min(1, opacity + 0.15)).setDepth(-9);
  }
  if (place !== "port") return sky;
  const yard = texture(scene, `yard:${seed}`, () => shipyard(seed));
  // Frame the terminal roof above the apron and both service rails below it.
  return scene.add.image(0, 414 - launch.y * launch.scale, yard)
    .setScale(launch.scale).setOrigin(0).setAlpha(opacity).setDepth(-9);
}

export const markerTexture = (scene: Scene, kind: Marker) =>
  texture(scene, `marker:${kind}`, () => marker(kind));

export function chartTexture(scene: Scene, run: RunState): string {
  const seed = seedOf(JSON.stringify([run.act, run.map]));
  const key = `chart:${seed}`;
  for (const old of scene.textures.getTextureKeys()) {
    if (old.startsWith("chart:") && old !== key) scene.textures.remove(old);
  }
  return texture(scene, key, () => starChart(seed));
}

export const rewardTexture = (scene: Scene, kind: RewardIcon) =>
  texture(scene, `reward:${kind}`, () => rewardSprite(kind));
