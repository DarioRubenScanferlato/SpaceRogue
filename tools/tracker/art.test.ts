import { describe, expect, it } from "vitest";
import { starterExamples } from "../../src/content/wikiFleet";
import { generatedSprite } from "../../src/scenes/art/generatedShip";
import { drawingFor } from "./shared/art";

describe("wiki game art", () => {
  it("uses generated beta starters and the later Corsair variant", () => {
    for (const ship of starterExamples()) {
      expect(drawingFor("docs/content/ships.md", ship.name)?.()).toEqual(generatedSprite(ship.deck!.seed));
    }
    expect(drawingFor("docs/content/enemies-in-game.md", "Corsair support frigate")).toBeDefined();
  });

  it.each([
    ["enemies", "Cinder moth"], ["events", "Silent freighter"], ["events", "Sealed crates"],
    ["events", "Wired weapon rack"], ["events-in-game", "Stranded pilot"], ["trade-goods", "Ore"],
    ["modules/weapons", "Pulse laser"], ["items", "Cargo netting"], ["starting-modules", "Fission core"],
  ])("matches %s by its entry name", (page, name) => {
    expect(drawingFor(`docs/content/${page}.md`, name)?.().data.some(Boolean)).toBe(true);
  });

  it("leaves missing art blank even if a different category has the same name", () => {
    expect(drawingFor("docs/content/events.md", "Missing event")).toBeUndefined();
    expect(drawingFor("docs/content/items.md", "Ore")).toBeUndefined();
    expect(drawingFor("docs/content/modules/shields.md", "Pulse laser")).toBeUndefined();
  });
});

it("replays the same compact hospital in Surgical drones and both wiki pages", async () => {
  const { eventPicture } = await import("../../src/scenes/art/pictures");
  const original = eventPicture("surgical-drones");
  expect(original.data).toContain("edfffa");
  for (const page of ["events", "events-in-game"]) {
    const wiki = drawingFor(`docs/content/${page}.md`, "Surgical drones")!();
    expect(wiki.width).toBe(original.width);
    expect(wiki.height).toBe(original.height);
    expect(wiki.data.every((colour, i) => original.data[i] === colour)).toBe(true);
  }
});
