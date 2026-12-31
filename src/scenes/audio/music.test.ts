import { describe, expect, it } from "vitest";
import { settings, startMusic } from "./music";

describe("music (T310)", () => {
  it("is off until switched on, so a click makes no sound", () => {
    expect(settings.on).toBe(false);
    // Tests have no AudioContext: starting while off must not reach for one.
    expect(() => startMusic()).not.toThrow();
  });
});
