---
id: T232
title: Add repair services to shops
epic: E2
kind: build
status: done
depends_on: [T230]
version: beta
---

## Review brief

**Keep the price at three credits per hull?** I recommend it for the next playtest. Outfit and Goods both show the price of one point and the largest affordable repair. The tabs remain at the top. The duplicate footer shortcuts made room for repairs. Paying counts as shopping and competes with upgrades.

On 3,000 matched starts with fight rewards, shop repairs raised Act 2 arrivals from 1,070 to 1,165 and wins from 603 to 667. Mean credits on arrival fell from 49.1 to 46.8. The pilot repairs toward 75% hull after supplies and before buying gear, preserving its planned smuggler fee. No free transition repairs in this comparison.

Chrome checked both tabs using the local Act 2 reward shortcut. At a damaged ship, try one repair then the maximum and check the credit and hull totals. Human purchase preferences are untested.

![Act 2 port with 7 of 29 hull. A single repair costs 3 and 13 cost 39.](../../design/pictures/t232-start.png)
![Goods after buying one point and then the maximum affordable amount. One credit remains.](../../design/pictures/t232-partial.png)
![Same port staged with exactly 66 credits for 22 points of repair.](../../design/pictures/t232-full.png)

## Goal

Let pilots spend credits to repair hull in every shop. Test three credits per point as a starting price.

## Requirements

Use the beta rules and fixed seeds. Preserve the owner’s decisions and document any tuning assumptions.

## Done when

Verify partial and full repairs, exact prices, insufficient credits and the opportunity cost of upgrades. Run `npm test` and `npm run typecheck`.

## Progress log

- 2026-12-29, `main`. Started implementation.
- 2026-12-29, `main`. Added paid beta shop repairs and a 75% simulator target. Verified quantities, full hull, exact and insufficient credits, upgrade tradeoff and real clicks on both shop tabs. Typecheck and 638 tests passed. Compared 3,000 normal starts before automatic transition healing.
