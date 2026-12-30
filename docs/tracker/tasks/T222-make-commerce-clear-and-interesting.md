---
id: T222
title: Find ways to make commerce easy to understand and interesting
epic: E2
kind: build
status: done
depends_on: []
version: beta
---

## Review brief

The shop quotes the current transaction but gives no destination or remembered purchase cost. [Read the three worked routes and screen sketch](../../design/commerce.md). The screenshots show the current beta. No prices or game rules changed.

- A receipt shows paid cost and gain or loss. It teaches pricing but leaves the route blind.
- A named buyer offers 30 for five ore costing 10. The player can weigh the 20-credit margin against an extra jump cost and a missed repair.
- A contract locks eight spaces and a 12-credit deposit for a guaranteed 14-credit fee. It needs rules for abandonment and payment.

Which experiment should come first? I recommend the buyer with a receipt line. Approval would select a prototype. Ask five new traders to find the buyer, predict profit and name the sacrifice. Aim for four correct answers within 15 seconds without coaching. Check whether a damaged ship sometimes chooses repairs instead.

![Seed 11 · buying five surplus ore costs 10](../../design/pictures/t222-market.png)
![Same shop · the next ore costs 4 and selling all five pays 5](../../design/pictures/t222-ore.png)
![After departure · the map shows a shop without its demand](../../design/pictures/t222-route.png)

## Goal

Trading is something the player grasps at once and enjoys making choices about.

## Requirements

- Start from how buying and selling work today and from the T149 research in `docs/design/commerce.md`.
- Name what is hard to understand or dull now, with screenshots.
- Propose at least three different approaches. Suggestions: a clear profit or loss on each good, known demand at coming shops, delivery contracts, scarce cargo events, price swings the player can read, or goods with side effects.
- For each, give a worked example of a few jumps, what the screen shows, what it competes with and how it could be abused.
- Investigation only. Change no rules or content.

## Done when

- The review brief compares the approaches, recommends one and says how to tell in a playtest whether it works.
- The recommended approach has a rough screen sketch or mock-up.
- `npm test` passes.

## Owner note

cancel task for now

## Progress log

- 2026-12-27, `main`. Started implementation.
- 2026-12-27, `main`. Compared the live Goods screen and map with T149. Added three worked routes, exploit checks, a screen sketch and a five-player test. Verified the five-ore transaction and map in Chrome. Typecheck and tests passed. No prototype or player study conducted.
- 2026-12-30 (`main`): closed on the owner note "cancel task for now". The investigation is written up in `docs/design/commerce.md`. No prototype task was opened.
