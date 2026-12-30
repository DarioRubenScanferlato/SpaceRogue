/** A loose module's sprite: the same machinery as a fitted part (T192), on neutral plates, enlarged. */
import type { Module, Rotation } from "../../game/ship";
import { installedSprite } from "./installedModule";
import { canvas, type Pixels } from "./pixels";

export const cellPixels = 32;
/** The grey workhorse paint, so a part in stock belongs to no particular ship. */
const stockPaint = 0;
const enlarge = 4;

export function moduleSprite(module: Module, rotation: Rotation = 0): Pixels {
  const small = installedSprite(module, rotation, stockPaint);
  const big = canvas(small.width * enlarge, small.height * enlarge);
  big.data = big.data.map((_, at) =>
    small.data[Math.floor(at / big.width / enlarge) * small.width + Math.floor((at % big.width) / enlarge)]!);
  return big;
}
