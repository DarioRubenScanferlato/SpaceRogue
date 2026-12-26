// Art samples for D24: sprites drawn by shape commands, one palette, 32 pixels per grid cell.
//   node tools/art/sample.mjs      writes docs/design/pictures/
import { mkdirSync, writeFileSync } from "node:fs";
import { crc32, deflateSync } from "node:zlib";

// Endesga 32. A ramp is [shadow, face, light].
const outline = "181425";
const ramps = {
  hull: ["262b44", "3a4466", "5a6988"],
  steel: ["5a6988", "8b9bb4", "c0cbdc"],
  red: ["a22633", "e43b44", "f6757a"],
  orange: ["be4a2f", "f77622", "feae34"],
  yellow: ["f77622", "feae34", "fee761"],
  cyan: ["124e89", "0099db", "2ce8f5"],
  green: ["265c42", "3e8948", "63c74d"],
  purple: ["3e2731", "68386c", "b55088"],
  brown: ["3e2731", "733e39", "b86f50"],
};

// ---- Canvas and shapes ----

const canvas = (width, height, fill = null) => ({ width, height, pixels: Array(width * height).fill(fill) });
const get = (c, x, y) => (x >= 0 && y >= 0 && x < c.width && y < c.height ? c.pixels[y * c.width + x] : null);
const set = (c, x, y, colour) => {
  if (x >= 0 && y >= 0 && x < c.width && y < c.height) c.pixels[y * c.width + x] = colour;
};
const paste = (to, from, left, top) => {
  for (let y = 0; y < from.height; y++) {
    for (let x = 0; x < from.width; x++) if (get(from, x, y)) set(to, left + x, top + y, get(from, x, y));
  }
};

// A shape is a test of one pixel's centre.
const box = (x, y, w, h, r = 0) => (px, py) => {
  const dx = Math.max(x + r - px, 0, px - (x + w - r));
  const dy = Math.max(y + r - py, 0, py - (y + h - r));
  return px > x && px < x + w && py > y && py < y + h && dx * dx + dy * dy <= r * r;
};
const disc = (cx, cy, r) => (px, py) => (px - cx) ** 2 + (py - cy) ** 2 <= r * r;
const poly = (...points) => (px, py) => {
  let inside = false;
  points.forEach(([x1, y1], i) => {
    const [x2, y2] = points[(i + points.length - 1) % points.length];
    if (y1 > py !== y2 > py && px < ((x2 - x1) * (py - y1)) / (y2 - y1) + x1) inside = !inside;
  });
  return inside;
};
const any = (...shapes) => (px, py) => shapes.some((shape) => shape(px, py));
const without = (shape, hole) => (px, py) => shape(px, py) && !hole(px, py);

/** A raised piece: outlined, lit from the upper left, shaded lower right. */
function part(c, ramp, shape, { line = true, depth = 2 } = {}) {
  const [shadow, face, light] = ramps[ramp];
  const inside = (x, y) => shape(x + 0.5, y + 0.5);
  if (line) {
    for (let y = 0; y < c.height; y++) {
      for (let x = 0; x < c.width; x++) {
        if (!inside(x, y) && (inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1))) set(c, x, y, outline);
      }
    }
  }
  for (let y = 0; y < c.height; y++) {
    for (let x = 0; x < c.width; x++) {
      if (!inside(x, y)) continue;
      let colour = face;
      for (let d = 1; d <= depth; d++) {
        if (!inside(x - d, y) || !inside(x, y - d)) { colour = light; break; }
        if (!inside(x + d, y) || !inside(x, y + d)) { colour = shadow; break; }
      }
      set(c, x, y, colour);
    }
  }
}
/** Flat colour, for lights and markings. */
function paint(c, colour, shape) {
  for (let y = 0; y < c.height; y++) {
    for (let x = 0; x < c.width; x++) if (shape(x + 0.5, y + 0.5)) set(c, x, y, colour);
  }
}
/** A glow: bright in the middle, then two steps outwards. */
function glow(c, x, y, r, ramp) {
  const [, face, light] = ramps[ramp];
  paint(c, face, disc(x, y, r));
  paint(c, light, disc(x, y, r * 0.65));
  paint(c, "ffffff", disc(x, y, r * 0.3));
}

// ---- Modules ----

/** The plate every module sits on. It follows the shape, with the type's colour round the edge. */
function plate(shape, accent) {
  const cells = shape.flatMap((row, y) => [...row].flatMap((c, x) => (c === "#" ? [[x, y]] : [])));
  const c = canvas(Math.max(...shape.map((row) => row.length)) * 32, shape.length * 32);
  const has = (x, y) => cells.some(([cx, cy]) => cx === Math.floor(x / 32) && cy === Math.floor(y / 32));
  const inset = (n) => (px, py) => [-n, 0, n].every((dy) => [-n, 0, n].every((dx) => has(px + dx, py + dy)));
  part(c, "hull", inset(1));
  paint(c, ramps[accent][1], without(inset(3), inset(4)));
  for (const [x, y] of cells) {
    for (const [dx, dy] of [[7, 7], [24, 7], [7, 24], [24, 24]]) {
      paint(c, ramps.hull[2], box(x * 32 + dx, y * 32 + dy, 2, 2));
    }
  }
  return c;
}

const modules = {
  "FISSION CORE": () => {
    const c = plate(["##", "##"], "orange");
    part(c, "steel", disc(32, 32, 22));
    part(c, "hull", disc(32, 32, 17), { depth: 1 });
    for (const [x, y] of [[29, 10], [29, 48], [10, 29], [48, 29]]) part(c, "steel", box(x, y, 6, 6, 1), { depth: 1 });
    glow(c, 32, 32, 13, "yellow");
    return c;
  },
  "PULSE LASER": () => {
    const c = plate(["##"], "red");
    part(c, "steel", box(8, 9, 20, 14, 4));
    part(c, "steel", box(27, 12, 28, 8, 1), { depth: 1 });
    for (const x of [33, 39, 45]) part(c, "red", box(x, 10, 3, 12), { depth: 1 });
    glow(c, 56, 16, 5, "red");
    glow(c, 17, 16, 4, "red");
    return c;
  },
  "SLUG CANNON": () => {
    const c = plate(["###", "#.."], "red");
    part(c, "steel", box(24, 8, 62, 9, 1));
    part(c, "hull", box(82, 5, 9, 15, 1));
    part(c, "steel", box(7, 7, 30, 20, 4));
    part(c, "brown", box(9, 34, 14, 23, 2));
    for (const y of [37, 43, 49]) part(c, "yellow", box(12, y, 8, 4, 2), { depth: 1 });
    part(c, "hull", box(13, 25, 8, 10), { depth: 1 });
    for (const x of [46, 58, 70]) paint(c, outline, box(x, 20, 6, 3));
    glow(c, 20, 17, 4, "orange");
    return c;
  },
  "HEAVY SCREEN": () => {
    const c = plate(["##", "##"], "cyan");
    part(c, "steel", box(9, 14, 16, 36, 6));
    part(c, "cyan", disc(23, 32, 9));
    glow(c, 23, 32, 5, "cyan");
    for (const [r, colour] of [[18, "2ce8f5"], [24, "0099db"], [30, "124e89"]]) {
      paint(c, colour, (px, py) => Math.abs(Math.hypot(px - 23, py - 32) - r) < 1.4 && px - 23 > Math.abs(py - 32) * 0.9);
    }
    return c;
  },
  "VECTOR JETS": () => {
    const c = plate(["##"], "green");
    for (const y of [7, 18]) {
      part(c, "steel", box(24, y, 30, 8, 2), { depth: 1 });
      part(c, "hull", poly([26, y - 1], [16, y - 2], [16, y + 10], [26, y + 9]), { depth: 1 });
      paint(c, "0099db", poly([16, y], [6, y + 4], [16, y + 8]));
      paint(c, "2ce8f5", poly([16, y + 1], [10, y + 4], [16, y + 7]));
      paint(c, "ffffff", box(13, y + 3, 3, 2));
    }
    part(c, "green", box(44, 6, 7, 21, 1), { depth: 1 });
    return c;
  },
  "CARGO POD": () => {
    const c = plate(["#", "#"], "cyan");
    for (const y of [8, 34]) {
      part(c, "brown", box(7, y, 18, 22, 1));
      for (const x of [11, 18]) paint(c, ramps.brown[0], box(x, y + 3, 2, 16));
      part(c, "steel", box(7, y + 9, 18, 4), { depth: 1 });
      paint(c, "fee761", box(14, y + 10, 4, 2));
    }
    return c;
  },
  "REPAIR GANTRY": () => {
    const c = plate(["###", ".#."], "purple");
    part(c, "steel", box(8, 8, 80, 7, 2), { depth: 1 });
    for (const x of [14, 76]) part(c, "hull", box(x, 12, 7, 14, 1), { depth: 1 });
    part(c, "yellow", box(40, 6, 16, 12, 2));
    part(c, "steel", box(45, 18, 6, 20), { depth: 1 });
    part(c, "steel", disc(48, 40, 5), { depth: 1 });
    part(c, "steel", poly([45, 42], [37, 52], [41, 58], [43, 56], [41, 52], [49, 45]), { depth: 1 });
    part(c, "steel", poly([51, 42], [59, 52], [55, 58], [53, 56], [55, 52], [47, 45]), { depth: 1 });
    glow(c, 48, 55, 4, "yellow");
    return c;
  },
};

// ---- Ships ----

/** The player's ship: a hull round the design's grid, with modules installed. */
function bulwark() {
  const grid = [".####.", "######", ".####."];
  const [left, top] = [30, 18];
  const c = canvas(6 * 32 + 70, 3 * 32 + 36);
  const cells = grid.flatMap((row, y) => [...row].flatMap((ch, x) => (ch === "#" ? [[left + x * 32, top + y * 32]] : [])));
  // Engines, then wings, then the body and nose, then the cells.
  for (const y of [top + 38, top + 58]) {
    part(c, "hull", box(15, y - 6, 20, 12, 2));
    paint(c, "0099db", poly([15, y - 4], [1, y], [15, y + 4]));
    paint(c, "2ce8f5", poly([15, y - 3], [7, y], [15, y + 3]));
    paint(c, "ffffff", box(11, y - 1, 4, 2));
  }
  part(c, "steel", poly([52, top - 2], [70, 3], [112, 3], [150, top - 2]), { depth: 1 });
  part(c, "steel", poly([52, top + 98], [70, 129], [112, 129], [150, top + 98]), { depth: 1 });
  const around = (x, y, w, h) => box(x - 6, y - 6, w + 12, h + 12, 8);
  part(c, "steel", any(...cells.map(([x, y]) => around(x, y, 32, 32)),
    poly([left + 164, top + 24], [left + 214, top + 40], [left + 214, top + 56], [left + 164, top + 72])), { depth: 3 });
  glow(c, left + 196, top + 48, 6, "cyan");
  for (const [x, y] of cells) part(c, "hull", box(x + 1, y + 1, 30, 30, 2), { depth: 1 });
  paste(c, modules["FISSION CORE"](), left + 64, top);
  paste(c, modules["CARGO POD"](), left + 32, top);
  paste(c, modules["VECTOR JETS"](), left + 32, top + 64);
  paste(c, modules["PULSE LASER"](), left + 128, top + 32);
  return c;
}

/** Enemies face left and fit their drawing in enemies.ts: 6 by 5 cells. */
function skiff() {
  const c = canvas(192, 160);
  const mirrored = (points) => poly(...points.map(([x, y]) => [x, 160 - y]));
  const both = (ramp, points, options) => {
    part(c, ramp, poly(...points), options);
    part(c, ramp, mirrored(points), options);
  };
  both("steel", [[104, 62], [160, 4], [186, 4], [176, 24], [156, 62]]);
  both("red", [[150, 14], [162, 4], [186, 4], [182, 12]], { depth: 1 });
  both("hull", [[2, 66], [96, 66], [96, 72], [2, 72]], { depth: 1 });
  both("red", [[2, 65], [14, 65], [14, 73], [2, 73]], { depth: 1 });
  part(c, "steel", poly([34, 80], [90, 62], [110, 52], [168, 54], [182, 68], [182, 92], [168, 106], [110, 108], [90, 98]), { depth: 4 });
  part(c, "hull", box(116, 68, 52, 24, 4));
  for (const x of [124, 138, 152]) paint(c, outline, box(x, 72, 6, 16));
  part(c, "cyan", poly([50, 80], [72, 71], [98, 74], [104, 80], [98, 86], [72, 89]));
  paint(c, "ffffff", poly([60, 79], [74, 74], [82, 75], [68, 79]));
  for (const y of [62, 98]) {
    part(c, "hull", box(166, y - 7, 18, 14, 2), { depth: 1 });
    glow(c, 185, y, 6, "orange");
  }
  return c;
}

function wisp() {
  const c = canvas(192, 160);
  for (const [r, colour] of [[76, "124e89"], [68, "0099db"]]) {
    paint(c, colour, (px, py) => Math.abs(Math.hypot(px - 108, py - 80) - r) < 1.6 && Math.abs(py - 80) > 14 && Math.floor(Math.atan2(py - 80, px - 108) * 9) % 3 !== 0);
  }
  for (const [x, y] of [[138, 22], [170, 56], [170, 104], [138, 138]]) {
    part(c, "purple", poly([108, 80], [x - 8, y], [x, y - 8], [x + 8, y]), { depth: 1 });
    glow(c, x, y, 7, "cyan");
  }
  part(c, "hull", box(8, 72, 72, 16, 3));
  part(c, "steel", box(4, 68, 14, 24, 3));
  glow(c, 10, 80, 5, "cyan");
  part(c, "purple", disc(108, 80, 42), { depth: 4 });
  part(c, "steel", without(disc(108, 80, 32), disc(108, 80, 24)), { depth: 1 });
  part(c, "hull", disc(108, 80, 24));
  glow(c, 102, 80, 15, "cyan");
  return c;
}

// ---- Icons (extras) ----

const icon = (draw) => () => {
  const c = canvas(32, 32);
  draw(c);
  return c;
};
const icons = {
  FUEL: icon((c) => {
    part(c, "orange", box(7, 7, 18, 22, 3));
    part(c, "steel", box(10, 3, 8, 5, 1), { depth: 1 });
    paint(c, "fee761", poly([16, 11], [21, 20], [16, 25], [11, 20]));
  }),
  AMMO: icon((c) => {
    for (const x of [6, 14, 22]) {
      part(c, "yellow", box(x, 13, 5, 15), { depth: 1 });
      part(c, "brown", poly([x, 13], [x + 2.5, 4], [x + 5, 13]), { depth: 1 });
    }
  }),
  CREDITS: icon((c) => {
    part(c, "yellow", disc(16, 16, 13), { depth: 3 });
    part(c, "orange", disc(16, 16, 7), { depth: 1 });
    paint(c, "fee761", box(14, 11, 4, 10));
  }),
  HULL: icon((c) => {
    part(c, "green", poly([4, 5], [16, 2], [28, 5], [26, 20], [16, 30], [6, 20]), { depth: 3 });
    paint(c, "ffffff", any(box(14, 9, 4, 14), box(9, 14, 14, 4)));
  }),
  ENERGY: icon((c) => {
    part(c, "cyan", poly([19, 2], [7, 18], [14, 18], [11, 30], [25, 12], [18, 12], [23, 2]));
  }),
};

// ---- Backgrounds ----

function space(width, height, seed) {
  const c = canvas(width, height, outline);
  let state = seed;
  const random = () => (state = (state * 48271) % 2147483647) / 2147483647;
  // Smooth noise from a coarse grid of random values, dithered into bands of colour.
  const lattice = Array.from({ length: 64 * 64 }, random);
  const value = (x, y) => {
    const [ix, iy] = [Math.floor(x), Math.floor(y)];
    const at = (i, j) => lattice[((j & 63) << 6) | (i & 63)];
    const [fx, fy] = [x - ix, y - iy].map((t) => t * t * (3 - 2 * t));
    const upper = at(ix, iy) + (at(ix + 1, iy) - at(ix, iy)) * fx;
    const lower = at(ix, iy + 1) + (at(ix + 1, iy + 1) - at(ix, iy + 1)) * fx;
    return upper + (lower - upper) * fy;
  };
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const sky = [outline, outline, "262b44", "3e2731", "68386c"];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const cloud = value(x / 90, y / 70) * 0.6 + value(x / 32, y / 28) * 0.28 + value(x / 11, y / 11) * 0.12;
      const level = Math.max(0, (cloud - 0.38) * 9) + (bayer[((y & 3) << 2) | (x & 3)] / 16 - 0.5);
      set(c, x, y, sky[Math.max(0, Math.min(sky.length - 1, Math.round(level)))]);
    }
  }
  for (let i = 0; i < (width * height) / 700; i++) {
    const [x, y, kind] = [Math.floor(random() * width), Math.floor(random() * height), random()];
    set(c, x, y, kind < 0.6 ? "5a6988" : kind < 0.93 ? "c0cbdc" : "ffffff");
    if (kind > 0.985) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) set(c, x + dx, y + dy, "8b9bb4");
  }
  return c;
}

/** A dim planet lit from the upper left. Backgrounds stay darker than anything on them. */
function planet(c, cx, cy, r) {
  const shades = [outline, "262b44", "193c3e", "124e89", "0099db"];
  for (let y = cy - r; y <= cy + r; y++) {
    for (let x = cx - r; x <= cx + r; x++) {
      const [dx, dy] = [(x - cx) / r, (y - cy) / r];
      if (dx * dx + dy * dy > 1) continue;
      const lit = Math.max(0, -0.55 * dx - 0.65 * dy + 0.5 * Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy)));
      const bands = 0.25 * Math.sin(dy * 22 + Math.sin(dx * 5) * 2);
      const dither = ((x + 2 * y) % 4) / 4 - 0.375;
      set(c, x, y, shades[Math.max(0, Math.min(4, Math.round(lit * 4 + bands + dither * 0.8)))]);
    }
  }
}

// ---- Text, output ----

const font = {
  A: "010101111101101", B: "110101110101110", C: "011100100100011", D: "110101101101110", E: "111100110100111",
  F: "111100110100100", G: "011100101101011", H: "101101111101101", I: "111010010010111", J: "001001001101010",
  K: "101101110101101", L: "100100100100111", M: "101111111101101", N: "101111111111101", O: "010101101101010",
  P: "110101110100100", Q: "010101101111011", R: "110101110101101", S: "011100010001110", T: "111010010010010",
  U: "101101101101111", V: "101101101101010", W: "101101111111101", X: "101101010101101", Y: "101101010010010",
  Z: "111001010100111", 0: "111101101101111", 1: "010110010010111", 2: "110001010100111", 3: "110001010001110",
  4: "101101111001001", 5: "111100110001110", 6: "011100111101111", 7: "111001010010010", 8: "111101111101111",
  9: "111101111001110", " ": "000000000000000", ".": "000000000000010",
};
const write = (c, text, x, y, colour = "c0cbdc", size = 1) =>
  [...text].forEach((letter, i) => [...font[letter]].forEach((bit, j) => bit === "1" &&
    paint(c, colour, box(x + (i * 4 + (j % 3)) * size, y + Math.floor(j / 3) * size, size, size))));

function save(c, name, scale) {
  const [width, height] = [c.width * scale, c.height * scale];
  const raw = Buffer.alloc(height * (width * 3 + 1));
  let offset = 0;
  for (let y = 0; y < height; y++) {
    raw[offset++] = 0;
    for (let x = 0; x < width; x++) offset += raw.write(get(c, Math.floor(x / scale), Math.floor(y / scale)), offset, "hex");
  }
  const chunk = (type, data) => {
    const body = Buffer.concat([Buffer.from(type), data]);
    const out = Buffer.alloc(body.length + 8);
    out.writeUInt32BE(data.length, 0);
    body.copy(out, 4);
    out.writeUInt32BE(crc32(body), body.length + 4);
    return out;
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set([8, 2, 0, 0, 0], 8);
  const png = [Buffer.from("89504e470d0a1a0a", "hex"), chunk("IHDR", header), chunk("IDAT", deflateSync(raw)), chunk("IEND", Buffer.alloc(0))];
  writeFileSync(new URL(`../../docs/design/pictures/${name}.png`, import.meta.url), Buffer.concat(png));
}

mkdirSync(new URL("../../docs/design/pictures/", import.meta.url), { recursive: true });

// Sheet 1: the ten objects, numbered.
{
  const sheet = canvas(680, 360, "262b44");
  const place = (number, name, sprite, x, y) => {
    paste(sheet, sprite, x, y);
    write(sheet, `${number}. ${name}`, x, y + sprite.height + 5);
  };
  place(1, "BULWARK", bulwark(), 8, 24);
  place(2, "SCRAP SKIFF", skiff(), 278, 8);
  place(3, "STATIC WISP", wisp(), 478, 8);
  place(4, "FISSION CORE", modules["FISSION CORE"](), 8, 196);
  place(5, "HEAVY SCREEN", modules["HEAVY SCREEN"](), 92, 196);
  place(6, "PULSE LASER", modules["PULSE LASER"](), 176, 196);
  place(7, "SLUG CANNON", modules["SLUG CANNON"](), 260, 196);
  place(8, "VECTOR JETS", modules["VECTOR JETS"](), 376, 196);
  place(9, "CARGO POD", modules["CARGO POD"](), 460, 196);
  place(10, "REPAIR GANTRY", modules["REPAIR GANTRY"](), 516, 196);
  write(sheet, "EXTRAS. ICONS", 8, 286, "8b9bb4");
  Object.entries(icons).forEach(([name, draw], i) => {
    paste(sheet, draw(), 8 + i * 56, 302);
    write(sheet, name, 8 + i * 56, 340);
  });
  save(sheet, "d24-objects", 2);
}

// Sheet 2: the same sprites at the size the game would show them, over a generated background.
{
  const scene = space(1280, 720, 7);
  planet(scene, 1150, 700, 190);
  paste(scene, bulwark(), 110, 250);
  paste(scene, skiff(), 940, 220);
  for (let x = 420; x < 560; x += 1) for (const y of [318, 319, 320]) set(scene, x, y, y === 319 ? "ffffff" : "e43b44");
  paint(scene, "2ce8f5", (px, py) => Math.abs(Math.hypot((px - 210) / 1.35, py - 316) - 100) < 1.2 && px > 260);
  Object.values(icons).forEach((draw, i) => paste(scene, draw(), 24 + i * 90, 24));
  ["40", "12", "20", "30", "8"].forEach((value, i) => write(scene, value, 60 + i * 90, 33, "ffffff", 3));
  save(scene, "d24-in-game-size", 1);
}
