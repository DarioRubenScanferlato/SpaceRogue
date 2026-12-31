/** Draws the shell round one ship and keeps it in step with the fight (T289). */
import { BlendModes, type GameObjects, type Scene } from "phaser";
import { shieldEdge, shieldField, shieldPicture, type ShieldField } from "./art/shield";

const fields = new Map<string, ShieldField>();

/** The shape of a ship's drawing, measured once per texture. */
function fieldOf(scene: Scene, key: string): ShieldField {
  let field = fields.get(key);
  if (!field) {
    const source = scene.textures.get(key).getSourceImage() as HTMLCanvasElement;
    const { data } = source.getContext("2d")!.getImageData(0, 0, source.width, source.height);
    field = shieldField((x, y) => data[(y * source.width + x) * 4 + 3]! > 0, source.width, source.height);
    fields.set(key, field);
  }
  return field;
}

function textureOf(scene: Scene, ship: string, field: ShieldField, points: number, zoom: number, scale: number): string {
  const key = `shield:${ship}:${points}:${zoom}:${scale}`;
  if (scene.textures.exists(key)) return key;
  const made = scene.textures.createCanvas(key, field.width, field.height);
  if (!made) throw new Error(`Can't make the texture ${key}`);
  const context = made.getContext();
  const image = context.createImageData(field.width, field.height);
  image.data.set(shieldPicture(field, points, zoom, scale));
  context.putImageData(image, 0, 0);
  made.refresh();
  return key;
}

export class ShieldView {
  readonly image: GameObjects.Image;
  private readonly field: ShieldField;
  private readonly ship: string;
  private readonly zoom: number;
  /** Where the field's corner is on screen, before any drifting. */
  private readonly left: number;
  private readonly top: number;
  private shown = 0;
  private wanted = 0;
  private holdUntil = 0;
  private waiting = false;

  constructor(
    private readonly scene: Scene,
    ship: GameObjects.Image,
    /** The rows of the screen the shell may cover. */
    rows: { from: number; to: number },
    private readonly scale = 1,
  ) {
    this.ship = ship.texture.key;
    this.zoom = ship.scaleX;
    this.field = fieldOf(scene, this.ship);
    this.left = ship.x - this.field.pad * this.zoom;
    this.top = ship.y - this.field.pad * this.zoom;
    const from = Math.max(0, Math.ceil((rows.from - this.top) / this.zoom));
    const to = Math.min(this.field.height, Math.floor((rows.to - this.top) / this.zoom));
    this.image = scene.add.image(this.left, this.top, textureOf(scene, this.ship, this.field, 1, this.zoom, scale))
      .setOrigin(0).setScale(this.zoom).setBlendMode(BlendModes.ADD).setVisible(false)
      .setCrop(0, from, this.field.width, to - from);
  }

  /** Keeps the shell as it is while a shot is on its way to it. */
  hold(milliseconds: number): void {
    this.holdUntil = Math.max(this.holdUntil, this.scene.time.now + milliseconds);
  }

  /** A stunned shield stops nothing, so it is only faintly there. */
  set(points: number, stunned: boolean): void {
    this.wanted = points;
    this.image.setAlpha(stunned ? 0.3 : 1);
    const wait = this.holdUntil - this.scene.time.now;
    if (points >= this.shown || wait <= 0) return this.apply();
    if (this.waiting) return;
    this.waiting = true;
    this.scene.time.delayedCall(wait, () => {
      this.waiting = false;
      this.apply();
    });
  }

  /** Where a shot crossing at this height meets the shell. */
  edge(y: number, side: "left" | "right"): number {
    const points = this.shown || this.wanted;
    const column = shieldEdge(this.field, points, this.zoom, this.scale, (y - this.top) / this.zoom, side);
    return this.left + column * this.zoom;
  }

  private apply(): void {
    if (this.wanted === this.shown) return;
    if (this.wanted === 0) this.shatter();
    else this.image.setTexture(textureOf(this.scene, this.ship, this.field, this.wanted, this.zoom, this.scale));
    this.shown = this.wanted;
    this.image.setVisible(this.shown > 0);
  }

  /** The last of the shell flies apart. */
  private shatter(): void {
    const { width, height } = this.field, zoom = this.zoom;
    const x = this.left + (width * zoom) / 2, y = this.top + (height * zoom) / 2;
    const flash = this.scene.add.image(x, y, this.image.texture.key).setScale(zoom).setBlendMode(BlendModes.ADD).setDepth(4);
    this.scene.tweens.add({ targets: flash, scale: zoom * 1.18, alpha: 0, duration: 460, ease: "Quad.easeOut", onComplete: () => flash.destroy() });
    for (let i = 0; i < 24; i++) {
      // Shards from all round the shell: alternate sides, at heights spread over the ship.
      const at = this.top + zoom * (this.field.pad + ((height - this.field.pad * 2) * (i + 0.5)) / 24);
      const side = i % 2 ? "left" : "right";
      const from = this.edge(at, side);
      const shard = this.scene.add.rectangle(from, at, zoom * 2, zoom * 2, i % 3 ? 0x8fd6e4 : 0xd6f4f8).setDepth(5);
      this.scene.tweens.add({
        targets: shard, x: from + (side === "left" ? -1 : 1) * (20 + (i % 5) * 9), y: at + (at - y) * 0.5, angle: 90, alpha: 0,
        duration: 420 + (i % 4) * 60, ease: "Quad.easeOut", onComplete: () => shard.destroy(),
      });
    }
  }
}
