import type { Scene } from "phaser";
import { allocationLimit, allocationStep, energyFlow, maxAllocation, powered } from "../game/battle";
import { openingPower, type RunState } from "../game/run";
import { runConfig } from "./runConfig";
import { colors } from "./theme";
import { addButton, addText } from "./ui";

const amount = (n: number) => Number(n.toFixed(2));
const sign = (n: number) => amount(n) > 0 ? "+" : "";
const tint = (n: number) => amount(n) < 0 ? "#ffae85" : "#7bedce";

/** T292. Keep the scene visible through the surface and all controls fully opaque. */
export function powerGlass(scene: Scene, x: number, y: number, w: number, h: number, surface: "panel" | "stat" | "reactor") {
  const panel = surface === "panel";
  const [color, alpha, light] = panel ? [0x041623, 0.815, 0.07] as const
    : surface === "stat" ? [0x021420, 0.85, 0.042] as const : [0x144159, 0.75, 0.03] as const;
  const face = scene.add.rectangle(x, y, w, h, color, alpha).setOrigin(0).setStrokeStyle(1, 0x437087);
  const shine = scene.add.graphics();
  shine.fillGradientStyle(0x9fe5ff, 0x9fe5ff, 0x9fe5ff, 0x9fe5ff, light, 0.018, 0, 0.005)
    .fillRect(x + 1, y + 1, w - 2, h - 2);
  shine.fillStyle(0xc3eeff, panel ? 0.72 : 0.46).fillRect(x + 1, y + 1, w - 2, 1);
  shine.fillStyle(0xbdeaff, 0.19).fillRect(x + 1, y + 2, 1, h - 4);
  shine.fillStyle(0x010b13, 0.8).fillRect(x + 1, y + h - 2, w - 2, 1);
  if (panel) shine.fillStyle(0xc5efff, 0.04).fillTriangle(x + 2, y + 2, x + w * 0.58, y + 2, x + 2, y + 85);
  return face;
}

/** A separate page keeps the power controls in the same place as cargo grows. */
export function drawPowerPanel(
  scene: Scene, run: RunState, page: number, glass: boolean,
  edit: ((uid: number, rate: number) => void) | undefined, turn: (page: number) => void,
) {
  const active = run.stage.name === "battle" && run.stage.battle.outcome !== "won" ? run.stage.battle : undefined;
  const state = active ?? openingPower(runConfig, run);
  const flows = state.reactors.map(reactor => ({ reactor, ...energyFlow(state, reactor) }));
  const total = flows.reduce((sum, f) => sum + f.produced, 0);
  const net = flows.reduce((sum, f) => sum + f.net, 0);
  const modules = powered(state);
  const label = (x: number, y: number, text: string) => addText(scene, x, y, text, 13, colors.mutedText);
  label(690, 136, active ? "COMBAT SNAPSHOT" : "NEXT FIGHT");
  const stat = (x: number, title: string, value: string, color = colors.text) => {
    if (glass) powerGlass(scene, x, 163, 148, 65, "stat");
    else scene.add.rectangle(x, 163, 148, 65, 0x081f2b).setOrigin(0);
    label(x + 12, 170, title);
    addText(scene, x + 12, 189, value, 23, color);
  };
  stat(690, "OUTPUT", `${amount(total)}/s`);
  stat(846, "DRAW", `${amount(total - net)}/s`);
  stat(1002, amount(net) < 0 ? "SHORTFALL" : amount(net) > 0 ? "SURPLUS" : "BALANCE",
    `${sign(net)}${amount(net)}/s`, tint(net));

  const rows: ((y: number) => void)[] = [];
  const perPage = 8;
  flows.forEach(({ reactor, users, net, produced }, index) => {
    const header = (y: number) => {
      if (glass) powerGlass(scene, 690, y, 460, 36, "reactor");
      else scene.add.rectangle(690, y, 460, 36, 0x133b49).setOrigin(0);
      const title = addText(scene, 700, y + 8, `R${index + 1}   ${reactor.name}`, 15, "#92dbf9");
      if (title.width > 156) title.setScale(156 / title.width);
      label(flows.length === 1 ? 1140 : 952, y + 10, `${amount(reactor.energy)} / ${reactor.energyCap} stored`).setOrigin(1, 0);
      if (flows.length > 1) {
        label(1072, y + 10, `${amount(produced)} out   ${amount(produced - net)} draw`).setOrigin(1, 0);
        addText(scene, 1140, y + 8, `${sign(net)}${amount(net)}/s`, 15, tint(net)).setOrigin(1, 0);
      }
    };
    if (rows.length % perPage === perPage - 1 && users.length) rows.push(() => {});
    rows.push(header);
    for (const { uid, name, rate } of users) {
      if (rows.length % perPage === 0) rows.push(header);
      const part = modules.find(m => m.uid === uid)!;
      const limit = allocationLimit(state, reactor, part);
      const max = maxAllocation(part);
      rows.push(y => {
        const title = addText(scene, 700, y + 7, name, 16);
        if (title.width > 198) title.setScale(198 / title.width);
        addText(scene, 966, y + 7, `${amount(rate)}/s`, 16, colors.mutedText).setOrigin(1, 0);
        if (!max) return;
        const value = part.allocation;
        const width = 196 * value / max;
        scene.add.rectangle(700, y + 31, 196, 3, 0x244a59).setOrigin(0);
        if (width) scene.add.rectangle(700, y + 31, width, 3, colors.route).setOrigin(0);
        addText(scene, 1070, y + 6, `${value}/s`, 17, "#9edfff").setOrigin(0.5, 0);
        if (!edit || active) return;
        const button = (x: number, text: string, target: number) => {
          const enabled = target >= 0 && target <= limit;
          addButton(scene, { x, y: y + 2, width: 36, height: 30 }, text,
            () => { if (enabled) edit(uid, target); }, enabled);
        };
        button(990, "−", value - allocationStep);
        button(1114, "+", value + allocationStep);
      });
    }
  });
  label(700, 241, "MODULE");
  label(966, 241, "DRAW").setOrigin(1, 0);
  label(1070, 241, "ALLOCATION").setOrigin(0.5, 0);
  const pages = Math.ceil(rows.length / perPage);
  rows.slice(page * perPage, (page + 1) * perPage).forEach((draw, index) => draw(266 + index * 42));
  if (pages > 1) addButton(scene, { x: 930, y: 614, width: 220, height: 28 }, `Next page  ${page + 1} / ${pages}`,
    () => turn((page + 1) % pages));
}
