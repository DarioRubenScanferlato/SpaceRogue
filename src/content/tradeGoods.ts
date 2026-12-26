import type { TradeGood } from "../game/ship";

/**
 * Cargo bought and sold at shops. A shop is plentiful in a good, short of it or neither, and the profit is in
 * carrying it from one kind to another. Numbers are first guesses.
 */
export const ore: TradeGood = {
  id: "ore", name: "Ore", size: 1,
  prices: { plentiful: { charges: 2, pays: 1 }, normal: { charges: 4, pays: 3 }, short: { charges: 7, pays: 6 } },
};
export const scrap: TradeGood = {
  id: "scrap", name: "Scrap", size: 1,
  prices: { plentiful: { charges: 2, pays: 1 }, normal: { charges: 3, pays: 2 }, short: { charges: 5, pays: 4 } },
};
/** A single piece: a shop has one, and it takes more room. */
export const dataCore: TradeGood = {
  id: "data-core", name: "Data core", size: 5, stock: 1,
  prices: { plentiful: { charges: 14, pays: 10 }, normal: { charges: 22, pays: 17 }, short: { charges: 32, pays: 27 } },
};

export const tradeGoods: readonly TradeGood[] = [ore, scrap, dataCore];
