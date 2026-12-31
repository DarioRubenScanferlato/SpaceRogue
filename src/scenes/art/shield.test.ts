import { describe, expect, it } from "vitest";
import { shieldEdge, shieldField, shieldPicture, shieldShape } from "./shield";

// A ship of two bars with a narrow slot between them, 30 by 20.
const hull = (x: number, y: number) => x >= 5 && x < 25 && ((y >= 4 && y < 8) || (y >= 12 && y < 16));
const field = shieldField(hull, 30, 20);
const alpha = (picture: Uint8ClampedArray, x: number, y: number) => picture[((y + field.pad) * field.width + x + field.pad) * 4 + 3]!;
const total = (picture: Uint8ClampedArray) => picture.reduce((sum, value, i) => (i % 4 === 3 ? sum + value : sum), 0);

describe("shield", () => {
  it("draws nothing without points", () => {
    expect(total(shieldPicture(field, 0, 3))).toBe(0);
  });

  it("shows more for every point, up to and past where it stops thickening", () => {
    const amounts = Array.from({ length: 16 }, (_, i) => total(shieldPicture(field, i + 1, 3)));
    amounts.slice(1).forEach((amount, i) => expect(amount).toBeGreaterThan(amounts[i]!));
    expect(shieldShape(4).thickness).toBeGreaterThan(shieldShape(3).thickness);
    expect(shieldShape(12).thickness).toBe(shieldShape(10).thickness);
  });

  it("stays off the hull and out of the slot between its parts", () => {
    const picture = shieldPicture(field, 15, 3);
    expect(alpha(picture, 10, 5)).toBe(0);
    expect(alpha(picture, 15, 10)).toBe(0);
    expect(alpha(picture, 15, 0)).toBeGreaterThan(0);
  });

  it("gives the column where a shot meets it from either side", () => {
    const left = shieldEdge(field, 4, 3, 1, field.pad + 6, "left");
    const right = shieldEdge(field, 4, 3, 1, field.pad + 6, "right");
    expect(left).toBeLessThan(field.pad + 5);
    expect(right).toBeGreaterThan(field.pad + 25);
    // Far above the ship it still lands on the shell.
    expect(shieldEdge(field, 4, 3, 1, 0, "left")).toBeGreaterThan(0);
  });
});
