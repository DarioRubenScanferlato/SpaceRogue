import { station, berth } from "./station";
import { hospital } from "./hospital";
import { generatedSprite } from "./generatedShip";
import { paste } from "./pixels";
import { combatIcons, economyIcons, supplyIcons } from "./modIcons";
/** Icons for items and trade goods, and a picture for each random event. */
import { arc, box, canvas, disc, glow, outline, paint, part, poly, ramps, set, type Ramp, type Pixels } from "./pixels";
import { noise, planet, planetShades, rock, space } from "./scenery";

const icon = (draw: (c: Pixels) => void) => (): Pixels => {
  const c = canvas(32, 32);
  draw(c);
  return c;
};

// Three faces share a light source above the left corner.
function crate(c: Pixels, x: number, y: number, size: number, height: number, ramp: Ramp) {
  const [dark, face, light] = ramps[ramp];
  const h = size / 2;
  paint(c, light, poly([x - size, y], [x, y - h], [x + size, y], [x, y + h]));
  paint(c, face, poly([x - size, y], [x, y + h], [x, y + h + height], [x - size, y + height]));
  paint(c, dark, poly([x, y + h], [x + size, y], [x + size, y + height], [x, y + h + height]));
}

/** The same instruments appear on the bridge and at the supply counter. */
export const instruments = {
  reroll: icon(c => {
    paint(c, ramps.ice[1], arc(16, 16, 11, (_, y) => y < 15, 3));
    paint(c, ramps.ice[1], poly([20, 14], [30, 6], [30, 16]));
    paint(c, ramps.steel[2], arc(16, 16, 11, (_, y) => y > 17, 3));
    paint(c, ramps.steel[2], poly([12, 18], [2, 26], [2, 16]));
  }),
  ship: icon(c => {
    part(c, "steel", poly([3, 5], [17, 8], [29, 16], [17, 24], [3, 27], [7, 16]));
    part(c, "hull", poly([6, 12], [20, 12], [26, 16], [20, 20], [6, 20]));
    paint(c, ramps.ice[1], box(15, 14, 6, 4, 1));
    for (const y of [10, 19]) paint(c, ramps.orange[2], box(3, y, 4, 3));
  }),
  hull: icon(c => {
    part(c, "steel", poly([4, 5], [28, 5], [28, 18], [16, 29], [4, 18]));
    part(c, "green", poly([7, 8], [25, 8], [25, 17], [16, 25], [7, 17]), { depth: 1 });
    paint(c, ramps.steel[2], box(14, 10, 4, 11));
    paint(c, ramps.steel[2], box(10, 14, 12, 3));
  }),
  cargo: icon(c => {
    crate(c, 16, 10, 13, 13, "steel");
    paint(c, ramps.hull[1], poly([4, 13], [14, 18], [14, 26], [4, 21]));
    paint(c, ramps.hull[0], poly([18, 18], [28, 13], [28, 21], [18, 26]));
    paint(c, ramps.orange[2], poly([9, 7], [13, 5], [25, 11], [25, 18], [21, 20], [21, 13]));
  }),
  fuel: icon(c => {
    part(c, "steel", box(11, 3, 10, 7, 1));
    part(c, "orange", box(7, 7, 18, 21, 4));
    for (const y of [9, 23]) part(c, "steel", box(6, y, 20, 3, 1), { depth: 1 });
    paint(c, ramps.hull[0], poly([16, 13], [20, 19], [18, 22], [14, 22], [12, 19]));
    paint(c, ramps.yellow[2], box(15, 18, 2, 3));
  }),
  ammo: icon(c => {
    for (const x of [4, 13, 22]) {
      const y = x === 13 ? 3 : 7;
      part(c, "steel", poly([x, y + 9], [x, y + 5], [x + 3, y], [x + 6, y + 5], [x + 6, y + 9]));
      part(c, "yellow", box(x, y + 8, 6, 25 - y - 8), { depth: 1 });
      part(c, "steel", box(x - 1, 25, 8, 3), { depth: 1 });
    }
  }),
  credits: icon(c => {
    part(c, "yellow", disc(16, 16, 13));
    part(c, "brown", disc(16, 16, 10), { depth: 1 });
    paint(c, ramps.yellow[2], poly([22, 10], [12, 10], [9, 16], [12, 22], [22, 22],
      [22, 19], [14, 19], [13, 16], [14, 13], [22, 13]));
    paint(c, ramps.yellow[2], box(15, 8, 3, 4));
    paint(c, ramps.yellow[2], box(15, 20, 3, 4));
  }),
  energy: icon(c => {
    part(c, "hull", disc(16, 16, 13));
    paint(c, ramps.ice[1], poly([17, 3], [7, 18], [15, 18], [12, 29], [25, 13], [17, 13], [22, 3]));
    paint(c, ramps.ice[2], box(14, 14, 5, 2));
  }),
};

const items: Record<string, () => Pixels> = {
  ...combatIcons,
  ...economyIcons,
  ...supplyIcons,
  flask: icon(c => {
    part(c, "steel", box(11, 3, 10, 9, 2));
    part(c, "hull", box(7, 9, 18, 20, 4));
    part(c, "cyan", box(10, 12, 12, 14, 2));
    paint(c, ramps.ice[2], poly([16, 13], [12, 20], [16, 20], [15, 25], [20, 17], [16, 17], [18, 13]));
  }),
  chaff: icon(c => {
    part(c, "steel", box(6, 16, 20, 12, 3));
    for (const x of [9, 15, 21]) {
      part(c, "hull", box(x, 17, 3, 9));
      paint(c, ramps.yellow[2], box(x, 10, 3, 4));
      paint(c, ramps.ice[2], box(x + (x - 15) / 2, 4, 3, 3));
    }
  }),
  thermite: icon(c => {
    part(c, "hull", disc(16, 16, 13));
    part(c, "orange", disc(16, 16, 10));
    paint(c, ramps.yellow[2], poly([16, 7], [22, 21], [10, 21]));
    paint(c, ramps.brown[0], box(15, 13, 2, 5));
  }),
  primer: icon(c => {
    part(c, "ice", poly([4, 5], [28, 5], [26, 19], [16, 29], [6, 19]));
    part(c, "hull", poly([8, 8], [24, 8], [22, 18], [16, 24], [10, 18]));
    paint(c, ramps.ice[2], box(14, 10, 4, 10));
    paint(c, ramps.ice[2], box(11, 13, 10, 4));
  }),
  "load-bearing-spine": icon(c => {
    part(c, "hull", box(11, 2, 10, 28, 2));
    for (const y of [5, 12, 19]) {
      part(c, "steel", box(4, y, 24, 6, 2));
      glow(c, 16, y + 3, 3, "ice");
    }
  }),
  "plating-weave": icon(c => {
    for (const y of [16, 10, 4]) {
      part(c, "steel", poly([4, y], [28, y], [25, y + 8], [16, y + 12], [7, y + 8]));
      paint(c, ramps.ice[1], box(10, y + 3, 12, 2));
    }
  }),
  "bounty-licence": icon(c => {
    part(c, "yellow", disc(16, 16, 13));
    part(c, "hull", disc(16, 16, 10));
    for (const n of [4, 21]) {
      paint(c, ramps.yellow[2], box(n, 15, 7, 2));
      paint(c, ramps.yellow[2], box(15, n, 2, 7));
    }
    glow(c, 16, 16, 3, "orange");
  }),
  "hair-trigger-relays": icon(c => {
    for (const x of [4, 17]) {
      part(c, "steel", box(x, 6, 11, 20, 2));
      part(c, "hull", box(x + 2, 8, 7, 16));
      paint(c, ramps.orange[2], poly([x + 5, 9], [x + 2, 17], [x + 6, 17], [x + 4, 23], [x + 10, 14], [x + 6, 14], [x + 8, 9]));
    }
  }),
  "reinforced-ribs": icon(c => {
    for (const y of [16, 10, 4]) {
      part(c, "steel", poly([3, y + 6], [16, y], [29, y + 6], [29, y + 12], [25, y + 10],
        [25, y + 8], [16, y + 4], [7, y + 8], [7, y + 10], [3, y + 12]), { depth: 1 });
      paint(c, ramps.yellow[2], box(14, y + 1, 4, 3));
    }
  }),
  "cargo-netting": icon(c => {
    crate(c, 16, 10, 13, 14, "brown");
    for (const side of [-1, 1]) {
      for (const offset of [2, 8, 14]) {
        paint(c, ramps.yellow[2], (x, y) => x > 3 && x < 29 && y > 10 && y < 31 - Math.abs(x - 16) / 2
          && Math.abs(y - 15 - offset / 2 - side * (x - 16) * 0.65) < 0.85);
      }
    }
    crate(c, 16, 9, 5, 2, "steel");
  }),
  "lean-injectors": icon(c => {
    for (const [x, y] of [[8, 9], [19, 4]] as const) {
      part(c, "steel", box(x, y, 8, 14, 2));
      part(c, "hull", box(x - 2, y + 6, 12, 6, 1), { depth: 1 });
      paint(c, ramps.ice[1], box(x + 1, y + 8, 6, 2));
      paint(c, ramps.orange[2], poly([x, y + 15], [x + 8, y + 15], [x + 4, y + 22]));
    }
  }),
  "ram-scoop": icon(c => {
    part(c, "steel", poly([3, 5], [28, 12], [25, 27], [13, 24]));
    part(c, "hull", poly([3, 5], [28, 12], [18, 19], [6, 15]));
    for (const x of [8, 12, 16, 20]) paint(c, ramps.ice[1], box(x, x / 4 + 7, 2, 4));
    paint(c, ramps.orange[2], box(18, 22, 6, 2));
  }),
  "overclocked-coils": icon(c => {
    part(c, "steel", poly([2, 18], [18, 2], [30, 14], [14, 30]));
    for (const x of [5, 9, 13, 17]) {
      const y = 19 - x;
      part(c, "orange", poly([x, y], [x + 3, y - 3], [x + 14, y + 8], [x + 11, y + 11]), { depth: 1 });
    }
    glow(c, 9, 23, 4, "ice");
  }),
  "tungsten-slugs": icon(c => {
    for (const x of [4, 12, 20]) {
      const y = 11 - x / 4;
      part(c, "steel", poly([x, y + 4], [x + 3, y - 5], [x + 7, y + 4]), { depth: 1 });
      part(c, "brown", box(x, y + 4, 7, 15, 1), { depth: 1 });
      paint(c, ramps.yellow[2], box(x, y + 14, 7, 2));
    }
  }),
};

function crystal(c: Pixels, x: number, y: number, r: number) {
  paint(c, "59497d", poly([x, y - r], [x + r / 2, y], [x, y + r], [x - r / 2, y]));
  paint(c, "b69bea", poly([x, y - r], [x, y + r], [x - r / 2, y]));
  paint(c, "eee0ff", poly([x, y - r], [x + r / 2, y], [x, y - r / 4]));
}

const goods: Record<string, () => Pixels> = {
  ore: icon(c => {
    crate(c, 16, 21, 13, 3, "hull");
    crystal(c, 10, 16, 10);
    crystal(c, 19, 13, 12);
    crystal(c, 24, 21, 7);
  }),
  scrap: icon(c => {
    for (const y of [16, 10, 4]) {
      part(c, y === 10 ? "brown" : "steel", poly([3, y + 8], [19, y], [29, y + 6], [13, y + 14]), { depth: 1 });
      paint(c, outline, disc(17, y + 6, 2));
    }
    paint(c, ramps.yellow[1], poly([7, 9], [10, 8], [20, 14], [20, 27], [17, 29], [17, 15]));
  }),
  "data-core": icon(c => {
    crate(c, 16, 10, 13, 14, "steel");
    crate(c, 16, 10, 10, 12, "hull");
    crate(c, 16, 9, 6, 3, "cyan");
    for (const x of [9, 12, 20, 23]) paint(c, ramps.ice[1], box(x, 19 - Math.abs(x - 16) / 2, 1, 7));
  }),
};

export const pictureSize = { width: 200, height: 112 };

const scene = (seed: number, draw: (c: Pixels) => void, sky?: string[]) => (): Pixels => {
  const c = space(pictureSize.width, pictureSize.height, seed, sky);
  draw(c);
  return c;
};

function shuttle(c: Pixels, x: number, y: number) {
  paint(c, "87b8d5", poly([x - 41, y + 9], [x, y - 2], [x, y + 2]));
  part(c, "steel", poly([x, y - 3], [x + 19, y - 8], [x + 30, y - 6], [x + 12, y + 2],
    [x + 2, y + 8], [x + 4, y + 2]), { depth: 1 });
  paint(c, outline, box(x + 16, y - 6, 6, 2));
  glow(c, x, y, 3, "ice");
}

function encounterPicture(seed: number, motif: "gate" | "sun" | "station" | "beacon" | "debris", lamp: Ramp) {
  return scene(seed, c => {
    const random = noise(seed * 4187);
    planet(c, 35 + Math.floor(random() * 140), 111, 40 + Math.floor(random() * 48), planetShades[seed % planetShades.length]);
    const x = 56 + Math.floor(random() * 76);
    const y = 33 + Math.floor(random() * 24);
    if (motif === "gate" || motif === "sun") {
      const sun = motif === "sun";
      part(c, sun ? lamp : "steel", disc(x, y, 31));
      paint(c, outline, disc(x, y, 26));
      if (sun) glow(c, x, y, 21, lamp);
      for (const side of [-1, 1]) {
        part(c, "hull", box(x + side * 29 - 6, y - 18, 12, 36, 4));
        for (const d of [-9, 0, 9]) glow(c, x + side * 29, y + d, 3, lamp);
      }
    } else if (motif === "debris") {
      for (let i = 0; i < 13; i++) {
        const dx = Math.floor(random() * 160) + 20;
        const dy = Math.floor(random() * 48) + 15;
        rock(c, dx, dy, 4 + random() * 11, seed + i);
        glow(c, dx, dy, 3, lamp);
      }
    } else {
      part(c, "steel", box(x - 50, y - 2, 100, 4));
      for (const side of [-1, 1]) {
        for (let i = 0; i < 3; i++) part(c, "hull", box(x + side * (24 + i * 10) - 4, y - 11, 8, 22, 1));
      }
      part(c, "steel", box(x - 9, y - 25, 18, 50, 5));
      if (motif === "station") {
        for (const dy of [-13, 13]) part(c, lamp, box(x - 18, y + dy - 4, 36, 8, 3));
      } else {
        paint(c, ramps[lamp][2], arc(x, y - 13, 23, (_, py) => py > y - 2, 3));
      }
      glow(c, x, y, 7, lamp);
    }
    shuttle(c, x < 100 ? 142 : 46, 86);
  });
}

const events: Record<string, () => Pixels> = {
  "research-outpost": () => {
    const c = space(400, 224, 91, ["080c1a", "171b39", "293053", "4f4770", "615584"]);
    paste(c, station(91), 40, 22);
    const x = 40 + berth.x, y = 22 + berth.y;
    paste(c, generatedSprite(511), x - 38, y - 24);
    // Opposed scanning heads and their beams across the berth.
    for (const offset of [-22, 16]) {
      const col = x + offset;
      for (const side of [-1, 1]) {
        const row = y + side * 32;
        part(c, "steel", box(col - 9, row - 6, 18, 12, 3));
        part(c, "hull", box(col - 7, row - 5, 14, 8, 2));
        for (const dx of [-4, 0, 4]) glow(c, col + dx, row - side * 3, 3, "ice");
      }
      for (const dx of [-4, 0, 4]) paint(c, ramps.ice[1], box(col + dx, y - 28, 1, 57));
    }
    return c;
  },
  "sealed-crates": scene(88, c => {
    paste(c, generatedSprite(511), 6, 32);
    part(c, "steel", box(91, 29, 90, 54, 6));
    part(c, "hull", box(94, 31, 84, 48, 4));
    for (let i = 0; i < 8; i++) {
      const x = 105 + i % 4 * 20, y = 40 + Math.floor(i / 4) * 22;
      crate(c, x, y, 9, 10, "orange");
      paint(c, ramps.ice[2], box(x + 2, y + 5, 4, 2));
    }
    for (const y of [26, 82]) part(c, "steel", box(86, y, 98, 4, 1));
  }),
  "stranded-pilot": scene(89, c => {
    paste(c, generatedSprite(193), 68, 34);
    const random = noise(262);
    for (let i = 0; i < 24; i++) {
      const x = 80 - Math.floor(random() * 64);
      part(c, "steel", disc(x, 50 + Math.floor((random() - 0.5) * (90 - x)), 1 + random() * 2));
    }
    glow(c, 84, 52, 6, "orange");
    for (let i = 0; i < 3; i++) part(c, "cyan", box(142 + i * 6, 43 - 3 * i, 2, 6 + 6 * i));
  }),
  "wired-weapon-rack": scene(90, c => {
    paste(c, generatedSprite(42), 4, 26);
    for (const y of [24, 78]) part(c, "steel", box(80, y, 94, 9, 3));
    for (const x of [88, 108, 128, 148]) {
      part(c, "steel", box(x + 4, 12, 7, 86, 2));
      part(c, "hull", box(x, 34, 15, 44, 4));
      for (let i = 0; i < 4; i++) part(c, "steel", box(x + 2, 39 + i * 6, 11, 3, 1));
      glow(c, x + 7, 70, 4, "red");
    }
    paint(c, ramps.red[1], box(77, 70, 81, 1));
    part(c, "orange", box(66, 64, 16, 13, 2));
    glow(c, 74, 70, 3, "red");
  }),
  "toll-gate": encounterPicture(51, "gate", "red"),
  "glass-forge": encounterPicture(52, "sun", "orange"),
  "funeral-orbit": encounterPicture(53, "beacon", "yellow"),
  "cold-storage": encounterPicture(54, "station", "ice"),
  "mine-choir": encounterPicture(55, "debris", "red"),
  "sun-sail": encounterPicture(56, "sun", "yellow"),
  "ghost-market": encounterPicture(57, "station", "purple"),
  "racing-beacon": encounterPicture(58, "beacon", "green"),
  "surgical-drones": hospital,
  "black-box": encounterPicture(60, "beacon", "red"),
  "ice-comet": encounterPicture(61, "debris", "ice"),
  "mirror-array": encounterPicture(62, "sun", "cyan"),
  "auction-pod": encounterPicture(63, "station", "orange"),
  "gravity-well": encounterPicture(64, "gate", "purple"),
  "red-crossing": encounterPicture(65, "gate", "orange"),
  "static-garden": encounterPicture(66, "debris", "green"),
  "lifeboat": encounterPicture(67, "beacon", "cyan"),
  "scrap-press": encounterPicture(68, "station", "yellow"),
  "distress-decoy": encounterPicture(69, "debris", "orange"),
  "storm-chaser": encounterPicture(70, "sun", "purple"),
  "silent-freighter": scene(11, c => {
    planet(c, 165, 111, 77, planetShades[1]);
    // The broken spine runs diagonally across the sunlit limb.
    part(c, "hull", poly([8, 55], [116, 22], [135, 32], [121, 51], [21, 82]), { depth: 3 });
    for (let i = 0; i < 6; i++) {
      const x = 26 + i * 16;
      const y = 48 - i * 5;
      part(c, "steel", poly([x, y], [x + 13, y - 4], [x + 18, y + 11], [x + 5, y + 15]));
      paint(c, outline, box(x + 7, y + 2, 5, 6));
      paint(c, i === 4 ? ramps.yellow[2] : ramps.hull[2], box(x + 10, y + 19, 5, 2));
    }
    for (const y of [57, 68]) part(c, "hull", box(4, y, 19, 9, 2));
    part(c, "steel", poly([144, 30], [171, 37], [177, 52], [147, 48]));
    paint(c, outline, box(155, 38, 15, 3));
    for (let i = 0; i < 14; i++) paint(c, ramps.hull[2], box(126 + i * 2, 18 + i * 17 % 45, 3, 2));
    shuttle(c, 94, 88);
  }),
  "ion-squall": scene(23, c => {
    const random = noise(4);
    planet(c, 38, 150, 94, planetShades[0]);
    for (const start of [78, 123, 184]) {
      let x = start;
      for (let y = 0; y < 104; y++) {
        x += Math.round(random() * 6 - 3.5);
        for (let dx = -8; dx <= 8; dx++) {
          const d = Math.abs(dx);
          if (d <= 2 || random() > d / 10) set(c, x + dx, y, d === 0 ? "ffffff" : d < 3 ? "98cbe8" : "6659a6");
        }
        if (y % 29 === 0) paint(c, "bfbcf4", poly([x, y], [x + 19, y + 11], [x + 6, y + 6]));
      }
    }
    shuttle(c, 115, 64);
  }, ["101633", "202850", "433974", "6659a6", "a685c5"]),
  "fuel-peddler": scene(31, c => {
    planet(c, 17, 13, 58, planetShades[2]);
    part(c, "hull", poly([44, 58], [127, 34], [174, 48], [145, 75], [57, 81]));
    for (const y of [28, 48]) {
      part(c, "orange", box(58, y, 74, 19, 9), { depth: 3 });
      for (const x of [72, 111]) part(c, "steel", box(x, y - 1, 6, 21, 2), { depth: 1 });
      glow(c, 53, y + 10, 5, "ice");
    }
    part(c, "steel", poly([130, 32], [153, 32], [180, 51], [170, 64], [130, 68]));
    part(c, "cyan", poly([146, 36], [153, 36], [170, 49], [146, 49]));
    paint(c, ramps.yellow[2], box(136, 56, 22, 3));
    paint(c, ramps.steel[1], arc(137, 71, 24, (_, y) => y >= 71, 3));
    shuttle(c, 82, 91);
  }),
  "ore-rich-asteroid": scene(47, c => {
    planet(c, 203, 123, 82, planetShades[3]);
    const random = noise(37);
    for (let i = 0; i < 28; i++) {
      const x = random() * 200;
      rock(c, x, 96 - x * 0.45 + random() * 26, 2 + random() * 6, i + 1);
    }
    rock(c, 79, 57, 46, 8, ["252138", "484256", "74647a"]);
    for (const [x, y, r] of [[57, 42, 17], [66, 51, 10], [91, 67, 14], [100, 61, 8], [83, 25, 6]] as const) crystal(c, x, y, r);
    shuttle(c, 145, 33);
    rock(c, 183, 109, 26, 16);
  }),
};

const from = (table: Record<string, () => Pixels>) => (id: string): Pixels => {
  const draw = table[id];
  if (!draw) throw new Error(`No drawing for ${id}`);
  return draw();
};

export const itemSprite = from(items);
export const goodSprite = from(goods);
export const eventPicture = from(events);
