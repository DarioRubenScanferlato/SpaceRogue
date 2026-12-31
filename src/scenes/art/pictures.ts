/** Icons for items and trade goods, and a picture for each random event. */
import { goodIcons, instrumentIcons, starterIcons } from "./baseIcons";
import { combatIcons, economyIcons, supplyIcons, turningIcons } from "./modIcons";
import type { Pixels } from "./pixels";

/** The same instruments appear on the bridge and at the supply counter. */
export const instruments = instrumentIcons;

const items: Record<string, () => Pixels> = { ...combatIcons, ...economyIcons, ...supplyIcons, ...turningIcons, ...starterIcons };
const goods: Record<string, () => Pixels> = goodIcons;

const from = (table: Record<string, () => Pixels>) => (id: string): Pixels => {
  const draw = table[id];
  if (!draw) throw new Error(`No drawing for ${id}`);
  return draw();
};

export const itemSprite = from(items);
export const goodSprite = from(goods);
export { eventPicture, pictureSize } from "./eventArt";
