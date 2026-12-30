---
id: T195
title: Redraw item, goods and resource icons in the procedural style
epic: E8
kind: build
status: done
depends_on: []
version: beta
---

## Review brief

The 25 icons still drawn the old way (8 resource instruments, 3 trade goods and 14 early ship mods) now use the same schematics and ship palettes as the later mods. The other items already matched and are unchanged. All 45 stay distinct.

The strip icons are the weak spot: at that size the new ship, cargo and ammo read less boldly than the old ones. Are they clear enough for you? I suggest keeping the mods and goods, and telling me any strip icon you want bolder.

![Icons before](../../design/pictures/t195-before.png)
![Icons after](../../design/pictures/t195-after.png)
![Resource strip and Outfit tab before](../../design/pictures/t195-port-before.png)
![Resource strip and Outfit tab after](../../design/pictures/t195-port-after.png)
![Goods tab](../../design/pictures/t195-goods.png)
![Ship panel](../../design/pictures/t195-panel.png)
![Wiki trade goods](../../design/pictures/t195-wiki.png)
![Wiki ship mods](../../design/pictures/t195-wiki-mods.png)

## Goal

Bring the remaining content art, the small icons, into the same style as the ships and stations.

## Requirements

- Match the procedural ships (`src/scenes/art/generatedShip.ts`, `shipPalettes.ts`) and space stations (`station.ts`): pixel scale, palettes, shading and mechanical detail.
- Cover items, consumables, trade goods and the resource instruments drawn by `pictures.ts`, in the game and the wiki.
- Keep each icon readable and distinct at the size it is shown (T176).
- Unconfirmed proposals get no art.

## Done when

- No item, consumable, trade good or resource shows an old-style icon.
- Screenshots of the ship panel, shop tabs, resource strip and wiki pages are in the review brief.
- `npm test` and `npm run typecheck` pass.

## Progress log

- 2026-12-30, `main`. New `src/scenes/art/baseIcons.ts`; the old ramp drawings are gone from `pictures.ts`. `npm test` (714) and typecheck passed. Chrome showed the Outfit and Goods tabs, ship panel and wiki pages. Not checked: the energy instrument in battle after the redraw.
