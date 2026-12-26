import { expect, test } from "vitest";
import { marker, starChart } from "./starChart";
import { nodeStyles } from "../theme";
import type { NodeKind } from "../../game/map";

test("the chart repeats for the same seed and changes between seeds", () => {
  const sky = starChart(123456);
  expect(sky.data.every(Boolean)).toBe(true);
  expect(starChart(123456).data.every((pixel, i) => pixel === sky.data[i])).toBe(true);
  expect(starChart(876543).data.some((pixel, i) => pixel !== sky.data[i])).toBe(true);
});

test("each encounter and elite has a distinct silhouette", () => {
  const kinds = Object.keys(nodeStyles) as NodeKind[];
  const icons = [...kinds.map(marker), marker("elite")];
  const shapes = icons.map(icon => icon.data.map(pixel => pixel ? "#" : ".").join(""));
  expect(shapes.every(shape => shape.includes("#"))).toBe(true);
  expect(new Set(shapes).size).toBe(icons.length);
});
