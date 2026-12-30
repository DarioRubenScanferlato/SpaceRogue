import { GRID_H, GRID_W } from "../../game/hull";
import { PALETTES } from "./shipPalettes";
import { generateEnemy } from "../../game/variants";
import { describe, expect, it } from "vitest";
import { bellBuoy, dreadnought, enemies, nightShift, scrapperTender } from "../../content/enemies";
import { events } from "../../content/events";
import { betaRun } from "../../content/run";
import { startingModules } from "../../content/modules";
import { stationModules } from "../../content/modules/station";
import { port } from "../../content/port";
import { startingShips } from "../../content/ships";
import { baseModule, rotate, type Module, type Rotation } from "../../game/ship";
import { background, planetFor, seedOf } from "./backgrounds";
import { installedSprite, panelSize } from "./installedModule";
import { moduleSprite } from "./modules";
import { instruments, eventPicture, goodSprite, itemSprite } from "./pictures";
import { get, ramps, type Pixels } from "./pixels";
import { planetShades } from "./scenery";
import { enemySprite, hullMargin, hullSprite } from "./ships";
import { lookOf } from "./shots";

const modules: Module[] = [...startingModules.reactors, ...startingModules.weapons, ...startingModules.cargoBays, ...betaRun.port.modules, ...stationModules];
const picture = ({ data }: Pixels) => data.join(",");
const different = (pictures: Pixels[]) => expect(new Set(pictures.map(picture)).size).toBe(pictures.length);

describe("art", () => {
  it("replays fitted machinery with the host paint and fills exactly its rotated footprint", () => {
    for (const module of modules) {
      const first = installedSprite(module, 0, 9);
      expect(installedSprite(module, 0, 9)).toEqual(first);
      expect(installedSprite(module, 0, 10)).not.toEqual(first);
      for (const rotation of [0, 1, 2, 3] as const) {
        const sprite = installedSprite(module, rotation, 9);
        const shape = rotate(module.shape, rotation);
        expect(sprite.height).toBe(shape.length * panelSize);
        expect(sprite.width).toBe(shape[0]!.length * panelSize);
        expect(sprite.data.every((pixel, index) => {
          const y = Math.floor(index / sprite.width / panelSize);
          const x = Math.floor(index % sprite.width / panelSize);
          return Boolean(pixel) === (shape[y]![x] === "#");
        }), module.name).toBe(true);
      }
    }
  });

  it("draws distinct instruments on 32 pixel tiles", () => {
    const icons = Object.values(instruments).map(draw => draw());
    different(icons);
    for (const icon of icons) {
      expect([icon.width, icon.height]).toEqual([32, 32]);
      expect(icon.data.filter(Boolean).length).toBeGreaterThan(100);
    }
  });

  it.each(modules)("draws $name on its own cells, however it is turned", (module) => {
    for (const rotation of [0, 1, 2, 3] as Rotation[]) {
      const shape = rotate(module.shape, rotation);
      const sprite = moduleSprite(module, rotation);
      expect([sprite.width, sprite.height]).toEqual([Math.max(...shape.map((row) => row.length)) * 32, shape.length * 32]);
      sprite.data.forEach((colour, at) => {
        const cell = shape[Math.floor(at / sprite.width / 32)]![Math.floor((at % sprite.width) / 32)];
        if (cell !== "#") expect(colour).toBeNull();
      });
      expect(sprite.data.filter(Boolean).length).toBeGreaterThan(0);
    }
  });

  it("gives every module its own picture", () => {
    const seen = new Map<string, string>();
    for (const module of modules) {
      const drawn = picture(moduleSprite(module));
      expect(seen.get(drawn), module.name).toBeUndefined();
      seen.set(drawn, module.name);
    }
  });

  it("gives every ship, item, trade good and event its own picture", () => {
    different(startingShips.map(hullSprite));
    different([...enemies, dreadnought, bellBuoy, nightShift].map(enemySprite));
    different([...betaRun.port.items, ...(betaRun.port.consumables ?? [])].map(({ id }) => itemSprite(id)));
    different(port.tradeGoods.map(({ id }) => goodSprite(id)));
    different(events.map(({ id }) => eventPicture(id)));
  });

  it("keeps sockets on playable cells even where armour bridges the grid", () => {
    const grid = ["..##..", "######", "######", "..##.."];
    const hull = hullSprite({ id: "pathfinder", grid });
    const { left, top } = hullMargin;
    for (const [y, row] of grid.entries()) {
      for (const [x, cell] of [...row].entries()) {
        const centre = get(hull, left + x * 32 + 16, top + y * 32 + 16);
        expect(centre === ramps.hull[1]).toBe(cell === "#");
      }
    }
    expect(get(hull, left + 48, top + 16)).toBe(ramps.steel[1]);
  });

  it("draws every enemy with the ship generator, the same each time", () => {
    for (const enemy of [...enemies, dreadnought, scrapperTender, bellBuoy, nightShift]) {
      const sprite = enemySprite(enemy);
      expect(sprite, enemy.name).toMatchObject({ width: GRID_W, height: GRID_H });
      expect(enemySprite(enemy)).toEqual(sprite);
    }
  });
});

it.each(events)("leaves a clear edge round $name, so no frame shows", ({ id }) => {
  const { width, height, data } = eventPicture(id);
  const touching = data.filter((colour, at) =>
    colour && (at < width || at >= width * (height - 1) || at % width === 0 || at % width === width - 1));
  expect(touching).toEqual([]);
});

describe("backgrounds", () => {
  const seeds = Array.from({ length: 40 }, (_, at) => seedOf(`node ${at}`));

  it("vary the planet in colour, size and position", () => {
    const planets = seeds.map(planetFor);
    expect(new Set(planets.map(({ colour }) => colour)).size).toBe(planetShades.length);
    for (const key of ["radius", "x", "y"] as const) expect(new Set(planets.map((one) => one[key])).size).toBeGreaterThan(20);
  });

  it("look the same each time, and different at each kind of place", () => {
    expect(picture(background("port", 5))).toBe(picture(background("port", 5)));
    different([background("port", 5), background("shop", 5), background("event", 5), background("port", 6)]);
  });
});

describe("shots", () => {
  const weapons = [...modules.filter((module) => module.type === "weapon"), ...enemies.flatMap((enemy) => enemy.weapons)];
  const look = (name: string) => lookOf(weapons.find((weapon) => weapon.name === name)!);

  it("look like what the weapon is", () => {
    expect(look("Spike driver").kind).toBe("lance");
    expect(look("Needle lance").kind).toBe("lance");
    expect(look("Plasma thrower").kind).toBe("flare");
    expect(look("Ember spitter").kind).toBe("flare");
    expect(look("Disruptor").kind).toBe("ring");
    expect(look("Slug cannon").kind).toBe("slug");
    expect(look("Flechette rack").kind).toBe("needles");
    expect(look("Pulse laser").kind).toBe("beam");
  });

  it("cover every kind of effect", () => {
    expect(new Set(weapons.map((weapon) => lookOf(weapon).kind))).toEqual(
      new Set(["beam", "slug", "needles", "lance", "flare", "ring"]),
    );
  });
});

it("replays fleet pixels and varies the silhouette within each family", () => {
  for (const base of betaRun.laterActs![0]!.enemies) {
    if (!generateEnemy(base, 1).frame) continue;
    const masks = new Set<string>();
    for (const seed of [1, 2, 3, 4]) {
      const sprite = enemySprite(generateEnemy(base, seed));
      expect([sprite.width, sprite.height]).toEqual([GRID_W, GRID_H]);
      const colors = new Set(sprite.data.filter(pixel => pixel !== null));
      expect(colors.size).toBeGreaterThan(6);
      expect(PALETTES.some(p => {
        const paints = new Set(Object.values(p.c).map(color => color.slice(1)));
        return [...colors].every(color => paints.has(color));
      })).toBe(true);
      // The weapon muzzle faces left, toward the player.
      expect([0, 3].some(d => get(sprite, 1, GRID_H / 2 + d))).toBe(true);
      expect(picture(enemySprite(generateEnemy(base, seed))) === picture(sprite)).toBe(true);
      masks.add(sprite.data.map(pixel => pixel ? "#" : ".").join(""));
    }
    expect(masks.size, base.name).toBeGreaterThan(2);
  }
});

it("distinguishes both refit rails in every rotation", () => {
  for (const rotation of [0, 1, 2, 3] as const) {
    different([0, 1, 2].map(upgrades => installedSprite(baseModule({ module: startingModules.weapons[0], uid: 1, upgrades }), rotation, 1)));
  }
});
