import type { GameObjects, Scene } from "phaser";
import { coveredCells, moduleOnShip, type Cell, type InstalledModule, type Module, type Ship } from "../game/ship";
import { moduleNotes, moduleStats } from "./stats";
import { colors, moduleStyles, mono } from "./theme";
import { addText } from "./ui";

type Grid = { x: number; y: number; cell: number };
type Subject = { module: Module; cells: Cell[]; grid?: Grid; note?: string };

export function onDeck(ship: Ship, item: InstalledModule, grid: Grid): Subject {
  return { module: moduleOnShip(ship, item), cells: coveredCells(item), grid };
}

/** Only exposed sides, including the inside corners of rotated pieces. */
export function perimeter(cells: Cell[]) {
  const edges: [number, number, number, number][] = [];
  const has = (x: number, y: number) => cells.some(c => c.x === x && c.y === y);
  for (const { x, y } of cells) {
    if (!has(x - 1, y)) edges.push([x, y, x, y + 1]);
    if (!has(x + 1, y)) edges.push([x + 1, y, x + 1, y + 1]);
    if (!has(x, y - 1)) edges.push([x, y, x + 1, y]);
    if (!has(x, y + 1)) edges.push([x, y + 1, x + 1, y + 1]);
  }
  return edges;
}

export function outline(g: GameObjects.Graphics, { module, grid, cells }: Subject) {
  g.clear();
  if (!grid) return;
  const { x, y, cell } = grid;
  const edges = perimeter(cells);
  const color = moduleStyles[module.type].color;
  for (const [width, ink, alpha] of [[7, 0x020810, 0.85], [4, color, 1]] as const) {
    g.lineStyle(width, ink, alpha);
    for (const [a, b, c, d] of edges) g.lineBetween(x + a * cell, y + b * cell, x + c * cell, y + d * cell);
  }
}

/** One card per view. The deck outline can ride in the moving ship container. */
export function moduleInspection(scene: Scene, x: number, y: number, width: number, depth = 22, selected = false) {
  const card = scene.add.container(x, y).setDepth(depth).setVisible(false);
  const edge = scene.add.graphics().setDepth(depth);
  const back = scene.add.rectangle(0, 0, width, 1, 0x081d2a).setOrigin(0);
  const bars = scene.add.graphics();
  const type = addText(scene, 16, 11, "", 12).setFontFamily(mono);
  const status = addText(scene, width - 16, 11, "", 12, colors.mutedText).setOrigin(1, 0);
  const title = addText(scene, 16, 30, "", 21);
  const note = addText(scene, 16, 0, "", 14, "#bed6df").setWordWrapWidth(width - 32).setLineSpacing(2);
  card.add([back, bars, type, status, title, note]);
  const rows: { label: GameObjects.Text; value: GameObjects.Text }[] = [];
  const bindings = new Map<GameObjects.GameObject, Subject>();
  let current: Subject | undefined;
  let pinned = false;
  function hide() {
    current = undefined;
    pinned = false;
    card.setVisible(false);
    edge.clear();
  }
  function show(subject: Subject, pin = false) {
    if (!card.active || ((pinned || selected) && !pin)) return;
    current = subject;
    pinned = pin;
    const { module } = subject;
    const { color, label } = moduleStyles[module.type];
    const ink = "#" + color.toString(16).padStart(6, "0");
    type.setText(label.toUpperCase()).setColor(ink);
    status.setText(pin ? "PINNED" : "Click to pin");
    title.setText(module.name).setScale(Math.min(1, (width - 32) / title.width));
    bars.clear().fillStyle(color).fillRect(0, 0, width, 3);
    const stats = moduleStats(module);
    rows.forEach(r => { r.label.setVisible(false); r.value.setVisible(false); });
    stats.forEach((s, i) => {
      const top = 66 + i * 23;
      if (!rows[i]) {
        const label = addText(scene, 16, top, "", 14, "#aec9d4");
        const value = addText(scene, width - 16, top, "", 14).setFontFamily(mono).setOrigin(1, 0);
        card.add([label, value]);
        rows.push({ label, value });
      }
      const row = rows[i]!;
      row.label.setText(s.label).setVisible(true);
      row.value.setText(s.text).setVisible(true);
      const w = Math.max(0, width - 150 - Math.max(68, row.value.width));
      bars.fillStyle(colors.track).fillRect(122, top + 6, w, 5);
      bars.fillStyle(s.isCost ? colors.cost : colors.good).fillRect(122, top + 6, w * Math.min(1, s.value / (s.max || 1)), 5);
    });
    const volley = module.type === "weapon"
      ? `Per volley   •   ${module.shots} × ${module.damage} damage   /   ${module.ammoPerShot ? module.ammoPerShot + " ammo" : module.energyPerShot + " energy"}` : "";
    const text = [volley, moduleNotes(module), subject.note].filter(Boolean).join("\n");
    note.setText(text).setY(68 + stats.length * 23);
    const height = note.y + (text ? note.height : 0) + 12;
    back.setSize(width, height).setStrokeStyle(1, colors.connection);
    back.setInteractive();
    if (back.input) back.input.hitArea.setTo(0, 0, width, height);
    card.setVisible(true);
    outline(edge, subject);
  }
  const outside = (_: unknown, over: GameObjects.GameObject[]) => {
    if (pinned && !over.some(o => !o.scene) && !over.some(o => o === back || bindings.get(o) === current)) hide();
  };
  scene.input.on("pointerdown", outside);
  card.once("destroy", () => scene.input.off("pointerdown", outside));
  function bind(target: GameObjects.GameObject, subject: Subject) {
    bindings.set(target, subject);
    target.on("pointerover", () => show(subject));
    target.on("pointerout", () => { if (!pinned && current === subject) hide(); });
    target.on("pointerdown", () => show(subject, true));
  }
  return { bind, hide, show, edge, card, get pinned() { return pinned; } };
}
