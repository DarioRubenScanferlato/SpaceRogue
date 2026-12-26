---
id: T76
title: Improve the ship pick screen
epic: E9
kind: build
status: done
depends_on: [T75]
version: alpha
---

## Goal

Replace the bar charts on the ship cards: hovering on a ship fills the game's own UI with that ship's numbers as placeholders, and they show normally once the ship is picked.

## Requirements

- No bar chart on the ship cards.
- Before a pick, the resource UI shows placeholders.
- Hovering a ship previews its numbers there, looking different from picked ones.

## Done when

- Hover, leave and pick each played in a browser.

## For you to check

![Pointing at a ship fills the strip with its numbers](../../design/pictures/t76-hover.png)

- A preview is in italics, dimmed and outlined, and its first box says "Preview".
- The cards still list each module's numbers, as text. Say if they should be gone too.

## Owner note

It's should be easy to understand which ship is the strongest, most tanky, most efficient, without having to read many small numbers and text. The bar charts were actually better than the item cards. Just avoid adding too many, since now we display some of the info up top. Lastly, when I select a ship, a small triangle (up or down) should appear next to each stat of other ships, indicating whether that stat is better or worse with respect to the current ship.

## Progress log

- 2026-12-25, `main` (not committed): started.
- 2026-12-25, `main` (not committed): the bar charts are gone from the ship cards, and the resource strip shows empty boxes until you point at a ship. `npm test` and typecheck passed. Hover, leave and pick played in headless Chrome on three seeds.
