import { describe, expect, it } from "vitest";
import { startingShips } from "../../src/content/ships";
import { hullSprite } from "../../src/scenes/art/ships";
import { drawingFor } from "./shared/art";

describe("wiki game art", () => {
  it("uses the current ship drawing on both pages", () => {
    for (const ship of startingShips) {
      for (const page of ["ships", "ship-reviews"]) {
        expect(drawingFor(`docs/content/${page}.md`, ship.name)?.()).toEqual(hullSprite(ship));
      }
    }
  });

  it.each([
    ["enemies", "Cinder moth"], ["events", "Silent freighter"], ["trade-goods", "Ore"],
    ["modules/weapons", "Pulse laser"], ["items", "Cargo netting"], ["starting-modules", "Fission core"],
  ])("matches %s by its entry name", (page, name) => {
    expect(drawingFor(`docs/content/${page}.md`, name)?.().data.some(Boolean)).toBe(true);
  });

  it("leaves missing art blank even if a different category has the same name", () => {
    expect(drawingFor("docs/content/events.md", "Sealed crates")).toBeUndefined();
    expect(drawingFor("docs/content/items.md", "Ore")).toBeUndefined();
    expect(drawingFor("docs/content/modules/shields.md", "Pulse laser")).toBeUndefined();
  });
});
