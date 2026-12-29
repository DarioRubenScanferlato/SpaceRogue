# Let a merchant pick a destination

T149 research for beta. The first prototype should expose one real buyer before the player commits cargo. Keep current prices for the test. A ship that knows a buyer wants ore can choose between a profitable detour, a safer repair route and keeping space for ammunition.

## What other games teach

[Hello Games’ Orbital update](https://www.nomanssky.com/orbital-update/) lets an economy scanner locate temporary demand for particular goods. A forward-only run already creates a deadline. Use the fork where the buyer falls out of reach, so pausing to read a choice costs nothing.

[EVE University’s trading guide](https://wiki.eveuniversity.org/Market) explains why both the spread and the amount that can be sold matter. Show how many units a buyer will take at the attractive price. A single high price can be misleading once the player moves the market.

## What fits in five cargo spaces?

These are incremental credits from the current market rules. Buy at plentiful supply, sell the entire lot at one untouched destination. No ship mod modifiers. The last column assumes one equally likely draw for each destination tier and ignores the risk of missing the shop.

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

Protect the quote against rerolls, buying in split orders, selling back at the fifth-unit threshold, duplicate contract claims and replay after departure. Enforce the single Data core stock limit. A missed fork retires the marker. Never promise a buyer past the act boundary. Check that pricing ship mods cannot produce a same-port loop.

Replay 30 matched seeds with the ordinary map and with a forecast. Count opportunities separately from accepted shipments. Track net credits after fuel, discarded ammo or loot, purchases funded by sales, reachable bosses and victories by deck size. Aim for at least one feasible shipment in half the runs, a meaningful change of route in a quarter of offered cases, and one additional equipment purchase on half of successful trading runs. If a buyer is always the best route, narrow the amount advertised or raise the cargo cost before raising combat rewards. These are proposed playtest criteria. The live economy is unchanged.

## T222 · What the player can actually tell

In beta seed 11, pick Hollow Lantern-3A, take credits and open Goods. The buttons quote the transaction correctly. Five ore cost 10 credits and use five of the fifteen free spaces. Yet the row puts the immediate resale value beside the purchase price, with no indication of how to profit later.

![Starting shop with surplus ore](pictures/t222-market.png)

After buying five, the label becomes Normal. A sixth unit now costs 4. Selling one back here still pays 1, and selling all five recovers only 5. The hold shows five ore but loses the purchase cost. A player must remember the 10-credit outlay and guess when another shop will offer more.

![Same shop after buying five ore](pictures/t222-ore.png)

The first reachable shop on this map is three jumps away. The route shows travel costs and hazards. Nothing tells the player whether the buyer needs ore. Since T208, an opening shipment must survive at least two intervening stops. This increases the value of knowing which branch to take.

![Seed 11 after departure](pictures/t222-route.png)

The following examples use hypothetical buyers and unmodified prices. Only the starting transaction and map above were played.

### A · Keep a receipt

Show a compact line under each held good with total paid, proceeds from selling here and the difference. At departure the five ore show “Paid 10 · Sell here 5 · Loss 5”. Take an event, a battle and a normal shop. Its offer reads “Paid 10 · Sell here 15 · Gain 5”. Sell now to buy ammunition, or carry the lot past another fork hoping to earn 30 at a shortage. This teaches the spread cheaply, but still gives no reason to pick a particular route.

Track total cost and units together. Assign partial sales their proportional cost and preserve rounding remainders for the last unit. Show loot separately at zero purchase cost. Otherwise mixing free ore into a purchase, discarding it or selling one at a time could make a losing trade look profitable. A receipt must never change the payout.

### B · Advertise one buyer

Reveal a reachable opening shortage and the last fork leading to it. Buy five ore for 10. After an event the player can choose a battle leading to the buyer or a rest stop that misses the sale. Three jumps cost 5 fuel via the buyer against 4 via the rest stop. The buyer pays 30, so the 20-credit gross profit is worth 19 after pricing the extra fuel at 1. Damage, reactor burn and the missed repair remain risks. With ten free spaces after purchase, the player can still accept some loot.

Rough view of the expanded Goods row before purchase, using example route costs.

```text
ORE    Surplus                              15 cargo free
5 units   −10 credits   −5 space            [ Buy 5 ]
  └─ Foundry   3 jumps   Shortage           [ Show route ]
     Sell 5 for 30       Trade profit +20
     Route fuel 5        Alternative 4      Extra fuel 1
     Next unit costs 4   Buyer pays 3 for the sixth
```

On the map put “Ore · 5 for 30” on the buyer and “Last turn for Foundry” on the fork. Drop the marker as soon as the route becomes unreachable. Use the existing per-unit quotes, including stock limits and the seller’s actual modifiers. Reserve only the opening tier on a separate seeded draw. Do not promise five more units at the same price after a split sale. Rerolls must keep that shop’s trade balance. No eligible shortage means no advertised deal.

### C · Accept a delivery

Offer “Carry medical parts · 8 space · Deposit 12 · Return 26 at Foundry”. Lock 12 credits at the port. On jump one, eight spaces leave only seven free. On jump two, choose between keeping the freight and dropping it to take a valuable module. On jump three, delivering returns the deposit plus 14 credits. A trader with little cash might prefer a five-ore purchase and space for ammunition. A risk-averse player might prefer knowing the fee.

Display the deposit, net fee, deadline and cargo size separately. Require a reachable destination and a single contract ID. Forfeit the deposit on abandonment, disable ordinary resale and settle once even after a reload. Otherwise players could dump the load and still collect or turn the deposit into repeatable income.

### Recommendation and test

Prototype B with the receipt line from A. Leave contracts for a later test. The buyer makes the map choice legible before the player spends credits. The receipt explains the result without a new currency or reward system.

Give five first-time traders matched routes in alternating order with and without the preview. Before buying, ask them to point to the buyer, predict the five-unit profit and name what they give up. Count success if four can answer all three without coaching within 15 seconds. After the fork, ask why they took or declined the trade. Both answers count if the player understood the alternative. If everyone goes to the buyer despite critical hull damage, try a smaller advertised lot. If nobody can afford a shipment, check cargo and fuel before raising prices. Then run the 30-seed comparison above.

## Approved economy mods (T212)

Survey warrant was split into two ship mods. Clean-hands rebate pays on each map shop departure without a purchase or sale. The starting and reward ports are excluded. Rearranging the ship and rerolling offers do not count as purchases. Manifest reader reveals stock along connected routes, including prices and any consumable. Click STOCK to pin the list. A shop rolls from its own map seed so intervening choices cannot invalidate a preview.

Fuel rebate chit counts the arrival jump and resets at a map shop. Salvage bond pays less after any hull damage, including Overheat, even if repaired. Nanite paste checks available credits before collecting the win. Recycler carries partial damage across encounters, including events, and discards scrap that cannot fit. Salvage clamps add their bonus before cargo limits. Spare breech counts volleys across battles and can fund the fourth shot with an empty magazine.
