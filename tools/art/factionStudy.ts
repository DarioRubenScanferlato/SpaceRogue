// node --experimental-strip-types tools/art/factionStudy.ts draws the example fleets of the faction proposal (T272).
// Studies for review, not game assets: nothing in the game imports them.
import { writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";
import { box, canvas, disc, glow, mute, paint, part, paste, poly, type Pixels } from "../../src/scenes/art/pixels.ts";

const W = 96, H = 60;
const ship = (draw: (c: Pixels) => void) => {
  const c = canvas(W, H);
  draw(c);
  return c;
};
const dot = (c: Pixels, colour: string, x: number, y: number, w = 1, h = 1) => paint(c, colour, box(x, y, w, h));
const windows = (c: Pixels, x: number, y: number, count: number, step = 6) => {
  for (let i = 0; i < count; i++) { dot(c, "181425", x + i * step, y, 4, 4); dot(c, "2ce8f5", x + i * step + 1, y + 1, 2, 2); }
};
const exhaust = (c: Pixels, x: number, y: number, r = 3) => {
  part(c, "steel", box(x - 5, y - r - 1, 6, 2 * r + 2, 1), { depth: 1 });
  glow(c, x + 2, y, r, "cyan");
};

// Armrest Liberation Front: civilian shuttles, patched, with banners, megaphones and the armrest itself.
const banner = (c: Pixels, x: number, top: number, bottom: number, width: number) => {
  dot(c, "d3e2e5", x, top, 1, bottom - top);
  part(c, "red", poly([x + 1, top], [x + width, top + 2], [x + width - 3, top + 4], [x + width, top + 7], [x + 1, top + 8]), { depth: 1 });
  dot(c, "ffffff", x + 3, top + 3, width - 7, 1);
  dot(c, "ffffff", x + 3, top + 5, width - 9, 1);
};
const megaphone = (c: Pixels, x: number, y: number) => {
  part(c, "yellow", poly([x, y - 5], [x + 8, y - 2], [x + 8, y + 2], [x, y + 5]), { depth: 1 });
  part(c, "brown", box(x + 7, y - 2, 4, 4), { depth: 1 });
};
const armrest = (c: Pixels, x: number, y: number, w: number) => {
  part(c, "brown", box(x + 4, y + 4, 4, 7), { depth: 1 });
  part(c, "brown", box(x + w - 9, y + 4, 4, 7), { depth: 1 });
  part(c, "red", box(x, y, w, 6, 3));
};
const fleetArmrest = [
  ship(c => {
    banner(c, 46, 10, 26, 18);
    exhaust(c, 76, 32);
    part(c, "steel", box(30, 24, 43, 16, 6));
    part(c, "brown", box(50, 26, 13, 9), { depth: 1 });
    windows(c, 36, 28, 3);
    megaphone(c, 20, 33);
    dot(c, "181425", 52, 28, 1, 1); dot(c, "181425", 61, 33, 1, 1);
  }),
  ship(c => {
    banner(c, 64, 3, 20, 20);
    exhaust(c, 84, 25, 3); exhaust(c, 84, 40, 3);
    part(c, "yellow", box(20, 20, 62, 27, 6));
    part(c, "steel", box(52, 22, 17, 11), { depth: 1 });
    windows(c, 27, 26, 7, 7);
    part(c, "red", box(30, 38, 36, 6), { depth: 1 });
    for (let x = 33; x < 63; x += 5) dot(c, "ffffff", x, 40, 3, 2);
    armrest(c, 30, 10, 28);
    part(c, "steel", box(8, 34, 14, 4), { depth: 1 });
    part(c, "brown", box(11, 42, 12, 5), { depth: 1 });
    megaphone(c, 10, 26);
  }),
  ship(c => {
    banner(c, 30, 1, 16, 17); banner(c, 70, 2, 18, 17);
    exhaust(c, 87, 24, 3); exhaust(c, 87, 34, 3); exhaust(c, 87, 46, 4);
    part(c, "brown", box(18, 15, 68, 19, 5));
    part(c, "steel", box(14, 36, 72, 18, 7));
    for (let x = 26; x <= 74; x += 16) part(c, "hull", box(x, 32, 4, 6), { depth: 1 });
    part(c, "yellow", box(56, 17, 16, 10), { depth: 1 });
    windows(c, 24, 21, 5); windows(c, 21, 42, 9, 7);
    armrest(c, 40, 5, 26);
    part(c, "steel", box(4, 20, 16, 4), { depth: 1 }); part(c, "steel", box(6, 27, 14, 3), { depth: 1 });
    megaphone(c, 3, 45);
    part(c, "red", box(48, 50, 24, 5), { depth: 1 });
  }),
];

// The Unflinching Dominion: all chest and chin at the front, very little behind it.
const medals = (c: Pixels, x: number, y: number, count: number) => {
  const colours = ["fee761", "e43b44", "2ce8f5", "63c74d"];
  for (let i = 0; i < count; i++) {
    dot(c, "e43b44", x + i * 4, y, 2, 2);
    dot(c, colours[i % colours.length]!, x + i * 4, y + 2, 2, 3);
  }
};
const fleetDominion = [
  ship(c => {
    part(c, "hull", box(44, 28, 26, 6), { depth: 1 });
    exhaust(c, 74, 31, 2);
    part(c, "red", poly([34, 16], [48, 6], [46, 18]), { depth: 1 });
    part(c, "hull", poly([18, 31], [28, 16], [46, 14], [52, 31], [46, 48], [28, 46]), { depth: 3 });
    part(c, "yellow", poly([8, 31], [24, 26], [24, 36]), { depth: 1 });
    dot(c, "fee761", 30, 18, 14, 2); dot(c, "fee761", 30, 43, 14, 2);
    medals(c, 29, 27, 4);
  }),
  ship(c => {
    part(c, "hull", box(52, 30, 26, 7), { depth: 1 });
    exhaust(c, 82, 33, 2);
    part(c, "red", poly([38, 14], [62, 2], [58, 18]), { depth: 1 });
    part(c, "hull", poly([26, 30], [34, 14], [58, 12], [64, 32], [56, 50], [34, 48]), { depth: 3 });
    part(c, "steel", box(2, 29, 40, 7, 2), { depth: 2 });
    part(c, "yellow", box(2, 27, 5, 11), { depth: 1 });
    for (const x of [12, 20, 28]) part(c, "yellow", box(x, 28, 2, 9), { depth: 1 });
    dot(c, "fee761", 38, 17, 18, 2); dot(c, "fee761", 38, 44, 18, 2);
    medals(c, 40, 21, 4); medals(c, 40, 38, 4);
  }),
  ship(c => {
    part(c, "hull", box(62, 28, 22, 9), { depth: 1 });
    exhaust(c, 88, 32, 2);
    part(c, "red", poly([40, 12], [50, 2], [66, 0], [86, 8], [68, 8], [60, 16]), { depth: 1 });
    part(c, "hull", poly([22, 18], [40, 10], [62, 12], [72, 32], [62, 46], [26, 48], [30, 36], [16, 30]), { depth: 3 });
    part(c, "steel", poly([6, 34], [30, 36], [28, 54], [14, 56], [4, 46]), { depth: 3 });
    dot(c, "181425", 14, 50, 1, 5);
    part(c, "yellow", poly([28, 12], [30, 3], [35, 9], [40, 1], [45, 9], [50, 3], [52, 12]), { depth: 1 });
    part(c, "yellow", box(24, 33, 36, 3), { depth: 1 });
    dot(c, "ffffff", 26, 21, 6, 3); dot(c, "181425", 27, 21, 2, 3);
    dot(c, "181425", 24, 17, 10, 2);
    medals(c, 34, 40, 7);
  }),
];

// Omnigrasp Holdings: boxes of other people's things, a grabbing arm and a price ticker.
const ticker = (c: Pixels, x: number, y: number, w: number) => {
  dot(c, "181425", x, y, w, 5);
  for (let at = x + 2; at < x + w - 3; at += 5) { dot(c, "fee761", at, y + 1, 1, 3); dot(c, "63c74d", at + 2, y + 2, 2, 1); }
};
const claw = (c: Pixels, x: number, y: number, reach: number) => {
  part(c, "steel", box(x, y - 1, reach, 3), { depth: 1 });
  part(c, "yellow", poly([x - 8, y - 7], [x + 2, y - 2], [x + 2, y + 1], [x - 4, y - 3]), { depth: 1 });
  part(c, "yellow", poly([x - 8, y + 8], [x + 2, y + 3], [x + 2, y], [x - 4, y + 4]), { depth: 1 });
};
const crate = (c: Pixels, ramp: "purple" | "steel" | "orange", x: number, y: number, w: number, h: number) => {
  part(c, ramp, box(x, y, w, h), { depth: 1 });
  for (let at = x + 3; at < x + w - 1; at += 4) dot(c, "181425", at, y + 2, 1, h - 4);
};
const fleetOmnigrasp = [
  ship(c => {
    exhaust(c, 70, 31, 4);
    part(c, "green", box(32, 21, 34, 22, 3));
    crate(c, "purple", 42, 11, 18, 10);
    ticker(c, 35, 30, 28);
    claw(c, 16, 38, 18);
    windows(c, 36, 23, 2);
  }),
  ship(c => {
    exhaust(c, 86, 27, 3); exhaust(c, 86, 40, 3);
    crate(c, "purple", 30, 10, 18, 14); crate(c, "orange", 49, 6, 16, 18); crate(c, "steel", 66, 12, 16, 12);
    part(c, "green", box(20, 23, 64, 22, 3));
    ticker(c, 24, 33, 56);
    windows(c, 24, 26, 3);
    claw(c, 12, 41, 12);
    dot(c, "fee761", 24, 42, 56, 1);
  }),
  ship(c => {
    exhaust(c, 88, 37, 3); exhaust(c, 88, 49, 4);
    // Their results, as a superstructure: every quarter taller than the one behind it, reading towards you.
    for (const [x, h, ramp] of [[66, 10, "steel"], [52, 17, "purple"], [38, 25, "orange"], [24, 32, "purple"]] as const) crate(c, ramp, x, 35 - h, 13, h);
    part(c, "yellow", poly([22, 3], [33, 0], [31, 4], [56, 14], [54, 16], [30, 7], [28, 10]), { depth: 1 });
    part(c, "green", box(14, 34, 72, 21, 3));
    ticker(c, 18, 44, 62);
    windows(c, 18, 36, 8, 8);
    claw(c, 9, 52, 8); claw(c, 9, 26, 16);
  }),
];

// The Long Table: copper cookware, cloches, forks to the front and plenty of steam.
const steam = (c: Pixels, x: number, y: number) => {
  for (const [dx, dy, r] of [[0, 0, 3], [3, -4, 2.5], [1, -8, 1.8]] as const) paint(c, "d3e2e5", disc(x + dx, y + dy, r));
};
const fork = (c: Pixels, x: number, y: number, length: number) => {
  part(c, "steel", box(x + 10, y - 1, length - 10, 3), { depth: 1 });
  part(c, "steel", box(x + 8, y - 4, 3, 9), { depth: 1 });
  for (const dy of [-4, 0, 3]) part(c, "steel", poly([x, y + dy + 1], [x + 9, y + dy], [x + 9, y + dy + 2]), { depth: 1 });
};
const fleetLongTable = [
  ship(c => {
    steam(c, 45, 15);
    part(c, "brown", box(58, 27, 30, 5, 2), { depth: 1 });
    part(c, "orange", poly([30, 24], [60, 24], [56, 42], [46, 46], [34, 42]), { depth: 3 });
    part(c, "steel", box(28, 20, 34, 5, 2), { depth: 1 });
    part(c, "red", disc(45, 18, 3), { depth: 1 });
    fork(c, 10, 34, 24);
    exhaust(c, 58, 39, 2);
    dot(c, "ffffff", 36, 29, 2, 6);
  }),
  ship(c => {
    steam(c, 30, 14); steam(c, 68, 12);
    part(c, "brown", box(74, 32, 20, 6, 2), { depth: 1 });
    part(c, "orange", poly([22, 30], [78, 30], [74, 48], [62, 53], [36, 53], [26, 48]), { depth: 3 });
    part(c, "steel", poly([24, 30], [30, 20], [42, 15], [58, 15], [70, 20], [76, 30]), { depth: 3 });
    part(c, "red", disc(50, 12, 4), { depth: 1 });
    part(c, "red", box(24, 34, 52, 4), { depth: 1 });
    windows(c, 34, 42, 5, 7);
    fork(c, 2, 25, 26); fork(c, 2, 44, 26);
    exhaust(c, 82, 46, 3);
  }),
  ship(c => {
    steam(c, 22, 18); steam(c, 76, 16); steam(c, 62, 8);
    exhaust(c, 90, 45, 3); exhaust(c, 90, 53, 3);
    part(c, "steel", poly([20, 42], [24, 28], [34, 17], [46, 12], [58, 12], [70, 17], [80, 28], [84, 42]), { depth: 4 });
    part(c, "red", disc(52, 8, 5), { depth: 1 });
    dot(c, "ffffff", 34, 22, 3, 3); dot(c, "ffffff", 30, 27, 2, 8);
    part(c, "orange", box(12, 41, 76, 8, 4));
    part(c, "brown", box(20, 49, 62, 7, 3));
    windows(c, 26, 51, 8, 7);
    // A carving knife below the platter and a fork above it.
    part(c, "steel", poly([1, 55], [8, 50], [30, 51], [30, 56]), { depth: 1 });
    part(c, "brown", box(29, 51, 10, 5, 2), { depth: 1 });
    fork(c, 2, 30, 24);
  }),
];

const fleets = { armrest: fleetArmrest, dominion: fleetDominion, omnigrasp: fleetOmnigrasp, "long-table": fleetLongTable };

/** A PNG of the sheet, its pixels enlarged and muted as the game shows them. */
function png(image: Pixels, scale: number): Buffer {
  const width = image.width * scale, height = image.height * scale;
  const rows = Buffer.alloc((width * 3 + 1) * height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const colour = image.data[Math.floor(y / scale) * image.width + Math.floor(x / scale)]!;
      rows.set(mute(colour), y * (width * 3 + 1) + 1 + x * 3);
    }
  }
  const crcTable = Array.from({ length: 256 }, (_, n) => {
    for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
    return n >>> 0;
  });
  const chunk = (type: string, data: Buffer) => {
    const body = Buffer.concat([Buffer.from(type), data]);
    const out = Buffer.alloc(body.length + 8);
    out.writeUInt32BE(data.length, 0);
    body.copy(out, 4);
    out.writeUInt32BE((body.reduce((crc, byte) => crcTable[(crc ^ byte) & 255]! ^ (crc >>> 8), 0xffffffff) ^ 0xffffffff) >>> 0, body.length + 4);
    return out;
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set([8, 2, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", header), chunk("IDAT", deflateSync(rows)), chunk("IEND", Buffer.alloc(0))]);
}

for (const [name, ships] of Object.entries(fleets)) {
  // Light, line and heavy, left to right, all at one scale.
  const sheet = canvas(3 * W + 16, H + 8, "0b1626");
  ships.forEach((one, i) => paste(sheet, one, 4 + i * (W + 4), 4));
  writeFileSync(`docs/design/pictures/t272-${name}.png`, png(sheet, 4));
}
