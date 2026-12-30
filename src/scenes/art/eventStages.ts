/** The two miniature sets from the T286 studies. Ships are added after softening the scenery. */
import { write } from "./lettering";
import { get, outline, set, type Pixels } from "./pixels";
import { ink, tone } from "./relief";
import type { Alloy } from "./sculpt";
import { block, figure, platform, pylon, sign, soften, stamp } from "./structures";

/** A barrier of red and white bars between two posts. */
function barrier(c: Pixels, x: number, from: number, to: number): void {
  stamp(c, layer => {
    for (let y = from; y < to; y++) {
      const red = Math.floor((y - from) / 5) % 2 === 0;
      set(layer, x, y, ink("ferric", "light"));
      for (const [i, shade] of [[0, 1.15], [1, 1], [2, 1], [3, 0.7]] as const) {
        set(layer, x + i, y, tone(ink("ferric", red ? "accent" : "light"), shade));
      }
    }
    for (let y = from + 4; y < to; y += 10) set(layer, x + 1, y, ink("ferric", "glowHi"));
  }, 2);
}

/** A booth that is only half up: a slumped, creased dome with its hose to a pump. */
function booth(c: Pixels, x: number, base: number): void {
  const alloy = "solar" as const;
  stamp(c, layer => {
    for (let i = -14; i <= 14; i++) {
      // Full on the left, still slack on the right.
      const full = Math.sqrt(1 - (i / 14.5) ** 2) * (i < 2 ? 15 : 15 - (i - 2) * 0.75) + Math.sin(i * 0.9) * (i > 2 ? 1.4 : 0);
      for (let j = 0; j < full; j++) {
        const crease = i > 3 && (i + j * 2) % 7 === 0;
        const name = crease ? "shadow" : j > full - 2.5 ? "light" : i < -8 ? "light" : i > 8 ? "shadow" : (i + 20) % 7 === 0 ? "mid" : "metal";
        set(layer, x + i, base - 3 - j, ink(alloy, name));
      }
    }
    for (let i = -15; i <= 15; i++) for (const [dy, name] of [[3, "light"], [2, "shadow"], [1, "deep"]] as const) set(layer, x + i, base - dy, ink(alloy, name));
    for (let j = 0; j < 7; j++) for (let i = 0; i < 6; i++) set(layer, x - 8 + i, base - 4 - j, ink(alloy, i === 0 || j === 6 ? "trim" : "deep"));
    set(layer, x - 4, base - 7, ink(alloy, "glowHi"));
  });
}

/** Leave a ship-width of open sky above and below the supposedly impassable gate. */
export function toll(c: Pixels): void {
  platform(c, 74, 37, { w: 57, d: 12, alloy: "ferric" });
  platform(c, 68, 70, { w: 84, d: 16, alloy: "ferric" });
  pylon(c, 86, 47, { h: 22, alloy: "molten" });
  sign(c, 113, 47, { text: "TOLL", alloy: "molten", post: 6 });
  barrier(c, 85, 47, 60);
  pylon(c, 86, 83, { h: 22, alloy: "molten" });
  booth(c, 114, 84);
  figure(c, 137, 84, "candy");
  // The foot pump and its hose.
  block(c, 141, 84, { w: 8, h: 5, d: 3, alloy: "ferric" });
  stamp(c, layer => {
    for (let x = 129; x < 142; x++) set(layer, x, 85 - Math.round(Math.sin(((x - 129) / 13) * Math.PI) * 3), ink("ferric", "mech"));
  }, 0);
  soften(c, 0.22);
}

/** A sealed crate: braced corners, two straps, a lock and its lot number. */
function lot(c: Pixels, x: number, base: number, alloy: Alloy, number: string): void {
  block(c, x, base, { w: 28, h: 22, d: 10, alloy });
  stamp(c, layer => {
    const paint = (name: Parameters<typeof ink>[1]) => ink(alloy, name);
    for (let y = base - 32; y < base - 22; y++) for (let i = 0; i < 28; i++) set(layer, x + i, y, paint(y === base - 32 || i === 0 ? "light" : "metal"));
    for (const at of [2, 23]) for (let y = base - 31; y < base - 22; y++) {
      set(layer, x + at, y, paint("light"));
      set(layer, x + at + 2, y, paint("shadow"));
    }
    for (let y = base - 22; y < base; y++) for (let i = 0; i < 28; i++) set(layer, x + i, y, paint("mid"));
    for (let i = 0; i < 28; i++) { set(layer, x + i, base - 22, paint("light")); set(layer, x + i, base - 1, paint("deep")); }
    for (const at of [2, 23]) for (let y = base - 22; y < base; y++) {
      set(layer, x + at, y, paint("light"));
      set(layer, x + at + 1, y, paint("metal"));
      set(layer, x + at + 2, y, paint("shadow"));
    }
    for (const cy of [base - 21, base - 4]) for (const cx of [0, 25]) for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
      set(layer, x + cx + i, cy + j, paint(i + j === 0 ? "light" : "mech"));
    }
    for (let j = 0; j < 11; j++) for (let i = 0; i < 11; i++) set(layer, x + 9 + i, base - 17 + j, i && j && i < 10 && j < 10 ? outline : paint("trim"));
    write(layer, number, x + 12, base - 15, "fffbe0");
    for (let i = 12; i < 17; i++) for (let j = 0; j < 3; j++) set(layer, x + i, base - 6 + j, paint(j ? "shadow" : "glow"));
  }, 0);
}

/** "Two sealed lots remain. The auctioneer refuses to open either." */
export function auction(c: Pixels): void {
  platform(c, 69, 70, { w: 127, d: 24, alloy: "ferric" });
  // The lamp rig behind the lots, with a shade hung over each.
  stamp(c, layer => {
    for (let x = 76; x < 164; x++) {
      for (const [dy, name] of [[0, "light"], [1, "metal"], [4, "shadow"], [5, "deep"]] as const) set(layer, x, 16 + dy, ink("ferric", name));
      set(layer, x, x % 4 === 2 ? 18 : 19, ink("ferric", "mid"));
      set(layer, x, 19, ink("ferric", "mid"));
    }
    for (let y = 22; y < 76; y++) for (const x of [78, 160]) {
      set(layer, x, y, ink("ferric", "light"));
      set(layer, x + 2, y, ink("ferric", "shadow"));
      set(layer, x + 1, y, ink("ferric", y % 5 ? "mid" : "light"));
    }
    for (const cx of [103, 137]) for (let j = 0; j < 6; j++) {
      for (let x = cx - 2 - j; x <= cx + 2 + j; x++) set(layer, x, 23 + j, ink("abyssal", j === 0 || x < cx - j ? "light" : x > cx + j ? "shadow" : "mid"));
    }
  });
  sign(c, 120, 18, { text: "LOTS", alloy: "abyssal", post: 0 });
  lot(c, 89, 90, "abyssal", "1");
  lot(c, 123, 90, "glacial", "2");
  // Light falling on each lot: dots in the air, brighter on whatever it reaches.
  for (const cx of [103, 137]) for (let y = 29; y < 96; y++) {
    const half = 7 + Math.floor((y - 29) * 0.17);
    for (let x = cx - half; x <= cx + half; x++) {
      const under = get(c, x, y);
      if (under) set(c, x, y, tone(under, 1.14));
      else if (y % 3 === 0 && (x + y / 3) % 4 === 0) set(c, x, y, "3a3650");
    }
  }
  // Lot 2 is rattling.
  for (const [x, y] of [[153, 66], [154, 67], [155, 72], [155, 73], [155, 74], [153, 79], [154, 78], [121, 64], [120, 65], [119, 70], [119, 71]] as const) set(c, x, y, "fffbe0");
  // The auctioneer at the rostrum, gavel up.
  figure(c, 178, 80, "candy");
  stamp(c, layer => {
    for (let t = 0; t < 4; t++) set(layer, 182 + t, 74 - t, ink("copper", "light"));
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) set(layer, 184 + i, 69 + j + i, ink("copper", j ? "shadow" : "metal"));
  }, 0);
  block(c, 170, 92, { w: 17, h: 9, d: 5, alloy: "copper", stripe: true });
  // Two bidders, and a rope to keep them off the goods.
  figure(c, 74, 92, "verdant");
  figure(c, 84, 94, "solar");
  stamp(c, layer => {
    for (const x of [92, 116, 140, 164]) for (let y = 93; y < 99; y++) set(layer, x, y, ink("solar", y === 93 ? "glowHi" : "metal"));
    for (let x = 93; x < 164; x++) if (![116, 140].includes(x)) set(layer, x, 94 + Math.round(Math.sin((((x - 92) % 24) / 24) * Math.PI) * 2), ink("molten", "metal"));
  }, 0);
  soften(c, 0.22);
}
