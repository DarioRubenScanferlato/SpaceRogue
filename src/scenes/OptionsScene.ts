import { closesOnEscape } from "./escape";
import { Scene } from "phaser";
import { setMusic, setPart, setTempo, settings, startMusic } from "./audio/music";
import { parts, tempo } from "./audio/song";
import { colors, renderScale, viewport } from "./theme";
import { addButton, addText } from "./ui";

const names = { pad: "Synth pads", lead: "Lead", theremin: "Theremin", bass: "Bass", drums: "Drums" };
const track = { x: 520, width: 420 };

export class OptionsScene extends Scene {
  constructor() {
    super("options");
  }

  /** The run screen paused under the menu, when Options was opened from a run (T280). */
  private under?: string;

  init(data: { under?: string }): void {
    this.under = data.under;
  }

  create(): void {
    this.cameras.main.setOrigin(0, 0).setZoom(renderScale);
    startMusic();
    this.scene.bringToTop();
    // Over a run the screen underneath is still drawn, so it is covered.
    const cover = this.add.rectangle(0, 0, viewport.width, viewport.height, colors.background).setOrigin(0).setInteractive();
    const back = () => (this.under ? this.scene.start("menu", { under: this.under }) : this.scene.start("home"));
    closesOnEscape(cover, back);
    addText(this, 640, 80, "Options", 34).setOrigin(0.5);
    addButton(this, { x: 540, y: 108, width: 200, height: 40 }, settings.on ? "Music on" : "Music off", () => {
      setMusic(!settings.on);
      this.scene.restart({ under: this.under });
    }, true, settings.on);
    parts.forEach((part, index) => {
      const y = 186 + index * 68;
      addText(this, 220, y, names[part], 22).setOrigin(0, 0.5);
      const { on, level } = settings.mix[part];
      addButton(this, { x: 390, y: y - 20, width: 90, height: 40 }, on ? "On" : "Off", () => {
        setPart(part, { on: !on });
        this.scene.restart({ under: this.under });
      }, true, on);
      const value = addText(this, 970, y, "", 18).setOrigin(0, 0.5);
      this.slider(y, level, (share) => {
        setPart(part, { level: share });
        value.setText(`${Math.round(share * 100)}%${on ? "" : "  (off)"}`);
      });
    });
    const y = 186 + parts.length * 68 + 30;
    addText(this, 220, y, "Speed", 22).setOrigin(0, 0.5);
    const value = addText(this, 970, y, "", 18).setOrigin(0, 0.5);
    const span = tempo.max - tempo.min;
    this.slider(y, (settings.tempo - tempo.min) / span, (share) => {
      setTempo(tempo.min + share * span);
      value.setText(`${settings.tempo} BPM`);
    });
    addButton(this, { x: 540, y: 620, width: 200, height: 46 }, "Back", back);
  }

  /** A track to click or drag along, from 0 to 1. */
  private slider(y: number, start: number, change: (share: number) => void): void {
    this.add.rectangle(track.x, y, track.width, 8, colors.track).setOrigin(0, 0.5);
    const fill = this.add.rectangle(track.x, y, 0, 8, colors.route).setOrigin(0, 0.5);
    const knob = this.add.circle(track.x, y, 11, colors.route);
    const show = (share: number) => {
      fill.width = track.width * share;
      knob.x = track.x + fill.width;
      change(share);
    };
    show(start);
    const area = this.add.zone(track.x - 14, y - 22, track.width + 28, 44).setOrigin(0)
      .setInteractive({ useHandCursor: true });
    const follow = (pointer: Phaser.Input.Pointer) => {
      if (!pointer.isDown) return;
      show(Math.min(1, Math.max(0, (pointer.worldX - track.x) / track.width)));
    };
    area.on("pointerdown", follow).on("pointermove", follow);
  }
}
