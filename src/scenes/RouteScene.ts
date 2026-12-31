import { closesOnEscape } from "./escape";
import type { GameObjects } from "phaser";
import { MapScene } from "./MapScene";
import { addButton } from "./ui";
import type { RunState } from "../game/run";
import { routePreview } from "./routeView";

/**
 * The map laid over another screen (T251). The screen underneath is paused, not restarted, so offers
 * and selections are still there on closing. It can't travel or change anything.
 */
export class RouteScene extends MapScene {
  private from!: string;

  constructor() {
    super("route", true);
  }

  init(data: { run: RunState; from?: string }): void {
    super.init({ run: routePreview(data.run) });
    this.from = data.from!;
  }

  create(): void {
    super.create();
    const close = () => {
      this.scene.resume(this.from);
      this.scene.stop();
    };
    closesOnEscape(addButton(this, { x: 1106, y: 18, width: 156, height: 36 }, "Back (M)", close).setDepth(20), close, 2);
    // The caption is the last thing added, and belongs above its button.
    (this.children.list[this.children.list.length - 1] as GameObjects.Text).setDepth(21);
    this.input.keyboard?.on("keydown-M", close);
  }
}
