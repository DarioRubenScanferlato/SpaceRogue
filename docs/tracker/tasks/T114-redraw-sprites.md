---
id: T114
title: Redraw ships, items, trade goods and events after the first art review
epic: E8
kind: build
status: done
depends_on: [T72]
version: alpha
---

## Goal

Apply the [owner's feedback on T72](T72-sprites-for-content.md) to the first set of game art. Keep the original sheets for comparison.

## Requirements

- Give player hulls rounded or triangular outlines that bridge concave corners. Keep the playable cells clear and leave the placement grid unchanged.
- Lower saturation across the palette and give the greys a subtle tint. Keep modules readable against the hull.
- Redraw the brown, red and purple enemies with distinct ship silhouettes and smaller guns.
- Replace the style of the items, trade goods and events in T72's last sheet. Show the new approach at the size players see in the game.

## Done when

- Attach before and after examples covering each point in the [art review](../../design/art.md#owners-notes-on-the-first-art).
- In a browser, check ship selection, module placement along hull edges, the three enemies in battle, the shop and an event.
- Send the revised art to the owner for review.

## For you to check

Can you tell where the grid ends on the Pathfinder? The sloped armour fills the corners. Only the dark sockets accept modules.

![Original ships](../../design/pictures/t72-ships.png)

![Revised hulls, wings and weapons](../../design/pictures/t114-ships.png)

![Original module colours](../../design/pictures/t72-modules.png)

![Revised module colours](../../design/pictures/t114-modules.png)

![Original items, goods and events](../../design/pictures/t72-pictures.png)

![Revised items, goods and events](../../design/pictures/t114-pictures.png)

### In the game

![Starting ships](../../design/pictures/t114-pick.png)

![Cargo pod moved to the outermost top socket](../../design/pictures/t114-edge.png)

![Trade goods at the port](../../design/pictures/t114-trade.png)

![Items at a map shop](../../design/pictures/t114-shop.png)

![Corsair cutter at battle scale](../../design/pictures/t114-corsair-cutter.png)

![Silent freighter encounter](../../design/pictures/t114-silent-freighter.png)

## Progress log

- 2026-12-25, `main`. Started graphics work.
- 2026-12-25, `main`. Redrew player hulls, seven enemy ships, items, goods and event scenes. Updated the palette and saved comparisons. Chrome seeds 1, 2, 102 and 142 covered selection, moving a cargo pod to the edge, port, trade, map shop, Silent freighter, Ore crawler, Cinder moth, Corsair cutter, Lancer interceptor and both elites. The other events and Bastion were checked on the sheet only. All 376 tests and typechecking passed. Awaiting owner review.
