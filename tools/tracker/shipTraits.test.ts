import { shipIdeas } from "./shared/shipIdeas";
import { PALETTES } from "../../src/scenes/art/shipPalettes";
import { GENE_LABELS } from "../../src/game/hull";
import { expect, it } from "vitest";
import { genesFromSeed } from "../../src/game/hull";
import { traits } from "./shared/shipTraits";

it("keeps hull, drive and paint trade-offs independent", () => {
  const { hull } = genesFromSeed(2);
  const a = traits(2, hull, 0, 8);
  expect(a).toMatchObject({ hull: 21, dodge: 10, output: 2.5, reserve: 6, cargo: 64, credits: 34 });
  expect(traits(2, 2, 0, 8)).toMatchObject({ hull: 27, dodge: 0, output: 2.5, credits: 34 });
  expect(traits(2, hull, 3, 8)).toMatchObject({ hull: 21, output: 3.5, reserve: 2, cargo: 64 });
  expect(traits(2, hull, 0, 1)).toMatchObject({ hull: 21, reserve: 6, cargo: 56, credits: 46 });
  expect(traits(2, hull, 0, 8)).toEqual(a);
});

it("ties each proposed perk to a selectable visual feature", () => {
  for (const [part, name] of shipIdeas) {
    expect(part === "paint" ? PALETTES.map(p => p.name) : GENE_LABELS[part]).toContain(name);
  }
  for (const part of ["hull", "drive"] as const) {
    expect(shipIdeas.filter(([key]) => key === part).map(([, name]) => name)).toEqual(GENE_LABELS[part]);
  }
});

it("keeps all four growth studies distinct at one scale without changing the source", async () => {
  const { shipGrowth } = await import("./shared/shipGrowth");
  for (const [seed, palette] of [[2, 1], [3, 5], [215, 8]] as const) {
    const genes = genesFromSeed(seed);
    const stages = shipGrowth(seed, genes, PALETTES[palette]!);
    expect(new Set(stages.map(s => s.sprite.data.join(","))).size).toBe(4);
    expect(new Set(stages.map(s => s.sprite.width + "x" + s.sprite.height)).size).toBe(1);
    expect(genes).toEqual(genesFromSeed(seed));
  }
});
