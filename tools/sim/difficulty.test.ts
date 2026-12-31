import { expect, it } from "vitest";
import { campaign } from "./campaign";
import { difficulty } from "./difficulty";

it("records where and why an unfinished run ended, the same each time", () => {
  const run = campaign(1, 0, "Cautious", "blockade");
  expect(run.end).not.toBe("win");
  expect(run.death).toMatchObject({ act: run.entries.length });
  expect(campaign(1, 0, "Cautious", "blockade")).toEqual(run);
  expect(campaign(61, 0, "Cautious", "dealer").death).toBeUndefined();
  expect(difficulty([run])).toContain(run.death!.cause);
});
