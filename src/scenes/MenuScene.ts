import { Scene } from "phaser";
import { closesOnEscape, runScreens } from "./escape";
import { colors, renderScale, viewport } from "./theme";
import { tutorial } from "./tutorial";
import { addButton, addText } from "./ui";

/** The menu over a run (T280). The screen underneath is paused, so nothing on it moves or takes clicks. */
export class MenuScene extends Scene {
  private under!: string;
  private asking = false;

  constructor() {
    super("menu");
  }

  init(data: { under: string; asking?: boolean }): void {
    this.under = data.under;
    this.asking = data.asking ?? false;
  }

  create(): void {
    this.cameras.main.setOrigin(0, 0).setZoom(renderScale);
    this.scene.bringToTop();
    this.add.rectangle(0, 0, viewport.width, viewport.height, 0x02070d, 0.8).setOrigin(0).setInteractive();
    const panel = this.add.rectangle(640, 360, 420, 320, colors.panel).setStrokeStyle(2, 0x6893aa);
    const button = (y: number, label: string, press: () => void, primary = false) =>
      addButton(this, { x: 510, y, width: 260, height: 46 }, label, press, true, primary);
    if (this.asking) {
      addText(this, 640, 250, "Abandon this run?", 28).setOrigin(0.5);
      addText(this, 640, 296, "The run ends here. Nothing carries over.", 16, colors.mutedText).setOrigin(0.5);
      const back = () => this.scene.restart({ under: this.under });
      button(344, "Keep playing", back, true);
      button(404, "Abandon run", () => this.abandon());
      closesOnEscape(panel, back);
    } else {
      addText(this, 640, 240, "Paused", 30).setOrigin(0.5);
      const resume = () => {
        this.scene.resume(this.under);
        this.scene.stop();
      };
      button(286, "Back to the game (Esc)", resume, true);
      button(346, "Options", () => this.scene.start("options", { under: this.under }));
      button(406, "Abandon run", () => this.scene.restart({ under: this.under, asking: true }));
      closesOnEscape(panel, resume);
    }
  }

  private abandon(): void {
    for (const key of runScreens) {
      if (this.scene.isActive(key) || this.scene.isPaused(key)) this.scene.stop(key);
    }
    tutorial.step = undefined;
    this.scene.start("home");
  }
}
