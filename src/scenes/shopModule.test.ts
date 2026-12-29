import { expect, it } from "vitest";
import { betaRun } from "../content/run";
import { installedSprite, panelSize } from "./art/installedModule";
import { offerArea, offerCell } from "./shopModule";

it("fits every shop footprint and its hover outline at the same whole-pixel scale", () => {
  const scale = offerCell / panelSize;
  expect(Number.isInteger(scale)).toBe(true);
  for (const module of betaRun.port.modules) {
    const art = installedSprite(module, 0, 95);
    expect(art.width * scale + 8, module.name).toBeLessThanOrEqual(offerArea.width);
    expect(art.height * scale + 8, module.name).toBeLessThanOrEqual(offerArea.height);
  }
});
