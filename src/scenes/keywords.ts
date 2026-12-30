import { closesOnEscape } from "./escape";
import { renderScale } from "./theme";
import type { GameObjects, Input, Scene, Textures } from "phaser";
import { fontFamily, viewport } from "./theme";

const rules = {
  Overheat: "Each second, take hull damage equal to the stacks, then lose one stack. Existing stacks bypass shields and plating. Three stacks deal 3, then 2, then 1.",
  Shield: "Each point absorbs one incoming damage before plating. Excess damage carries through to other shields, then the hull.",
  Screen: "One Screen point limits one projectile to 1 hull damage. Each shot in a volley spends a point. Piercing and existing Overheat bypass Screen.",
  Plating: "Reduces each hit that reaches the hull, leaving at least one damage. Does not reduce Overheat.",
  Piercing: "Bypasses ordinary shields. Hardened shields still absorb the shot.",
  Breaker: "Deals double damage to ordinary shields. Hardened shields take normal damage.",
  Evasion: "Chance for an incoming shot to miss. It cannot stop damage from existing Overheat.",
  Brownout: "Temporarily reduces reactor output. Stored energy remains available.",
  Slow: "The affected module gains half as much charge for the same cost.",
  Stun: "Pauses the module without spending energy or losing charge. A stunned shield cannot block shots.",
  Weak: "Reduces outgoing hit damage by 25%. Cancels Vulnerable and leaves Overheat unchanged.",
  Vulnerable: "Increases incoming hit damage by 25%. Cancels Weak and leaves Overheat unchanged.",
};
type Term = keyof typeof rules;
const names = new Map(Object.keys(rules).map(name => [name.toLowerCase(), name as Term]));
const pattern = new RegExp(`\\b(${[...names.keys()].join("|")})(s?)\\b`, "gi");

const containsTerm = new RegExp(pattern.source, "i");

export function keywords(line: string) {
  return [...line.matchAll(pattern)].flatMap(match => {
    const term = names.get(match[1]!.toLowerCase())!;
    if (match[2] && term !== "Shield" && term !== "Screen") return [];
    return [{ term, start: match.index, word: match[0] }];
  });
}

function createTip(scene: Scene) {
  const box = scene.add.container().setDepth(100).setVisible(false);
  const back = scene.add.rectangle(0, 0, 332, 1, 0x061924).setOrigin(0).setStrokeStyle(2, 0x61d7e4).setInteractive();
  const heading = scene.add.text(14, 10, "", { resolution: renderScale, fontFamily, fontSize: 18, fontStyle: "bold", color: "#85ecfa" });
  const hint = scene.add.text(318, 14, "", { resolution: renderScale, fontFamily, fontSize: 12, color: "#c5e0e7" }).setOrigin(1, 0);
  const body = scene.add.text(14, 40, "", { resolution: renderScale, fontFamily, fontSize: 15, wordWrap: { width: 304 } }).setLineSpacing(3);
  for (const label of [heading, hint, body]) label.setVertexRoundMode("full");
  box.add([back, heading, hint, body]);
  let pinned = false;
  let source: GameObjects.Text | undefined;
  let unpin: (() => void) | undefined;
  function hide() {
    unpin?.();
    unpin = undefined;
    pinned = false;
    source = undefined;
    box.setVisible(false);
  }
  function outside(_: unknown, over: GameObjects.GameObject[]) {
    if (!over.includes(back) && !over.some(o => o === source)) hide();
  }
  scene.input.on("pointerdown", outside);
  box.once("destroy", () => {
    scene.input.off("pointerdown", outside);
    tips.delete(scene);
  });
  return {
    show(label: GameObjects.Text, term: Term, pointer: Input.Pointer, pin: boolean) {
      if (pinned && !pin) return;
      if (source === label && heading.text === term && !pin) return;
      source = label;
      pinned = pin;
      if (pin) unpin ??= closesOnEscape(box, hide);
      heading.setText(term);
      hint.setText(pin ? "PINNED" : "Click to pin");
      body.setText(rules[term]);
      const height = body.height + 54;
      back.setSize(332, height);
      back.input!.hitArea.setTo(0, 0, 332, height);
      const x = Math.max(8, Math.min(viewport.width - 340, pointer.worldX - 50));
      const y = pointer.worldY + height + 32 < viewport.height ? pointer.worldY + 24 : pointer.worldY - height - 24;
      box.setPosition(x, y).setVisible(true);
    },
    leave(label: GameObjects.Text) { if (!pinned && source === label) hide(); },
  };
}
const tips = new WeakMap<Scene, ReturnType<typeof createTip>>();

/** Use Phaser's wrapped lines and original glyph advances so bold words keep
 * their place even when a stat changes, a card scales or its text reflows. */
export function explain(label: GameObjects.Text) {
  const scene = label.scene;
  const update = label.updateText;
  const regions: { term: Term; left: number; right: number; top: number; bottom: number }[] = [];
  const at = (x: number, y: number) => regions.find(r => x >= r.left && x < r.right && y >= r.top && y < r.bottom);
  function show(pointer: Input.Pointer, x: number, y: number, pin = false) {
    const region = at(x, y);
    if (!region) return;
    let tip = tips.get(scene);
    if (!tip) tips.set(scene, tip = createTip(scene));
    tip.show(label, region.term, pointer, pin);
  }
  function bind() {
    label.setInteractive({
      hitArea: {}, hitAreaCallback: (_: unknown, x: number, y: number) => !!at(x, y), useHandCursor: true,
    });
    label.on("pointerover", (p: Input.Pointer, x: number, y: number) => show(p, x, y));
    label.on("pointermove", (p: Input.Pointer, x: number, y: number) => show(p, x, y));
    label.on("pointerdown", (p: Input.Pointer, x: number, y: number) => show(p, x, y, true));
    label.on("pointerout", () => tips.get(scene)?.leave(label));
    label.once("destroy", () => tips.get(scene)?.leave(label));
  }
  label.updateText = function () {
    update.call(this);
    regions.length = 0;
    if (!containsTerm.test(this.text)) return this;
    const ctx = this.context;
    const metrics = this.getTextMetrics();
    const lines = this.getWrappedText();
    // Widen the original glyph strokes without changing the line breaks.
    ctx.save();
    ctx.scale(this.style.resolution, this.style.resolution);
    ctx.strokeStyle = ctx.fillStyle = "#83e6f4";
    ctx.lineWidth = 0.85;
    lines.forEach((line, i) => {
      const top = (this.padding.top ?? 0) + i * (metrics.fontSize + this.lineSpacing);
      for (const { term, start, word } of keywords(line)) {
        const left = (this.padding.left ?? 0) + ctx.measureText(line.slice(0, start)).width;
        const right = left + ctx.measureText(word).width;
        regions.push({ term, left, right, top, bottom: top + metrics.fontSize });
        ctx.fillText(word, left, top + metrics.ascent);
        ctx.strokeText(word, left, top + metrics.ascent);
      }
    });
    ctx.restore();
    (this.texture as Textures.CanvasTexture).refresh();
    if (!this.input) bind();
    return this;
  };
  if (containsTerm.test(label.text)) label.updateText();
  return label;
}
