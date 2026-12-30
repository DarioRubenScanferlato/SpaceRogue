import type { GameObjects, Scene } from "phaser";
import { currentNode, type RunState } from "../game/run";
import { baseModule, type Hold, type Ship, droneUnitSize, ammoSize, cargoCapacity, cargoUsed, maxHull, openCargo, stowedCargo } from "../game/ship";
import { instrumentTexture } from "./art/textures";
import { shipInspection } from "./shipInspection";
import { canViewMap } from "./routeView";
import { openShipPanel, type PanelView } from "./shipPanel";
import { colors } from "./theme";
import { addBar, addText } from "./ui";

function cargoManifest(ship: Ship, hold: Hold): string {
  const rows = new Map<string, number>();
  const add = (name: string, units = 1) => {
    if (units) rows.set(name, (rows.get(name) ?? 0) + units);
  };
  add("Fuel", hold.fuel);
  add("Ammo", hold.ammo);
  add(ship.items.length === 1 ? "Ship mod (1 cargo)" : "Ship mods (1 cargo each)", ship.items.length);
  add("Sealed crates", ship.delivery?.space ?? 0);
  add("Drone units", hold.droneUnits ?? 0);
  for (const { good, units } of hold.goods) add(good.name, units);
  for (const supply of hold.consumables ?? []) add(supply.name);
  for (const owned of ship.stowed) add(`${baseModule(owned).name} (packed)`);
  const lines = [...rows].map(([name, count]) => `${count} × ${name}`);
  if (!lines.length) lines.push("Hold empty");
  return [`CARGO   ${cargoUsed(ship, hold)} / ${cargoCapacity(ship)}`, ...lines].join("\n");
}

/** Set while an action from the panel redraws the screen. */
let reopen: PanelView | undefined;

// Shop actions and travel restart scenes. Remember only the last committed HUD values per game.
const previous = new WeakMap<Scene["game"], { seed: number; values: number[] }>();
const top = 8;
const height = 48;
const warning = "#ff7b7b";

/** Three nodes joined by a course, framed like the other boxes. It takes the energy box's place,
 * which only a fight uses, and ends where the screens' content does. */
function mapButton(scene: Scene, open: () => void) {
  const x = 1086, width = 170;
  const frame = scene.add.graphics();
  frame.fillStyle(0x080f20).fillRect(x + 3, top + 3, width - 6, height);
  frame.fillStyle(0x1e5567).fillRect(x + 3, top, width - 6, height).fillRect(x, top + 3, width, height - 6);
  frame.fillStyle(0x0e2c39).fillRect(x + 4, top + 2, width - 8, height - 4).fillRect(x + 2, top + 4, width - 4, height - 8);
  frame.fillStyle(0x071b26).fillRect(x + 6, top + 7, 34, 34);
  frame.fillStyle(0x6ec7ff).fillRect(x + 6, top, 32, 2);
  frame.lineStyle(2, colors.route)
    .lineBetween(x + 11, top + 33, x + 22, top + 15).lineBetween(x + 22, top + 15, x + 35, top + 27);
  frame.fillStyle(0x6ce1ca);
  for (const [dx, dy] of [[11, 33], [22, 15], [35, 27]]) frame.fillRect(x + dx! - 3, top + dy! - 3, 6, 6);
  const zone = scene.add.zone(x, top, width, height).setOrigin(0).setInteractive({ useHandCursor: true })
    .on("pointerdown", open);
  return [frame, zone, addText(scene, x + 47, top + 5, "MAP", 11, "#8fb4c2"),
    addText(scene, x + 47, top + 18, "Press M", 18)];
}

/**
 * The key resources as a strip of boxes, in the same place on every screen. In a fight the
 * numbers are the battle's own and energy joins them. Before a ship is picked the boxes are
 * empty. Returns how to show a newer state; a preview is of a state the player isn't in yet.
 */
export function drawShipStatus(
  scene: Scene,
  run: RunState,
  /** Shows a state the panel has changed. Without it the panel only shows. */
  change?: (next: RunState) => void,
): (next: RunState, preview?: boolean) => void {
  const inFight = run.stage.name === "battle";
  const background = scene.add.graphics();
  const outlines = scene.add.graphics();
  const bars = scene.add.graphics();
  const boxes: { x: number; width: number }[] = [];
  const values: GameObjects.Text[] = [];
  const last = Math.max(...Object.values(run.map).map(node => node.layer));
  const jump = currentNode(run).layer;
  background.fillStyle(0x071b26).fillRect(14, 2, 184, 60);
  const seed = addText(scene, 24, 38, `SEED  ${run.seed}`, 14, "#b1cada").setVisible(false);
  addText(scene, 24, 19, `ACT ${run.act ?? 1}   ·   JUMP ${jump}/${last}`, 15, "#bdeeff")
    .setInteractive()
    .on("pointerover", () => seed.setVisible(true))
    .on("pointerout", () => seed.setVisible(false));
  background.fillStyle(0x264757).fillRect(24, 56, 164, 3);
  if (last) background.fillStyle(0x6ce1ca).fillRect(24, 56, Math.round(164 * jump / last), 3);
  let left = 210;
  const box = (width: number, id: Parameters<typeof instrumentTexture>[1], label: string) => {
    const x = left;
    left += width + 5;
    // Stepped corners and a steel rim pick up the modules' bevel at native resolution.
    background.fillStyle(0x080f20).fillRect(x + 3, top + 3, width - 6, height);
    background.fillStyle(0x1e5567).fillRect(x + 3, top, width - 6, height).fillRect(x, top + 3, width, height - 6);
    background.fillStyle(0x0e2c39).fillRect(x + 4, top + 2, width - 8, height - 4)
      .fillRect(x + 2, top + 4, width - 4, height - 8);
    background.fillStyle(0x071b26).fillRect(x + 6, top + 7, 34, 34);
    background.fillStyle(0x6ec7ff).fillRect(x + 6, top, 32, 2);
    scene.add.image(x + 23, top + 24, instrumentTexture(scene, id));
    boxes.push({ x, width });
    return { x, label: addText(scene, x + 47, top + 5, label, 11, "#8fb4c2") };
  };
  const value = (x: number, color?: string) => {
    const text = addText(scene, x, top + 18, "", 18, color);
    values.push(text);
    return text;
  };

  const ship = box(212, "ship", "SHIP");
  const name = value(ship.x + 47);
  // Opening a different loadout recreates the scene. In battle only hull changes.
  let inspection: ReturnType<typeof shipInspection> | undefined;
  let inspecting = false;
  let currentHull = 0;
  let current = run;
  let pinned = false;
  const open = (view: PanelView) => {
    pinned = true;
    inspection?.hide();
    openShipPanel(scene, current, view, change && ((next, after) => {
      if (inFight) {
        // The results overlay refreshes in place, without restarting combat.
        inspection?.destroy();
        inspection = undefined;
        inspecting = false;
        change(next);
        open(after);
        return;
      }
      // The screen draws itself again, and the panel comes back with it.
      reopen = after;
      change(next);
    }), () => (pinned = false));
  };
  if (run.stage.name !== "pickShip") {
    scene.add.zone(ship.x, top, 212, height).setOrigin(0).setInteractive()
      .on("pointerdown", () => open({}))
      .on("pointerover", () => {
        if (pinned || current.stage.name === "pickShip") return;
        inspecting = true;
        inspection ??= shipInspection(scene, current.stage.ship, ship.x, top + height + 6);
        inspection.show(currentHull);
      })
      .on("pointerout", () => {
        inspecting = false;
        inspection?.hide();
      });
  }
  const hull = box(152, "hull", "HULL");
  const hullText = value(hull.x + 47);
  const cargo = box(164, "cargo", "CARGO");
  const cargoText = value(cargo.x + 47);
  const manifest = addText(scene, cargo.x, top + height + 6, "", 16)
    .setBackgroundColor("#0b2531").setPadding(16, 12).setLineSpacing(4)
    .setWordWrapWidth(360).setDepth(30).setVisible(false);
  let contents: (() => string) | undefined;
  scene.add.zone(cargo.x, top, 164, height).setOrigin(0).setInteractive()
    .on("pointerover", () => {
      if (contents) manifest.setText(contents()).setVisible(true);
    })
    .on("pointerout", () => manifest.setVisible(false));
  const fuel = value(box(98, "fuel", "FUEL").x + 47);
  const ammo = value(box(100, "ammo", "AMMO").x + 47);
  const credits = value(box(120, "credits", "CREDITS").x + 47);
  const energy = inFight ? box(128, "energy", "STORED") : undefined;
  const energyText = energy && value(energy.x + 47);

  const bar = (x: number, width: number, max: number, segments: { value: number; color: number }[]) =>
    addBar(scene, { x: x + 47, y: top + 39, width, height: 5 }, Math.max(1, max), segments, bars);

  // The route, on every screen but a fight and the map itself (T251). Stations are drawn by the map scene.
  const openRoute = () => {
    if (!canViewMap(current)) return;
    scene.scene.launch("route", { run: current, from: scene.scene.key });
    scene.scene.pause();
  };
  const route = run.stage.name === "travel" ? [] : mapButton(scene, openRoute);
  // M opens it too, and closes it again. The screen may have been drawn before.
  scene.input.keyboard?.off("keydown-M");
  if (route.length) scene.input.keyboard?.on("keydown-M", openRoute);

  const floating = new Map<number, GameObjects.Text>();
  const show = (state: RunState, preview = false) => {
    current = state;
    for (const part of route) part.setVisible(canViewMap(state));
    const { stage } = state;
    bars.clear().setAlpha(preview ? 0.5 : 1);
    outlines.clear();
    for (const text of values) text.setFontStyle(preview ? "italic" : "normal").setAlpha(preview ? 0.7 : 1);
    if (preview) {
      outlines.lineStyle(2, colors.upgrade);
      for (const { x, width } of boxes) outlines.strokeRect(x, top, width, height);
    }
    ship.label.setText(preview ? "PREVIEW" : "SHIP");
    if (stage.name === "pickShip") {
      previous.delete(scene.game);
      contents = undefined;
      manifest.setVisible(false);
      for (const text of values) text.setText("\u2014").setColor(colors.mutedText);
      bar(hull.x, 96, 1, []);
      bar(cargo.x, 108, 1, []);
      return;
    }
    const battle = stage.name === "battle" ? stage.battle : undefined;
    const hold = { consumables: state.consumables, droneUnits: battle?.droneUnits ?? state.droneUnits, fuel: battle?.fuel ?? state.fuel, ammo: battle?.ammo ?? state.ammo, goods: state.goods };
    contents = () => cargoManifest(stage.ship, hold);
    if (manifest.visible) manifest.setText(contents());
    cargo.label.setText(hold.droneUnits ? `CARGO · ${hold.droneUnits} DRONES` : "CARGO");
    const health = battle ? Math.max(0, battle.hull) : stage.ship.hull;
    if (!preview) {
      // Stored energy changes continuously. Only show discrete transactions and combat costs.
      const amounts = [health, hold.droneUnits ?? 0, hold.fuel, hold.ammo, state.credits];
      const prior = previous.get(scene.game);
      previous.set(scene.game, { seed: state.seed, values: amounts });
      if (prior?.seed === state.seed) amounts.forEach((amount, i) => {
        const change = amount - prior.values[i]!;
        if (!change) return;
        const { x, width } = boxes[i + 1]!;
        const label = (change > 0 ? "+" : "") + change + (i === 1 ? " drones" : "");
        floating.get(i)?.destroy();
        const text = addText(scene, x + width / 2, 73, label, 17, change > 0 ? "#91ffd1" : "#ffad99")
          .setBackgroundColor("#071b26").setPadding(6, 2).setOrigin(0.5).setDepth(16);
        floating.set(i, text);
        scene.tweens.add({ targets: text, y: 54, alpha: 0, delay: 480, duration: 620, onComplete: () => {
          if (floating.get(i) === text) { floating.delete(i); text.destroy(); }
        } });
      });
    }
    currentHull = health;
    if (inspecting) inspection?.show(health);
    const most = maxHull(stage.ship);
    const open = openCargo(stage.ship, hold);

    if (state.bounty) ship.label.setText(`Bounty ${state.bounty.credits}: ${state.bounty.name}`);
    // Back from the placeholders, which are muted.
    for (const [text, color] of [[name, colors.text], [hullText, colors.text], [credits, colors.text], [fuel, "#ff9f43"], [ammo, "#e8d84a"]] as const) {
      text.setColor(color);
    }
    name.setFontSize(18).setText(stage.ship.design.name);
    if (name.width > 158) name.setFontSize(Math.floor(18 * 158 / name.width));
    hullText.setText(`${health}/${most}`);
    cargoText
      .setText(`${cargoUsed(stage.ship, hold)}/${cargoCapacity(stage.ship)}`)
      .setColor(open.used > open.size ? warning : colors.text);
    fuel.setText(`${hold.fuel}`);
    ammo.setText(`${hold.ammo}`);
    credits.setText(`${state.credits}`);

    bar(hull.x, 96, most, [{ value: health, color: colors.hull }]);
    bar(cargo.x, 108, cargoCapacity(stage.ship), [
      { value: hold.fuel, color: colors.fuel },
      { value: hold.ammo * ammoSize(stage.ship), color: colors.ammo },
      { value: (hold.droneUnits ?? 0) * droneUnitSize, color: 0x54dbc7 },
      { value: hold.consumables?.reduce((total, item) => total + item.size, 0) ?? 0, color: colors.hull },
      { value: (stage.ship.delivery?.space ?? 0) + hold.goods.reduce((space, { good, units }) => space + units * good.size, 0), color: colors.goods },
      { value: stage.ship.items.length, color: colors.good },
      { value: stowedCargo(stage.ship), color: colors.upgrade },
    ]);
    if (!battle || !energy) return;
    // Every reactor's store together. The rows below show each on its own.
    const stored = battle.reactors.reduce((sum, reactor) => sum + reactor.energy, 0);
    const cap = battle.reactors.reduce((sum, reactor) => sum + reactor.energyCap, 0);
    bar(energy.x, 72, cap, [{ value: stored, color: colors.fuel }]);
    energyText?.setText(`${Math.floor(stored)}/${cap}`);
  };
  show(run);
  if (reopen) {
    const view = reopen;
    reopen = undefined;
    // After the screen has drawn the rest of itself.
    scene.events.once("postupdate", () => open(view));
  }
  return show;
}
