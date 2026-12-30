# Ship generation at double resolution (T256)

**Recommendation: don't adopt it.** At the size the game shows a ship the difference is hard to see.

Run `node tools/art/ship2x-sheet.mjs` from the repository root. It redraws both pictures and prints the checks. The experiment is `tools/art/ship2x.ts`, a copy of the player ship generator that the game doesn't import.

It samples the hull profile and wing edges at twice the resolution and draws the outline, rim shading and panel seams one fine pixel wide. Turrets, drives and other hardware are rectangles, so they look the same.

In both pictures the columns are marked with one, two and three bars: today's ship, the same enlarged by two, and the experiment. The hulls are the six offered by run seeds 1 and 2.

![Normal display size](pictures/t256-normal.png)

![Enlarged detail](pictures/t256-detail.png)

| Check | Result |
| --- | --- |
| Silhouette | Curved edges and wing slopes step more finely. The outline is half as thick |
| Deck and mounts | All 7,292 fine pixels under deck cells are solid hull. Exhaust positions are exactly doubled |
| Readability | Thinner seams and outline are weaker against the sky |
| Cost | About 0.4 ms to 0.9 ms to draw a ship once on this Mac, and four times the texture memory |

Not checked: enemy ships, damage painting, modules drawn on a finer deck, and frame rate in the game.
