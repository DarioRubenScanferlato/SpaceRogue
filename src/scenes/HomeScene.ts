import { tutorial } from "./tutorial";
import { renderScale } from "./theme";
import { Scene } from "phaser";
import { generatedNozzles } from "./art/generatedShip";
import { homeShip, homeSky } from "./art/textures";
import { fly, type Flight } from "./flight";
import { scenario } from "./scenarios";
import { colors } from "./theme";
import { addText } from "./ui";

// This illustration has its own seed. New Game draws the three actual offers.
const flagship = 8;

export class HomeScene extends Scene {
  private flight?: Flight;

  constructor() {
    super("home");
  }

  create(): void {
    this.cameras.main.setOrigin(0, 0).setZoom(renderScale);
    if (import.meta.env.DEV) {
      const url = new URL(location.href);
      const run = scenario(url.searchParams.get("scenario"));
      if (run) {
        url.searchParams.delete("scenario");
        history.replaceState(history.state, "", url);
        this.scene.start(run.stage.name === "battle" ? "battle" : "port", { run });
        return;
      }
    }
    this.add.image(0, 0, homeSky(this)).setOrigin(0).setScale(2);
    const centre = { x: 898, y: 337 };
    const zoom = 8;
    const ship = this.add.image(centre.x, centre.y, homeShip(this, flagship)).setScale(zoom);
    this.flight = fly(this, [ship], centre,
      { x: centre.x - 38 * zoom, y: centre.y - 24 * zoom, zoom }, generatedNozzles(flagship));

    const g = this.add.graphics();
    // Five-bit rows for the two lines of the title lettering.
    const letters: Record<string, number[]> = {
      S: [15, 16, 16, 14, 1, 1, 30], P: [30, 17, 17, 30, 16, 16, 16],
      A: [14, 17, 17, 31, 17, 17, 17], C: [15, 16, 16, 16, 16, 16, 15],
      E: [31, 16, 16, 30, 16, 16, 31], R: [30, 17, 17, 30, 20, 18, 17],
      O: [14, 17, 17, 17, 17, 17, 14], G: [15, 16, 16, 23, 17, 17, 14],
      U: [17, 17, 17, 17, 17, 17, 14],
    };
    for (const [line, word] of ["SPACE", "ROGUE"].entries()) {
      for (const depth of [6, 0]) for (const [col, letter] of [...word].entries()) {
        letters[letter]!.forEach((bits, row) => {
          g.fillStyle(depth ? 0x173951 : line ? colors.cost : 0xe7f7ff);
          for (let i = 0; i < 5; i++) {
            if (bits & (16 >> i)) g.fillRect(100 + (col * 6 + i) * 14 + (6 - row) * 2, 108 + line * 116 + row * 14 + depth, 16, 14);
          }
        });
      }
    }

    for (const [i, label] of ["New Game", "Tutorial", "Options"].entries()) {
      const y = 410 + i * 78;
      const button = this.add.rectangle(100, y, 420, 62, colors.cost)
        .setOrigin(0).setStrokeStyle(2, colors.ammo);
      addText(this, 129, y + 31, label, 25, "#171408").setOrigin(0, 0.5);
      addText(this, 474, y + 31, "▶", 20, "#171408").setOrigin(0.5);
      button.setInteractive({ useHandCursor: true })
        .on("pointerover", () => button.setFillStyle(colors.ammo))
        .on("pointerout", () => button.setFillStyle(colors.cost))
        .on("pointerdown", () => {
          if (i === 2) return this.scene.start("options");
          tutorial.step = i === 1 ? "pick" : undefined;
          this.scene.start("shipSelect");
        });
    }
  }

  override update(time: number): void {
    this.flight?.update(time, 1.4);
  }
}
