---
id: T219
title: Propose modules that build on the grid
epic: E7
kind: build
status: done
depends_on: []
version: beta
---

## Review brief

[Rate the ten new modules in Batch 07](http://localhost:5180/#/wiki/batch-07). Each has one layout rule. Touching means sharing an edge. Count each neighbour once. Batch 05 and its reviews are unchanged.

- **Common**. Loose freight adds 3 cargo for every empty deck cell, as suggested. Hot riveter adds Overheat beside a reactor.
- **Uncommon**. Kickback jets double evasion beside a gun. Cold storage screen recharges free beside a cargo bay.
- **Rare**. Broadside fires a free shell for every other gun sharing a row. Welding plant generates more power for each touching gun.
- **Legendary**. Powder room starts battle with two extra rounds per touching weapon. Backdraft ignites targets when beside a thruster.
- **Unique**. Cross guard repairs hull as it recharges between two guns. Last gun doubles damage if all your other weapons are packed or sold.

**Which would make you rearrange your ship?** I recommend Loose freight and Last gun for a first test. One rewards leaving cells empty. The other gives you a reason to clear the deck for one cannon. Approving an entry makes it eligible for implementation.

Every shape fit all 150 empty starter decks checked, including reserved cells. I did not simulate the effects or test full layouts. Text only, with no art or gameplay changes.

## Goal

Give the owner new module proposals to review whose value depends on where they sit on the grid.

## Requirements

- Text only. Draw no art and change no game code until the owner confirms an entry.
- Read `docs/design/principles.md` first. Each entry trades off at least two resources.
- Follow the proposal format in `docs/content/README.md`: a rarity, a new shared `Batch` number, and an owner comment line.
- Spread the entries across Common, Uncommon, Rare, Legendary and Unique, with stronger or stranger effects as rarity rises.
- Keep existing entries and reviews unchanged.
- Each module uses adjacency or another grid rule. Suggestions: bonuses between neighbours, empty cells, edges and corners, rows or columns, shape, rotation or reactor wiring.
- Don't repeat the upgrade modules already proposed or approved.
- Propose at least two per rarity, across several module types, with shapes that fit starting decks.

## Done when

- The entries can be rated in the content wiki, as one batch.
- The review brief lists them by rarity with what each asks of the layout, and links to the batch.
- `npm test` passes.

## Owner note

These bonuses are mostly overcomplicated and uninteresting

## Progress log

- 2026-12-27, `main`. Started implementation.
- 2026-12-27, `main`. Added ten text-only proposals across five module types and all rarities. Checked generated starting decks across 50 seeds and verified all ten rating cards in Batch 05. Typecheck and tests passed. No ratings submitted. Effects remain unimplemented.
- 2026-12-28, `main`. Started implementation.
- 2026-12-28, `main`. Replaced the review brief with ten simpler text proposals in Batch 07. Preserved previous votes and proposals. Confirmed all shapes fit 150 generated empty decks and checked ten approval cards and 50 rating controls in Chrome. Typecheck and tests passed. No effects simulated, ratings submitted or art created.
