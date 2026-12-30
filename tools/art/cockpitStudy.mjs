// T277: four cockpit panels, each drawn under a real fight and in the ship panel.
// Pictures for review only; no shipped screen uses this. Run from the repository root:
//   node tools/art/cockpitStudy.mjs
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const chrome = process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const face = (family, file) => `@font-face { font-family: "${family}"; font-weight: 500;
  src: url("${pathToFileURL(resolve("node_modules/@fontsource", file))}") format("woff2"); }`;
const backdrop = (name) => `data:image/png;base64,${readFileSync(`tools/art/backdrops/${name}.png`).toString("base64")}`;

const c = {
  space: "#04101a", text: "#f1ead9", muted: "#acd0dc", dim: "#5d8290", blue: "#6ec7ff", amber: "#ffb03a",
  red: "#ff6a4e", good: "#7bedce", glass: "#06151f", track: "#134050",
  weapon: "#ff414d", shield: "#27edff", thrusters: "#4fe3b4", drone: "#ff90ce",
};
// Alloys from src/scenes/art/shipPalettes.ts.
const ferric = { light: "#cfd9e0", mid: "#8a9ba8", shadow: "#5b6d7a", deep: "#38474f", mech: "#2a3742", outline: "#101c24", trim: "#ffb03a" };
const obsidian = { light: "#5b6d7a", mid: "#38474f", shadow: "#2a3742", deep: "#1d2830", mech: "#141d24", outline: "#080e13", trim: "#e5623f" };

// ---------------------------------------------------------------- the moment every picture shows
const reactors = [
  { name: "Fission core", stored: 3.7, cap: 12, net: "+0.5", low: false },
  { name: "Twin-loop core", stored: 7, cap: 14, net: "−1", low: true },
];
const modules = [
  { name: "Pulse laser", r: 1, max: 5, set: 5, color: c.weapon, charge: 0.66, value: "5/7.5" },
  { name: "Ion cannon", r: 1, max: 5, set: 4, color: c.weapon, charge: 0.64, value: "8/12.5" },
  { name: "Plasma spark", r: 2, max: 5, set: 5, color: c.weapon, charge: 0.6, value: "6/10", key: "RELEASE" },
  { name: "Surge lattice", r: 2, max: 2, set: 1, color: c.shield, charge: 0.75, value: "2/3 pts", key: "OVERCLOCK" },
  { name: "Vector jets", r: 2, max: 3, set: 0, color: c.thrusters, charge: 0, value: "+35% ready" },
  { name: "Strike port", r: 1, max: 2, set: 2, color: c.drone, charge: 0.4, value: "Launch 3s" },
];
const guns = [
  { name: "Tow drone 1", damage: "1 dmg", time: "2.0s", part: 0.7 },
  { name: "Tow drone 2", damage: "1 dmg", time: "5.0s", part: 0.2 },
  { name: "Tow drone 3", damage: "below half hull", time: "—", part: 0 },
];
const supplies = ["DECOY ×1", "CHAFF ×2", "EXIT FORM ×1"];

// ---------------------------------------------------------------- pieces
const esc = (s) => String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;");
const rect = (x, y, w, h, fill, extra = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
const text = (x, y, s, size = 14, fill = c.text, extra = "") =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" dominant-baseline="hanging" ${extra}>${esc(s)}</text>`;
const end = 'text-anchor="end"';
const mid = 'text-anchor="middle"';
const circle = (x, y, r, fill, extra = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
const image = (href, x = 0, y = 0, w = 1280, h = 720, clip = "") => `<image href="${href}" x="${x}" y="${y}" width="${w}" height="${h}" ${clip}/>`;

/** Little deterministic noise for wear, so a picture draws the same each time. */
const noise = (x, y) => Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;

/** A raised metal plate in 3px art pixels: lit top and left, shaded bottom and right, wear and rivets. */
function plate(x, y, w, h, a, { rivets = true, seams = 0 } = {}) {
  let s = rect(x, y, w, h, a.outline) + rect(x + 3, y + 3, w - 6, h - 6, a.shadow) +
    rect(x + 3, y + 3, w - 6, 3, a.mid) + rect(x + 3, y + 3, 3, h - 6, a.mid) +
    rect(x + 3, y + h - 6, w - 6, 3, a.deep) + rect(x + w - 6, y + 3, 3, h - 6, a.deep);
  for (let i = x + 9; i < x + w - 9; i += 9) {
    for (let j = y + 9; j < y + h - 9; j += 9) {
      const n = noise(i, j);
      if (n > 0.965) s += rect(i, j, 6, 3, a.mid, 'opacity="0.55"');
      else if (n < 0.035) s += rect(i, j, 3, 3, a.deep);
    }
  }
  for (let i = 1; i <= seams; i++) {
    const at = x + Math.round((w * i) / (seams + 1) / 3) * 3;
    s += rect(at, y + 6, 3, h - 12, a.deep) + rect(at + 3, y + 6, 3, h - 12, a.mid);
  }
  if (rivets) for (const [i, j] of [[x + 9, y + 9], [x + w - 15, y + 9], [x + 9, y + h - 15], [x + w - 15, y + h - 15]]) s += rect(i, j, 6, 6, a.light) + rect(i + 3, j + 3, 3, 3, a.outline);
  return s;
}
/** A hole in a plate: dark glass or a slot, shaded along its top. */
const well = (x, y, w, h, fill = c.glass, a = ferric) => rect(x - 3, y - 3, w + 6, h + 6, a.outline) + rect(x, y, w, h, fill) +
  rect(x, y, w, 3, "#000", 'opacity="0.45"') + rect(x - 3, y + h + 3, w + 6, 3, a.light, 'opacity="0.5"');
/** A stamped name on the metal. */
const stamp = (x, y, s, a = ferric, size = 12) => text(x + 1, y + 1, s, size, a.light, 'opacity="0.35" letter-spacing="2"') + text(x, y, s, size, a.outline, 'letter-spacing="2"');
const lamp = (x, y, color, lit = true) => rect(x, y, 9, 9, ferric.outline) + rect(x + 3, y + 3, 3, 3, lit ? color : "#29404a") + (lit ? rect(x - 1, y - 1, 11, 11, color, 'opacity="0.25"') : "");
const bar = (x, y, w, h, part, color) => rect(x, y, w, h, c.track) + rect(x, y, Math.round(w * part), h, color) +
  Array.from({ length: Math.floor(w / 18) }, (_, i) => rect(x + (i + 1) * 18, y, 2, h, c.glass)).join("");
/** T274's power cells: one for each half unit. */
function cells(x, y, m, w = 12, h = 16) {
  let s = "";
  for (let i = 0; i < m.max; i++) {
    const left = x + i * (w + 3);
    s += `<path d="M${left + 3} ${y} h${w} l-3 ${h} h-${w} z" fill="${i < m.set ? c.amber : "#0c2a36"}" stroke="${i < m.set ? "#ffd79a" : "#2b6272"}"/>`;
  }
  return s;
}
const key = (x, y, w, h, label, { a = ferric, color = c.text, size = 13 } = {}) =>
  plate(x, y, w, h, a, { rivets: false }) + text(x + w / 2, y + (h - size) / 2 - 1, label, size, color, mid);
/** A round gauge: the needle is the stored energy. */
function dial(x, y, r, part, net, low) {
  const at = (p, len) => { const t = Math.PI * (0.8 + 1.4 * p); return [x + Math.cos(t) * len, y + Math.sin(t) * len]; };
  let s = circle(x, y, r + 6, ferric.outline) + circle(x, y, r + 3, ferric.light) + circle(x, y, r, c.glass);
  for (let i = 0; i <= 10; i++) { const [a, b] = at(i / 10, r - 4), [d, e] = at(i / 10, r - (i % 5 ? 8 : 12)); s += `<line x1="${a}" y1="${b}" x2="${d}" y2="${e}" stroke="${c.dim}" stroke-width="2"/>`; }
  const [nx, ny] = at(part, r - 9);
  s += `<line x1="${x}" y1="${y}" x2="${nx}" y2="${ny}" stroke="${c.amber}" stroke-width="3"/>` + circle(x, y, 5, ferric.mid);
  return s + text(x, y + r * 0.35, `${net}/s`, 14, low ? c.red : c.good, mid);
}
/** The panel's three totals, as the Power tab shows them today. */
const totals = (x, y, w = 270) => rect(x, y, w, 18, c.glass) + text(x + 8, y + 3, "OUTPUT 7.5/s", 12, c.text) +
  text(x + 100, y + 3, "DRAW 8/s", 12, c.text) + text(x + w - 8, y + 3, "SHORTFALL −0.5/s", 12, c.red, end);
const supplyKeys = (x, y, w, a = ferric) => supplies.map((label, i) => key(x + i * (w + 6), y, w, 36, label, { a, size: 12 })).join("");
const moduleName = (m) => `${m.name}${m.color === c.weapon ? " → Hull" : ""}`;

// ---------------------------------------------------------------- A: the console
function consoleFight() {
  const a = ferric;
  let s = rect(0, 278, 1280, 442, c.space) + plate(8, 278, 1264, 434, a, { seams: 0 });
  // left: reactor dials
  s += stamp(30, 292, "POWER");
  reactors.forEach((r, i) => {
    const y = 364 + i * 130;
    s += dial(100, y, 40, r.stored / r.cap, r.net, r.low) + text(100, y + 50, `R${i + 1} ${r.name}`, 12, c.text, mid) + text(100, y + 66, `${r.stored} of ${r.cap}`, 12, c.text, mid);
  });
  // middle: a switch row a module
  s += stamp(188, 292, "MODULES");
  modules.forEach((m, i) => {
    const y = 312 + i * 53;
    s += well(188, y, 640, 45) + lamp(196, y + 8, m.color, m.set > 0) + text(212, y + 5, `${moduleName(m)}`, 15) + text(212, y + 27, `R${m.r}`, 11, c.dim) +
      rect(378, y + 4, 20, 18, "#154256") + text(388, y + 5, "?", 13, c.text, mid) +
      bar(410, y + 9, 200, 12, m.charge, m.color) + text(410, y + 26, m.value, 12, c.muted) +
      cells(624, y + 8, m) + text(716, y + 9, `${m.set / 2}/s`, 15, "#ffd79a");
    if (m.key) s += key(752, y + 6, 72, 32, m.key, { size: 11, color: "#ffd76a" });
  });
  // right: the enemy on a round-cornered scope
  s += stamp(852, 292, "TARGET SCOPE") + well(852, 312, 400, 204, "#051a14");
  for (let j = 318; j < 510; j += 6) s += rect(852, j, 400, 1, "#4fe3b4", 'opacity="0.07"');
  s += text(866, 322, "Energy 3.0/3 · +3/s", 13, c.good) + rect(1100, 318, 84, 20, "#0d3a2c") + text(1108, 321, "Behaviour ?", 12) + rect(1192, 318, 52, 20, "#0d3a2c") + text(1198, 321, "Aim ?", 12);
  guns.forEach((g, i) => {
    const y = 352 + i * 52;
    s += text(866, y, `${g.name} · ${g.damage}`, 15) + text(1238, y, g.time === "—" ? "waiting" : `fires ${g.time}`, 15, g.part > 0.6 ? c.red : c.muted, end) + bar(866, y + 22, 372, 10, g.part, c.amber);
  });
  // the lip: supplies, escape under a guard, speed and the big button
  s += supplyKeys(852, 528, 128);
  s += stamp(852, 586, "ESCAPE") + well(852, 604, 190, 44, "#2a1212") + key(858, 608, 178, 36, "Escape · in 4.2s", { a: obsidian });
  for (let i = 0; i < 8; i++) s += rect(852 + i * 24, 652, 12, 9, c.amber) + rect(864 + i * 24, 652, 12, 9, ferric.outline);
  s += stamp(1062, 586, "SPEED");
  ["1", "2", "4"].forEach((n, i) => { s += key(1062 + i * 40, 604, 36, 44, n, { color: i ? c.muted : "#ffd76a", size: 18 }); });
  s += circle(1220, 626, 40, ferric.outline) + circle(1220, 626, 36, "#e5623f") + circle(1220, 621, 30, "#ffb03a") + text(1220, 612, "PAUSE", 13, "#21120a", mid) + text(1220, 672, "space", 12, a.outline, mid);
  s += text(188, 678, "Vector jets: ×3 charge ready. Messages show here.", 13, c.glass);
  return s;
}
function consolePanel() {
  const a = ferric;
  let s = plate(678, 130, 496, 536, a);
  s += stamp(696, 144, "POWER · NEXT FIGHT") + totals(880, 140);
  reactors.forEach((r, i) => {
    const x = 750 + i * 250;
    s += dial(x, 204, 34, r.stored / r.cap, r.net, r.low) + text(x + 48, 182, `R${i + 1} ${r.name}`, 12, c.glass) + text(x + 48, 200, `${r.stored} of ${r.cap}`, 12, c.glass) + text(x + 48, 218, "stored", 12, c.glass);
  });
  modules.forEach((m, i) => {
    const y = 262 + i * 62;
    s += well(696, y, 460, 52) + lamp(704, y + 10, m.color, m.set > 0) + text(720, y + 8, m.name, 16) + text(720, y + 31, `R${m.r}`, 11, c.dim) +
      key(880, y + 10, 30, 32, "−", { size: 16 }) + cells(924, y + 16, m, 13, 20) + key(1020, y + 10, 30, 32, "+", { size: 16 }) + text(1146, y + 18, `${m.set / 2}/s`, 16, "#ffd79a", end);
  });
  return s;
}

// ---------------------------------------------------------------- B: the canopy
/** Window struts around the flight area and a sill; the controls keep their places, sunk into the sill. */
function struts(a) {
  const beam = (points) => `<polygon points="${points}" fill="${a.shadow}" stroke="${a.outline}" stroke-width="3"/>`;
  return beam("0,110 14,110 46,268 22,272") + beam("1280,110 1266,110 1234,268 1258,272") + beam("0,110 0,58 10,58 14,110") + beam("1280,110 1280,58 1270,58 1266,110") +
    plate(0, 270, 1280, 18, a, { rivets: false }) + plate(628, 58, 24, 214, a, { rivets: false });
}
const inset = (x, y, w, h, title, a) => plate(x, y, w, h, a) + stamp(x + 20, y + 8, title, a, 11) + well(x + 12, y + 26, w - 24, h - 38, "#071722", a);
function canopyFight() {
  const a = obsidian;
  let s = rect(0, 278, 1280, 442, c.space) + rect(0, 278, 1280, 442, a.deep);
  s += inset(16, 292, 588, 96, "POWER", a);
  reactors.forEach((r, i) => {
    const y = 322 + i * 30;
    s += text(36, y, `R${i + 1} ${r.name}`, 14) + text(180, y, `${r.net}/s`, 14, r.low ? c.red : c.good) + bar(232, y + 3, 270, 10, r.stored / r.cap, c.amber) + text(590, y, `${r.stored} of ${r.cap}`, 13, c.muted, end);
  });
  s += inset(16, 392, 588, 256, "MODULES", a);
  modules.forEach((m, i) => {
    const y = 422 + i * 36;
    s += lamp(34, y + 5, m.color, m.set > 0) + text(50, y + 1, moduleName(m), 14) + rect(196, y, 20, 18, "#154256") + text(206, y + 1, "?", 13, c.text, mid) +
      bar(226, y + 4, 180, 10, m.charge, m.color) + text(414, y + 2, m.value, 11, c.muted) + cells(482, y + 1, m, 10, 15) + text(590, y + 1, `${m.set / 2}/s`, 14, "#ffd79a", end);
    if (m.key) s += key(446, y - 2, 32, 22, m.key === "RELEASE" ? "REL" : "OC", { a: obsidian, size: 10, color: "#ffd76a" });
  });
  s += inset(676, 292, 588, 250, "ENEMY", a) + text(696, 322, "Energy 3.0/3 · +3/s", 13, c.muted) +
    rect(1080, 318, 90, 20, "#154256") + text(1088, 321, "Behaviour ?", 12) + rect(1178, 318, 66, 20, "#154256") + text(1186, 321, "Aiming ?", 12);
  guns.forEach((g, i) => {
    const y = 350 + i * 60;
    s += text(696, y, `${g.name} · ${g.damage}`, 15) + text(1244, y, g.time === "—" ? "waiting" : `fires in ${g.time}`, 15, g.part > 0.6 ? c.red : c.muted, end) + bar(696, y + 24, 548, 10, g.part, c.amber);
  });
  s += inset(676, 546, 588, 102, "SUPPLIES AND ESCAPE", a) + supplyKeys(694, 586, 118, a) + key(1072, 586, 174, 36, "Escape · in 4.2s", { a });
  s += plate(0, 656, 1280, 64, a, { seams: 5 }) + key(24, 668, 130, 40, "Pause", { size: 16 }) + key(162, 668, 100, 40, "Speed 1x") + key(272, 674, 30, 28, "?") +
    text(330, 680, "Vector jets: ×3 charge ready. Messages show here.", 13, c.muted);
  return struts(a) + s;
}
function canopyPanel() {
  const a = obsidian;
  let s = plate(678, 130, 496, 536, a) + inset(690, 142, 472, 104, "POWER · NEXT FIGHT", a) + totals(880, 146);
  reactors.forEach((r, i) => {
    const y = 178 + i * 28;
    s += text(710, y, `R${i + 1} ${r.name}`, 14) + text(860, y, `${r.net}/s`, 14, r.low ? c.red : c.good) + bar(912, y + 3, 150, 10, r.stored / r.cap, c.amber) + text(1142, y, `${r.stored} of ${r.cap}`, 12, c.muted, end);
  });
  s += inset(690, 252, 472, 402, "MODULES", a);
  modules.forEach((m, i) => {
    const y = 290 + i * 58;
    s += lamp(708, y + 10, m.color, m.set > 0) + text(724, y + 6, m.name, 16) + text(724, y + 28, `R${m.r}`, 11, c.dim) +
      key(890, y + 4, 30, 30, "−", { a, size: 16 }) + cells(934, y + 9, m, 12, 20) + key(1024, y + 4, 30, 30, "+", { a, size: 16 }) + text(1142, y + 11, `${m.set / 2}/s`, 16, "#ffd79a", end) + rect(708, y + 46, 434, 1, "#1d3a46");
  });
  return s;
}

// ---------------------------------------------------------------- C: the engineering rack
/** A glass tank whose level is the reactor's stored energy. */
function tank(x, y, w, h, r, i) {
  const level = Math.round((h * r.stored) / r.cap);
  let s = plate(x - 9, y - 30, w + 18, h + 84, ferric) + stamp(x + 4, y - 20, `R${i + 1}`) + well(x, y, w, h) +
    rect(x + 3, y + h - level, w - 6, level, c.amber) + rect(x + 3, y + h - level, w - 6, 3, "#ffe2a6") + rect(x + 8, y + 3, 6, h - 6, "#fff", 'opacity="0.12"');
  for (let k = 1; k < 8; k++) s += rect(x, y + (h * k) / 8, 9, 2, ferric.light, 'opacity="0.6"');
  return s + text(x + w / 2, y + h + 8, `${r.stored}/${r.cap}`, 13, c.glass, mid) + rect(x, y + h + 26, w, 20, c.glass) + text(x + w / 2, y + h + 28, `${r.net}/s`, 14, r.low ? c.red : c.good, mid);
}
function drawer(x, y, w, h, m, big) {
  let s = plate(x, y, w, h, ferric, { rivets: false }) + rect(x + 10, y + h / 2 - 12, 9, 24, ferric.outline) + rect(x + 12, y + h / 2 - 9, 3, 18, ferric.light) +
    lamp(x + 28, y + 10, m.color, m.set > 0) + rect(x + 44, y + 7, big ? 150 : 104, 20, "#e8e0c8") + text(x + 50, y + 10, m.name, 13, ferric.outline) + text(x + 46, y + 32, m.value ? `R${m.r} · ${m.value}` : `R${m.r}`, 11, c.glass);
  const bx = x + (big ? 206 : 204);
  if (big) s += well(bx, y + 12, 190, 14) + bar(bx + 2, y + 14, 186, 10, m.charge, m.color);
  const sx = x + w - (big ? 190 : 176);
  for (let k = 0; k < m.max; k++) {
    const on = k < m.set;
    s += well(sx + k * 24, y + 8, 14, h - 18, "#0c2a36") + rect(sx + k * 24 + 2, y + (on ? 10 : h - 24), 10, 12, on ? c.amber : ferric.mid) + rect(sx + k * 24 + 2, y + (on ? 10 : h - 24), 10, 3, ferric.light);
  }
  s += text(x + w - 14, y + h / 2 - 8, `${m.set / 2}`, 15, ferric.outline, end);
  return s;
}
function rackFight() {
  let s = rect(0, 278, 1280, 442, "#111c23");
  reactors.forEach((r, i) => { s += tank(26 + i * 76, 318, 52, 278, r, i); });
  modules.forEach((m, i) => {
    const y = 288 + i * 62;
    s += drawer(178, y, 650, 58, m, true);
    if (m.key) s += key(590, y + 30, 100, 22, m.key, { a: obsidian, size: 11, color: "#ffd76a" });
    else s += rect(590, y + 32, 20, 18, ferric.outline) + text(600, y + 33, "?", 13, c.text, mid);
  });
  // the enemy on a printed tape
  s += plate(846, 288, 424, 300, ferric) + stamp(866, 296, "HOSTILE REPORT") + rect(866, 318, 384, 256, "#e8e0c8");
  for (let i = 866; i < 1250; i += 12) s += `<polygon points="${i},574 ${i + 6},580 ${i + 12},574" fill="#e8e0c8"/>`;
  s += text(878, 328, "Energy 3.0/3 · +3/s", 13, "#2a3742") + text(1238, 328, "Behaviour ? · Aiming ?", 13, "#7a2f1d", end);
  guns.forEach((g, i) => {
    const y = 358 + i * 70;
    s += rect(878, y - 8, 360, 1, "#b8ad8c") + text(878, y, `${g.name} · ${g.damage}`, 16, "#101c24") + text(1238, y, g.time === "—" ? "HELD" : g.time, 22, g.part > 0.6 ? "#b3311b" : "#101c24", end) +
      rect(878, y + 30, 360, 10, "#cbc0a0") + rect(878, y + 30, 360 * g.part, 10, "#b3311b");
  });
  s += supplyKeys(852, 600, 133) + key(852, 646, 180, 40, "Escape · in 4.2s", { a: obsidian }) + key(1040, 646, 108, 40, "Pause", { size: 16 }) + key(1154, 646, 68, 40, "1×", { size: 16 }) + key(1228, 646, 40, 40, "?");
  s += text(26, 690, "Vector jets: ×3 charge ready. Messages show here.", 13, c.muted);
  return s;
}
function rackPanel() {
  let s = plate(678, 130, 496, 536, obsidian) + stamp(696, 144, "POWER · NEXT FIGHT", ferric, 12);
  s += text(696, 144, "POWER · NEXT FIGHT", 12, c.muted, 'letter-spacing="2"') + totals(880, 140);
  reactors.forEach((r, i) => { s += tank(702 + i * 68, 196, 44, 392, r, i); });
  modules.forEach((m, i) => {
    const y = 166 + i * 82;
    s += drawer(836, y, 330, 76, { ...m, value: "" }, false).replaceAll(`font-size="11"`, `font-size="12"`);
  });
  return s;
}

// ---------------------------------------------------------------- D: the ship schematic
const blueprint = "#0a2740";
const line = (points, color, width) => `<polyline points="${points}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linejoin="round"/>`;
/** A plan of the hull seen from above, nose to the right, in primer plates. */
function hull(x, y, w, h) {
  const p = (points, fill) => `<polygon points="${points.map(([a, b]) => `${x + a * w},${y + b * h}`).join(" ")}" fill="${fill}" stroke="${ferric.outline}" stroke-width="3"/>`;
  return p([[0.04, 0.34], [0.14, 0.2], [0.7, 0.2], [0.98, 0.5], [0.7, 0.8], [0.14, 0.8], [0.04, 0.66]], ferric.shadow) +
    p([[0.14, 0.2], [0.7, 0.2], [0.98, 0.5], [0.04, 0.5], [0.04, 0.34]], ferric.mid) +
    p([[0.24, 0.02], [0.58, 0.02], [0.64, 0.2], [0.2, 0.2]], ferric.deep) + p([[0.2, 0.8], [0.64, 0.8], [0.58, 0.98], [0.24, 0.98]], ferric.deep) +
    p([[0, 0.38], [0.05, 0.38], [0.05, 0.62], [0, 0.62]], c.blue);
}
/** One module's box on the schematic. */
function unit(x, y, m) {
  return rect(x, y, 236, 70, "#061a2a", `stroke="${m.color}" stroke-width="2"`) + lamp(x + 8, y + 9, m.color, m.set > 0) + text(x + 24, y + 7, m.name, 14) +
    rect(x + 208, y + 5, 20, 18, "#154256") + text(x + 218, y + 6, "?", 13, c.text, mid) +
    bar(x + 8, y + 27, 150, 9, m.charge, m.color) + text(x + 228, y + 25, m.value, 11, c.muted, end) +
    cells(x + 8, y + 45, m, 12, 17) + text(x + 110, y + 46, `${m.set / 2}/s`, 14, "#ffd79a") + (m.key ? text(x + 228, y + 48, m.key, 11, "#ffd76a", end) : "");
}
const core = (x, y, r, i) => circle(x, y, 31, ferric.outline) + circle(x, y, 28, ferric.light) + circle(x, y, 23, c.glass) +
  `<circle cx="${x}" cy="${y}" r="17" fill="none" stroke="${c.amber}" stroke-width="7" stroke-dasharray="${(107 * r.stored) / r.cap} 200" transform="rotate(-90 ${x} ${y})"/>` +
  text(x, y - 8, `R${i + 1}`, 14, c.text, mid) + rect(x - 27, y + 34, 54, 36, c.glass) + text(x, y + 36, `${r.stored}/${r.cap}`, 12, c.muted, mid) + text(x, y + 52, `${r.net}/s`, 13, r.low ? c.red : c.good, mid);
function grid(x, y, w, h) {
  let s = rect(x, y, w, h, blueprint);
  for (let i = x + 24; i < x + w; i += 24) s += rect(i, y, 1, h, "#6ec7ff", 'opacity="0.08"');
  for (let j = y + 24; j < y + h; j += 24) s += rect(x, j, w, 1, "#6ec7ff", 'opacity="0.08"');
  return s;
}
function schematicFight() {
  let s = rect(0, 278, 1280, 442, c.space) + plate(8, 278, 866, 434, ferric) + grid(20, 290, 842, 410);
  s += hull(150, 318, 600, 340);
  const spots = [[560, 318], [590, 410], [560, 580], [308, 318], [214, 476], [308, 580]];
  const home = [[108, 402], [108, 560]];
  const order = [0, 1, 2, 3, 4, 5];
  modules.forEach((m, i) => {
    const [x, y] = spots[order[i]];
    const [rx, ry] = home[m.r - 1];
    s += line(`${rx},${ry} ${x < rx + 60 ? rx + 40 : x - 24},${ry} ${x < rx + 60 ? rx + 40 : x - 24},${y + 35} ${x},${y + 35}`, m.set ? c.amber : "#31505e", m.set ? m.set + 1 : 2);
  });
  modules.forEach((m, i) => { s += unit(...spots[order[i]], m); });
  reactors.forEach((r, i) => { s += core(...home[i], r, i); });
  s += plate(882, 278, 390, 434, obsidian) + text(900, 292, "HOSTILE · energy 3.0/3 · +3/s", 13, c.muted);
  guns.forEach((g, i) => {
    const y = 320 + i * 54;
    s += text(900, y, `${g.name} · ${g.damage}`, 14) + text(1254, y, g.time === "—" ? "waiting" : g.time, 16, g.part > 0.6 ? c.red : c.muted, end) + bar(900, y + 24, 354, 9, g.part, c.amber);
  });
  s += rect(900, 488, 100, 20, "#154256") + text(908, 491, "Behaviour ?", 12) + rect(1008, 488, 80, 20, "#154256") + text(1016, 491, "Aiming ?", 12);
  s += supplyKeys(900, 524, 114, obsidian) + key(900, 570, 354, 40, "Escape · in 4.2s", { a: obsidian }) + key(900, 620, 200, 48, "Pause", { size: 18 }) + key(1108, 620, 104, 48, "Speed 1x") + key(1220, 620, 34, 48, "?");
  s += text(900, 682, "Vector jets: ×3 charge ready.", 13, c.muted);
  return s;
}
function schematicPanel() {
  // The deck is already on the left of the ship panel: the power lines are drawn onto it.
  let s = grid(678, 130, 496, 536);
  s += text(880, 146, "POWER · NEXT FIGHT", 13, c.muted) + totals(880, 168) + text(880, 196, "Thicker lines draw more.", 12, c.dim) + text(880, 214, "Modules sit in deck order, nose right.", 12, c.dim);
  const spots = [[918, 260], [918, 340], [918, 420], [918, 500], [690, 500], [690, 420]];
  modules.forEach((m, i) => {
    const [x, y] = spots[i];
    const rx = 730 + (m.r - 1) * 92;
    s += line(`${rx},232 ${rx},${y + 35} ${x > rx ? x : x + 236},${y + 35}`, m.set ? c.amber : "#31505e", m.set ? m.set + 1 : 2);
  });
  reactors.forEach((r, i) => { s += core(730 + i * 92, 180, r, i); });
  modules.forEach((m, i) => { s += unit(...spots[i], m); });
  return s;
}

// ---------------------------------------------------------------- the sheets
const sheet = (body) => `<!doctype html><meta charset="utf-8"><style>
${face("Chakra Petch", "chakra-petch/files/chakra-petch-latin-500-normal.woff2")}
html, body { margin: 0; } svg { display: block; font-family: "Chakra Petch"; font-weight: 500; }
</style><svg width="1280" height="720" viewBox="0 0 1280 720">${body}</svg>`;
/** The fight keeps the game's real top half. */
const fight = (draw) => () => image(backdrop("fight"), 0, 0, 1280, 720, 'style="clip-path: inset(0 0 442px 0)"') +
  rect(0, 278, 1280, 442, c.space) + draw();
const panel = (draw) => () => image(backdrop("panel")) + draw();

const designs = [
  ["a-console", consoleFight, consolePanel],
  ["b-canopy", canopyFight, canopyPanel],
  ["c-rack", rackFight, rackPanel],
  ["d-schematic", schematicFight, schematicPanel],
];

const work = mkdtempSync(join(tmpdir(), "cockpit-study-"));
for (const [name, combat, ship] of designs) {
  for (const [screen, body] of [["fight", fight(combat)], ["panel", panel(ship)]]) {
    const page = join(work, `${name}-${screen}.html`);
    writeFileSync(page, sheet(body()));
    const out = resolve(`docs/design/pictures/t277-${name}-${screen}.png`);
    const done = spawnSync(chrome, ["--headless=new", "--mute-audio", "--hide-scrollbars", "--allow-file-access-from-files",
      "--force-device-scale-factor=1", "--window-size=1280,720", "--virtual-time-budget=3000", `--user-data-dir=${join(work, "profile")}`,
      `--screenshot=${out}`, pathToFileURL(page).href], { timeout: 60000 });
    if (done.status !== 0) throw new Error(`Chrome failed on ${name}: ${done.stderr}`);
    console.log(out);
  }
}
rmSync(work, { recursive: true, force: true });
