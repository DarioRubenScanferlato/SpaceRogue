# Shops and rest stops

## Sub-features

Shop: the space port's shop without the free bonus. Both have trade goods (ore, scrap, data core) on the second tab. Rest stop: repair or explore, not both; move and turn modules; throw cargo away.

## How to get to it (user POV)

Travel to a Shop or Rest stop node.

## Driving it with drive.mjs

Find a path with the node kind `shop` or `rest` in `run().map`, then `travel` along it. In a shop: `click(at.tradeTab)`, `do({ type: "buyGood", id: "ore", units: 5 }, at.trade(0, "buy5"))`. At a rest stop: `do({ type: "explore" }, at.explore)` or `do({ type: "rest" }, at.rest)`; throw cargo away with `at.dumpAtRest(row, amount)`. `leave()` moves on.

## Gotchas

- Nothing damages the hull yet, so Rest and repair is refused at full hull. Cover repairs with `src/game/rest.test.ts`.
