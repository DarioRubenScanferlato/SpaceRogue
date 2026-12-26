# Let a merchant pick a destination

T149 research for beta. The first prototype should expose one real buyer before the player commits cargo. Keep current prices for the test. A ship that knows a buyer wants ore can choose between a profitable detour, a safer repair route and keeping space for ammunition.

## What other games teach

[Hello Games’ Orbital update](https://www.nomanssky.com/orbital-update/) lets an economy scanner locate temporary demand for particular goods. A forward-only run already creates a deadline. Use the fork where the buyer falls out of reach, so pausing to read a choice costs nothing.

[EVE University’s trading guide](https://wiki.eveuniversity.org/Market) explains why both the spread and the amount that can be sold matter. Show how many units a buyer will take at the attractive price. A single high price can be misleading once the player moves the market.

## What fits in five cargo spaces?

These are incremental credits from the current market rules. Buy at plentiful supply, sell the entire lot at one untouched destination. No item modifiers. The last column assumes one equally likely draw for each destination tier and ignores the risk of missing the shop.

| Lot | Cost | Plentiful buyer | Normal buyer | Short buyer | Blind mean |
| --- | ---: | ---: | ---: | ---: | ---: |
| Five ore | 10 | −5 | +5 | +20 | +6.67 |
| Five scrap | 10 | −5 | 0 | +10 | +1.67 |
| One Data core | 14 | −4 | +3 | +13 | +4.00 |
| Ten ore, ten spaces | 30 | −20 | −10 | +15 | −5.00 |

Checked against `marketOffer` in [port.ts](../../src/game/port.ts) by summing the unit quotes at net positions 0 through quantity minus one for purchases, and their negatives for sales. The sixth ore costs four and sells for three at the best destination. Filling the hold can lower total profit.

## Worked route

Depart with 40 credits, 35 fuel and a 45-space hold. Buy five ore for 10. Five spaces remain for other purchases. A buyer two steps ahead is short of ore. Its branch costs three fuel against two on the alternative. Sell for 30, leaving 60 credits. Allow one credit for the extra travel fuel and the detour nets 19. The buyer now pays three for the next ore. Show that change before the player buys more.

The alternative Scrap skiff pays eight credits and three fuel on victory, worth up to eleven at replacement prices before combat fuel, damage and other loot. It might still be the better choice if the ship needs fuel immediately, can collect a bounty, or would miss a repair stop. The route example assumes the merchant reaches the buyer safely. A blind ore shipment earns less on average than the skiff’s cash payout alone.

## Three strategies to test

1. **Haul a known shortage.** Mark one reachable shop within three steps and quote the first five units. Let the player compare route costs and the last fork. Spend the margin on an upgrade.
2. **Carry flexible stock.** Buy plentiful scrap before an uncertain fork. Sell it if a shortage appears, build a blueprint if the next shop has no useful stock, or keep it and forgo ammo. Show the build requirement beside the trade price.
3. **Run a bonded delivery.** A merchant offers a bulky sealed consignment for a refundable deposit. Deliver it at a named shop to recover the deposit and fee. Abandoning frees space and forfeits the deposit. Keep the delivery optional. This could share the destination logic with T131 passengers.

## Smallest experiment

Start with the first strategy. At map generation, fix a single advertised good and its opening supply per eligible buyer using a separate seed. Reveal an existing shortage without forcing one. Stock that good at the promised tier on arrival. The current shop draws supply on entry, so a forecast based on the current random stream alone could be invalidated by an event or reroll. Show the reachable destination, five-unit proceeds, present margin and additional travel fuel separately.

Protect the quote against rerolls, buying in split orders, selling back at the fifth-unit threshold, duplicate contract claims and replay after departure. Enforce the single Data core stock limit. A missed fork retires the marker. Never promise a buyer past the act boundary. Check that pricing items cannot produce a same-port loop.

Replay 30 matched seeds with the ordinary map and with a forecast. Count opportunities separately from accepted shipments. Track net credits after fuel, discarded ammo or loot, purchases funded by sales, reachable bosses and victories by deck size. Aim for at least one feasible shipment in half the runs, a meaningful change of route in a quarter of offered cases, and one additional equipment purchase on half of successful trading runs. If a buyer is always the best route, narrow the amount advertised or raise the cargo cost before raising combat rewards. These are proposed playtest criteria. The live economy is unchanged.
