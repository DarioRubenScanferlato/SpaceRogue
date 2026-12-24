import type { Scene } from "phaser";
import type { RunState } from "../game/run";
import { ammoSize, cargoCapacity, cargoUsed, maxHull } from "../game/ship";
import { colors } from "./theme";
import { addBar, addText } from "./ui";

/** Hull and cargo as bars, then fuel, ammo and credits. */
export function drawShipStatus(scene: Scene, run: RunState, x: number): void {
  if (run.stage.name === "pickShip") throw new Error("No ship to show");
  const { ship } = run.stage;
  const top = 26;

  addText(scene, x, top, ship.design.name, 17);
  addText(scene, x + 130, top, "Hull", 14, colors.mutedText);
  addBar(scene, { x: x + 168, y: top + 3, width: 140, height: 14 }, maxHull(ship), [
    { value: ship.hull, color: colors.hull },
  ]);
  addText(scene, x + 316, top, `${ship.hull}/${maxHull(ship)}`, 14);

  addText(scene, x + 390, top, "Cargo", 14, colors.mutedText);
  addBar(scene, { x: x + 440, y: top + 3, width: 180, height: 14 }, cargoCapacity(ship), [
    { value: run.fuel, color: colors.fuel },
    { value: run.ammo * ammoSize(ship), color: colors.ammo },
  ]);
  addText(scene, x + 628, top, `${cargoUsed(ship, run.fuel, run.ammo)}/${cargoCapacity(ship)}`, 14);

  addText(scene, x + 710, top, `Fuel ${run.fuel}`, 15, "#ff9f43");
  addText(scene, x + 800, top, `Ammo ${run.ammo}`, 15, "#e8d84a");
  addText(scene, x + 890, top, `Credits ${run.credits}`, 15);
}
