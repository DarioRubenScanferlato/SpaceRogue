// T274: four designs for setting energy, each drawn at play size in the fight and in the ship panel.
// Pictures for review only; no shipped screen uses this. Run from the repository root:
//   node tools/art/energyStudy.mjs
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const chrome = process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const font = (family, file) => `@font-face { font-family: "${family}"; font-weight: 500;
  src: url("${pathToFileURL(resolve("node_modules/@fontsource", file))}") format("woff2"); }`;

// The game's own colours, from src/scenes/theme.ts and the screens themselves.
const c = {
  background: "#04101a", panel: "#0e2c39", card: "#081f2b", header: "#133b49", track: "#134050",
  text: "#f1ead9", muted: "#acd0dc", blue: "#6ec7ff", red: "#ff6a4e",
  good: "#7bedce", bad: "#ffae85", heat: "#ff7a2f",
  // Same solid energy cells on both backgrounds (T264, T274).
  energy: "#8fdcff", energyLit: "#d0f4ff", empty: "#3a677f", bed: "#020e17",
};

/** The one moment every design shows. A setting step is 0.5 energy a second. */
const R1 = {
  name: "Lean burner", out: 3, stored: 0, cap: 8,
  modules: [
    { name: "Ion cannon", max: 2.5, set: 2.5, charge: 7.5, cost: 12.5 },
    // Stored energy is empty and the reactor has nothing spare, so it can't go higher.
    { name: "Pulse laser", max: 2.5, set: 1.5, charge: 2, cost: 6, limit: 1.5 },
  ],
};
const R2 = {
  name: "Twin-loop core", out: 4.5, stored: 11, cap: 14,
  modules: [
    { name: "Layered shield", max: 2, set: 0, charge: 3, cost: 8, timing: "Off 1.2s → ×3 charge for 2s", left: 0.6 },
    { name: "Vector jets", max: 1.5, set: 1.5, charge: 1, cost: 1, timing: "+35% dodge · 1.4s left", left: 0.7 },
    { name: "Plasma spark", max: 2.5, set: 2, charge: 4.5, cost: 10, stun: 1.5 },
  ],
};
const unable = (m) => Boolean(m.stun || m.nofuel);
const draw = (r) => r.modules.reduce((sum, m) => sum + (unable(m) ? 0 : m.set), 0);
const net = (r) => (r.nofuel ? 0 : r.out) - draw(r);
const signed = (n) => (n > 0 ? "+" : n < 0 ? "−" : "") + Math.abs(n);
const dry = (r) => ({ ...r, nofuel: true, stored: 0, modules: r.modules.map((m) => ({ ...m, nofuel: true, timing: undefined, stun: undefined })) });
const steps = (value) => Math.round(value * 2);

const esc = (s) => String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;");
const rect = (x, y, w, h, fill, extra = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
const text = (x, y, s, size = 14, fill = c.text, extra = "") =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" dominant-baseline="hanging" ${extra}>${esc(s)}</text>`;
const end = 'text-anchor="end"';
const mid = 'text-anchor="middle"';
const mono = 'font-family="IBM Plex Mono"';
const hatch = 'url(#blocked)';
const off = (x, y, w, h, lit, faded) =>
  rect(x, y, w, h, lit ? c.blue : c.card, `stroke="${faded ? c.track : c.blue}" stroke-width="1" rx="3"`) +
  `<g stroke="${lit ? c.background : faded ? c.track : c.blue}" stroke-width="2" fill="none"><path d="M${x + w / 2 - 4} ${y + h / 2 - 4} a6 6 0 1 0 8 0"/><path d="M${x + w / 2} ${y + h / 2 - 8} v8"/></g>`;

/** One rectangle per half unit. Round shared edges, including on vertical tracks. */
function meter(x, y, w, h, max, value, vertical = false, limit = max) {
  const count = steps(max);
  const length = vertical ? h : w;
  const edge = i => Math.round(i * length / count);
  const gap = length / count > 6 ? 2 : 1;
  let s = rect(x - 1, y - 1, w + 2, h + 2, c.bed);
  for (let i = 0; i < count; i++) {
    const span = edge(i + 1) - edge(i) - gap;
    const lit = Math.max(0, Math.min(1, value * 2 - i));
    const left = vertical ? x : x + edge(i);
    const top = vertical ? y + h - edge(i) - span : y;
    const width = vertical ? w : span;
    const height = vertical ? span : h;
    s += rect(left, top, width, height, c.empty);
    if (lit) {
      const fy = vertical ? top + height * (1 - lit) : top;
      const fw = vertical ? width : width * lit;
      s += rect(left, fy, fw, vertical ? height * lit : height, c.energy);
      if (height >= 6) s += rect(left, fy, fw, 2, c.energyLit);
    }
    if (i >= steps(limit)) s += rect(left, top, width, height, hatch);
  }
  return s;
}

function chargeBar(x, y, w, m) {
  return meter(x, y, w, 12, m.cost, m.charge) + text(x + w + 8, y, `${m.charge}/${m.cost}`, 12, c.muted);
}

// ---------------------------------------------------------------- A: power cells
function cells(x, y, m, [w, h]) {
  return off(x, y, 20, h, m.set === 0, unable(m)) +
    meter(x + 26, y, steps(m.max) * (w + 2), h, m.max, m.set, false, m.limit);
}
const underline = (x, y, w, m) => rect(x, y, w, 3, c.track) + rect(x, y, w * m.left, 3, c.good);
const statusOf = (m) => (m.stun ? `Stunned ${m.stun}s` : m.nofuel ? "No fuel" : m.limit !== undefined ? "No spare energy" : "");

function designA() {
  const fightControl = (m, y) =>
    text(584, y, `${m.set}/s`, 16, unable(m) ? c.muted : c.energy, end) + cells(436, y + 20, m, [15, 20]) +
    (m.timing ? underline(462, y + 44, 108, m) : "");
  const panelControl = (m, y) => cells(984, y + 6, m, [18, 28]);
  return { fight: rows(fightControl), panel: panel(panelControl) };
}

// ---------------------------------------------------------------- C: switch keys
function keys(x, y, m, h, valueWidth) {
  const key = (at, w, label, lit, dead, size = 12) =>
    rect(at, y, w, h, lit ? c.blue : dead ? c.card : c.header, `stroke="${dead ? c.track : c.blue}" rx="3"`) +
    rect(at + 2, y + h - 4, w - 4, 2, dead ? c.track : lit ? "#c9ecff" : "#1d5c73") +
    text(at + w / 2, y + (h - size) / 2 - 1, label, size, lit ? c.background : dead ? "#4f7480" : c.text, mid);
  const full = m.set === m.max;
  const top = m.limit !== undefined && m.set >= m.limit;
  let s = key(x, 30, "OFF", m.set === 0, unable(m), 11) + key(x + 33, 22, "−", false, m.set === 0 || unable(m), 15);
  const vx = x + 58;
  s += rect(vx, y, valueWidth, h, c.card) + text(vx + valueWidth / 2, y + 3, `${m.set}/s`, 14, unable(m) ? c.muted : c.energy, mid);
  s += meter(vx + 3, y + h - 7, valueWidth - 6, 4, m.max, m.set, false, m.limit);
  s += key(vx + valueWidth + 3, 22, "+", false, full || top || unable(m), 15) + key(vx + valueWidth + 28, 34, "MAX", full, top || unable(m), 11);
  return s;
}

function designC() {
  const fightControl = (m, y) => keys(422, y + 18, m, 26, 46) + (m.timing ? underline(422, y + 47, 162, m) : "");
  const panelControl = (m, y) => keys(980, y + 6, m, 29, 50);
  return { fight: rows(fightControl, 418), panel: panel(panelControl) };
}

// ---------------------------------------------------------------- the two screens, as rows
/** The fight's own layout: reactors above, then a row a module. The control sits where the slider is today. */
function rows(control, clip = 436) {
  let s = "";
  [R1, R2].forEach((r, i) => {
    const y = 176 + i * 52;
    s += text(24, y, `${i + 1}. ${r.name}`, 15) + text(176, y, `${signed(net(r))}/s`, 15, net(r) < 0 ? c.bad : c.good) +
      text(584, y, `${r.stored} of ${r.cap} stored`, 14, c.muted, end) + meter(24, y + 22, 560, 10, r.cap, r.stored) +
      (net(r) < 0 ? text(245, y, "Power limited", 13, c.bad) : "");
  });
  [...R1.modules.map((m) => [m, 1]), ...R2.modules.map((m) => [m, 2])].forEach(([m, reactor], i) => {
    const y = 296 + i * 70;
    s += text(24, y, `${m.name} (reactor ${reactor})`, 16) + text(Math.min(360, clip - 16), y + 1, statusOf(m), 13, m.stun ? c.heat : c.bad, end);
    s += chargeBar(24, y + 24, clip > 430 ? 340 : 320, m) + control(m, y);
    if (m.timing) s += text(24, y + 42, m.timing, 13, c.good);
  });
  return s;
}

const panelRows = { header: 42, row: 42 };
/** The ship panel: the next fight above, and the same controls as they look when it is opened in a fight. */
function panel(control, extraColumn = true) {
  const next = [R1, dry(R2)];
  let s = text(690, 132, "NEXT FIGHT", 13, c.muted);
  const stat = (x, title, value, color = c.text) => rect(x, 152, 148, 56, c.card) + text(x + 12, 159, title, 13, c.muted) + text(x + 12, 178, value, 22, color);
  const out = next.reduce((n, r) => n + (r.nofuel ? 0 : r.out), 0);
  const asked = next.reduce((n, r) => n + draw(r), 0);
  s += stat(690, "OUTPUT", `${out}/s`) + stat(846, "DRAW", `${asked}/s`) + stat(1002, "SHORTFALL", `${signed(out - asked)}/s`, c.bad);
  s += text(700, 218, "MODULE", 13, c.muted) + (extraColumn ? text(966, 218, "DRAW", 13, c.muted, end) : "") + text(1070, 218, "ALLOCATION", 13, c.muted, mid);
  let y = 238;
  next.forEach((r, i) => {
    s += rect(690, y, 460, 36, c.header) + text(700, y + 9, `R${i + 1}   ${r.name}`, 15, "#92dbf9") +
      text(1010, y + 11, r.nofuel ? "no fuel" : `${r.stored} / ${r.cap} stored`, 13, r.nofuel ? c.bad : c.muted, end) +
      text(1140, y + 9, r.nofuel ? "0 out" : `${signed(net(r))}/s`, 15, r.nofuel || net(r) < 0 ? c.bad : c.good, end);
    y += panelRows.header;
    for (const m of r.modules) {
      s += text(700, y + 8, m.name, 16) + (extraColumn ? text(966, y + 8, `${unable(m) ? 0 : m.set}/s`, 16, c.muted, end) : "") + control(m, y);
      y += panelRows.row;
    }
  });
  s += rect(690, y + 4, 460, 1, "#2b6272") + text(690, y + 12, "OPENED DURING A FIGHT  ·  read only, same controls", 13, c.muted);
  y += 32;
  for (const m of [R2.modules[2], R2.modules[0], R2.modules[1]]) {
    s += text(700, y + 8, m.name, 16) + text(966, y + (m.timing ? 2 : 10), statusOf(m) || "", 13, c.heat, end) +
      (m.timing ? text(966, y + 24, m.timing, 11, c.good, end) : "") + control(m, y);
    y += panelRows.row;
  }
  return s;
}

// ---------------------------------------------------------------- B: throttle levers
/** One vertical lever. The handle is dragged, or a notch clicked. `charge` is a thin bar beside the slot. */
function lever(x, y, height, m, width) {
  const n = steps(2.5); // Every slot is as long as the biggest module's, so levels compare.
  const gap = height / n;
  const at = (i) => y + height - i * gap;
  const centre = x + width / 2;
  const size = steps(m.max);
  let s = meter(centre - 7, at(size), 14, gap * size, m.max, m.set, true, m.limit);
  for (let i = 0; i <= size; i++) s += rect(centre - 20, at(i) - 1, 9, 2, c.muted);
  const h = at(steps(m.set));
  s += rect(centre - 18, h - 8, 36, 16, unable(m) ? "#53707a" : "#bfe6ff", `stroke="${c.background}" rx="4"`) +
    rect(centre - 12, h - 1, 24, 2, c.background) + text(centre - 24, at(0) - 6, "0", 12, c.muted, end);
  s += meter(centre + 24, y, 9, height, m.cost, m.charge, true);
  return s;
}
function bank(x, y, width, height, groups, column) {
  let s = "";
  let left = x;
  groups.forEach((r, i) => {
    const w = column * r.modules.length;
    s += rect(left, y, w - 6, 52, c.header) + text(left + 8, y + 6, `R${i + 1} ${r.name}`, 13, "#92dbf9") +
      text(left + 8, y + 28, r.nofuel ? "no fuel" : `${signed(net(r))}/s  ·  ${r.stored}/${r.cap}`, 14, r.nofuel || net(r) < 0 ? c.bad : c.good);
    s += meter(left, y + 50, w - 6, 6, r.cap, r.stored);
    r.modules.forEach((m, j) => {
      const at = left + j * column;
      const middle = at + column / 2 - 3;
      s += rect(at, y + 60, column - 6, height + 118, c.card, 'opacity="0.55"') + rect(at, y + 60, column - 6, 1, c.track);
      s += text(middle, y + 68, m.name, 13, c.text, mid);
      s += lever(at - 3, y + 104, height, m, column);
      s += text(middle, y + 112 + height, `${m.set}/s`, 16, unable(m) ? c.muted : c.energy, mid);
      s += text(middle, y + 134 + height, statusOf(m).replace("No spare energy", "No spare"), 12, m.stun ? c.heat : c.bad, mid);
      if (m.timing) {
        const [a, b] = m.timing.includes("Off") ? ["×3 in 1.2s", ""] : ["dodge 1.4s", ""];
        s += text(middle, y + 134 + height, a + b, 12, c.good, mid) + underline(at + 8, y + 152 + height, column - 22, m);
      }
      s += text(middle, y + 160 + height, `${m.charge}/${m.cost}`, 11, c.muted, mid);
    });
    left += w + 4;
  });
  return s;
}

function designB() {
  const fight = bank(24, 196, 560, 250, [R1, R2], 111);
  const next = [R1, dry(R2)];
  const out = next.reduce((n, r) => n + (r.nofuel ? 0 : r.out), 0);
  const asked = next.reduce((n, r) => n + draw(r), 0);
  const stat = (x, title, value, color = c.text) => rect(x, 134, 148, 52, c.card) + text(x + 12, 140, title, 13, c.muted) + text(x + 12, 158, value, 21, color);
  let s = stat(690, "OUTPUT", `${out}/s`) + stat(846, "DRAW", `${asked}/s`) + stat(1002, "SHORTFALL", `${signed(out - asked)}/s`, c.bad);
  s += text(690, 192, "NEXT FIGHT", 13, c.muted) + bank(690, 210, 460, 122, next, 91);
  s += rect(690, 512, 460, 1, "#2b6272") + text(690, 520, "OPENED DURING A FIGHT  ·  stunned and timed levers", 13, c.muted);
  [R2.modules[2], R2.modules[0], R2.modules[1]].forEach((m, i) => {
    const at = 700 + i * 150;
    s += text(at + 40, 544, m.name, 13, c.text, mid) + lever(at, 578, 80, m, 80) +
      text(at + 40, 670, `${m.set}/s`, 15, unable(m) ? c.muted : c.energy, mid) +
      text(at + 40, 692, m.stun ? statusOf(m) : m.timing.includes("Off") ? "×3 in 1.2s" : "dodge 1.4s", 12, m.stun ? c.heat : c.good, mid);
  });
  return { fight, panel: s };
}

// ---------------------------------------------------------------- D: one bar a reactor
/** The reactor's output as a length, with each module's draw as a block on it. Past the mark is shortfall. */
function bus(x, y, width, height, r) {
  const unit = width / 6; // 6 energy a second across, the same for every reactor.
  const out = r.nofuel ? 0 : r.out;
  let s = meter(x, y, width, height, 6, draw(r));
  let at = x;
  let labels = "";
  r.modules.forEach((m) => {
    if (!m.set || unable(m)) return;
    const w = m.set * unit;
    s += rect(at + w - 3, y - 2, 4, height + 4, c.background);
    labels += rect(at + 4, y + 3, w - 11, height - 6, c.energy) +
      text(at + 7, y + (height - 13) / 2, w > 100 ? `${m.name} ${m.set}` : `${m.set}`, 13, c.background);
    at += w;
  });
  s += labels;
  // What is asked past the output is striped along the foot of its blocks and boxed in red.
  if (at > x + out * unit) s += rect(x + out * unit, y + height - 7, at - x - out * unit, 7, hatch) + rect(x + out * unit, y - 2, at - x - out * unit, height + 4, "none", `stroke="${c.red}" stroke-width="2"`);
  s += rect(x + out * unit - 1, y - 6, 3, 6, c.text) + rect(x + out * unit - 1, y + height, 3, 6, c.text) + text(x + out * unit, y + height + 8, r.nofuel ? "no fuel: nothing to share" : `makes ${r.out}/s`, 12, r.nofuel ? c.bad : c.muted, r.nofuel ? "" : mid);
  return s;
}
function chip(x, y, m, h) {
  const step = (at, label, dead) => rect(at, y, 26, h, dead ? c.card : c.header, `stroke="${dead ? c.track : c.blue}" rx="3"`) +
    text(at + 13, y + (h - 15) / 2 - 1, label, 15, dead ? "#4f7480" : c.text, mid);
  return off(x, y, 24, h, m.set === 0, unable(m)) + step(x + 28, "−", m.set === 0 || unable(m)) +
    meter(x + 58, y + h - 7, 56, 5, m.max, m.set, false, m.limit) +
    text(x + 67, y + 2, `${m.set}/s`, 15, unable(m) ? c.muted : c.text) +
    step(x + 118, "+", m.set === m.max || unable(m) || (m.limit !== undefined && m.set >= m.limit));
}
function designD() {
  let fight = "";
  [R1, R2].forEach((r, i) => {
    const y = 168 + i * 70;
    fight += text(24, y, `${i + 1}. ${r.name}`, 15) + text(176, y, `${signed(net(r))}/s`, 15, net(r) < 0 ? c.bad : c.good) +
      text(584, y, `${r.stored} of ${r.cap} stored`, 14, c.muted, end) + bus(24, y + 22, 560, 24, r);
  });
  [...R1.modules.map((m) => [m, 1]), ...R2.modules.map((m) => [m, 2])].forEach(([m, reactor], i) => {
    const y = 318 + i * 70;
    fight += text(24, y, `${m.name} (reactor ${reactor})`, 16) + text(420, y + 1, statusOf(m), 13, m.stun ? c.heat : c.bad, end);
    fight += chargeBar(24, y + 24, 340, m) + chip(438, y + 16, m, 28) + (m.timing ? underline(438, y + 48, 144, m) + text(24, y + 42, m.timing, 13, c.good) : "");
  });
  const next = [R1, dry(R2)];
  const out = next.reduce((n, r) => n + (r.nofuel ? 0 : r.out), 0);
  const asked = next.reduce((n, r) => n + draw(r), 0);
  const stat = (x, title, value, color = c.text) => rect(x, 130, 148, 46, c.card) + text(x + 12, 135, title, 12, c.muted) + text(x + 12, 152, value, 19, color);
  let s = stat(690, "OUTPUT", `${out}/s`) + stat(846, "DRAW", `${asked}/s`) + stat(1002, "SHORTFALL", `${signed(out - asked)}/s`, c.bad);
  let y = 182;
  next.forEach((r, i) => {
    s += text(690, y, `R${i + 1}   ${r.name}`, 15, "#92dbf9") + text(1150, y, r.nofuel ? "no fuel" : `${r.stored} / ${r.cap} stored`, 13, r.nofuel ? c.bad : c.muted, end) + bus(690, y + 22, 460, 22, r);
    y += 68;
    for (const m of r.modules) {
      s += text(700, y + 7, m.name, 16) + chip(1006, y + 2, m, 30);
      y += 36;
    }
    y += 6;
  });
  s += rect(690, y, 460, 1, "#2b6272") + text(690, y + 6, "OPENED DURING A FIGHT", 13, c.muted);
  y += 26;
  for (const m of [R2.modules[2], R2.modules[0], R2.modules[1]]) {
    s += text(700, y + 7, m.name, 16) + text(996, y + (m.timing ? 2 : 9), statusOf(m), 13, c.heat, end) + (m.timing ? text(996, y + 20, m.timing, 11, c.good, end) : "") + chip(1006, y + 2, m, 30);
    y += 34;
  }
  return { fight, panel: s };
}

// ---------------------------------------------------------------- the sheets
const designs = [
  ["a-cells", "A · Power cells", "One cell for each 0.5/s. Click a cell to set it, the switch for off, wheel for one step.", designA],
  ["b-levers", "B · Throttle levers", "A lever a module, grouped by reactor. Drag the handle or click a notch. Charge fills beside it.", designB],
  ["c-keys", "C · Switch keys", "OFF, −, + and MAX keys around a lit readout. One click reaches either end.", designC],
  ["d-bar", "D · Reactor bar", "Each reactor's output is one bar and every module takes a block of it. Drag a block's edge or press − +.", designD],
];

function sheet(title, how, { fight, panel }) {
  return `<!doctype html><meta charset="utf-8"><style>
${font("Chakra Petch", "chakra-petch/files/chakra-petch-latin-500-normal.woff2")}
${font("IBM Plex Mono", "ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2")}
html, body { margin: 0; } svg { display: block; font-family: "Chakra Petch"; font-weight: 500; }
</style><svg width="1280" height="720" viewBox="0 0 1280 720">
<defs><pattern id="blocked" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="none"/><rect width="2" height="6" fill="#ffae85" opacity="0.7"/></pattern></defs>
${rect(0, 0, 1280, 720, c.background)}
${text(24, 20, title, 30)}${text(24, 62, how, 17, c.muted)}
${text(24, 100, "IN A FIGHT", 15, c.blue)}${text(690, 100, "IN THE SHIP PANEL, POWER TAB", 15, c.blue)}
${rect(668, 122, 508 - 4, 592, c.panel, 'stroke="#3d7a8f"')}
${fight}${panel}
</svg>`;
}

const work = mkdtempSync(join(tmpdir(), "energy-study-"));
for (const [file, title, how, design] of designs) {
  const page = join(work, `${file}.html`);
  writeFileSync(page, sheet(title, how, design()));
  const out = resolve(`docs/design/pictures/t274-${file}.png`);
  const done = spawnSync(chrome, ["--headless=new", "--mute-audio", "--hide-scrollbars", "--allow-file-access-from-files",
    "--force-device-scale-factor=1", "--window-size=1280,720", "--virtual-time-budget=3000", `--user-data-dir=${join(work, "profile")}`,
    `--screenshot=${out}`, pathToFileURL(page).href], { timeout: 60000 });
  if (done.status !== 0) throw new Error(`Chrome failed on ${file}: ${done.stderr}`);
  console.log(out);
}
rmSync(work, { recursive: true, force: true });
