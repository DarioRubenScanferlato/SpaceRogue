import type { RestConfig } from "../game/rest";
import { scrap } from "./tradeGoods";

/** Rest stops: repair, or explore for money and sometimes cargo. Numbers are first guesses. */
export const rest: RestConfig = {
  repairShare: 0.3,
  finds: [
    { weight: 6, kind: "credits", min: 8, max: 20 },
    { weight: 2, kind: "fuel", min: 3, max: 8 },
    { weight: 1, kind: "ammo", min: 2, max: 6 },
    { weight: 1, kind: "goods", good: scrap, min: 3, max: 8 },
  ],
};
