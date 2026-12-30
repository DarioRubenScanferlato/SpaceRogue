---
id: T264
title: Research a dark glass UI for modals, cards and bars
epic: E9
kind: build
status: in_review
depends_on: []
version: beta
---

## Review brief

**Try dark glass on the Power panel at the port first.** The dock shows through the open space around the ship. Output, draw and shortfall stay on dark backings. The shop cards gain less on a normal background, and bright machinery can compete with their prices.

**Is the amount of scenery behind Power right for a one-screen trial?** I recommend the 81.5% navy tint below with a thin lit edge, no blur and no glow on text. Accepting this study endorses that direction. The game is unchanged. The controls and wider rollout remain separate work.

The prototype uses the same dark and light blue rectangles for stored energy, charge and allocation (T274). Each cell holds half a unit, or half a unit per second on a setting. Compare the full laser setting and the two lit cells out of three on the Flicker screen.

In Chrome the lowest sampled text contrast on the bright backgrounds was 6.36 to 1 in Power, 4.93 on the port screen and 8.40 in the player’s combat rows. The new port label colour helped. The modal hides the shop controls to keep letters from showing through. The test did not isolate GPU cost or check high-density displays, slower devices or input with the new surfaces. [Measurements and styling rules](../../design/dark-glass.md)

### Power panel

Seed 54, with the same ship drawing 3.5/s from a 3/s reactor. Click any picture for its full 1280 × 720 view.

**Normal dock · current**

![Power on the normal dock, current](../../design/pictures/t264-modal-dark-flat.png)

**Normal dock · glass prototype**

![Power on the normal dock, glass prototype](../../design/pictures/t264-modal-dark-glass.png)

**Bright dock · current** — staged at full scenery brightness in both views.

![Power on the bright dock, current](../../design/pictures/t264-modal-bright-flat.png)

**Bright dock · glass prototype**

![Power on the bright dock, glass prototype](../../design/pictures/t264-modal-bright-glass.png)

### Outfit cards

Look at the red weapon labels, prices and the fittings behind the cards.

**Normal dock · current**

![Outfit on the normal dock, current](../../design/pictures/t264-card-dark-flat.png)

**Normal dock · glass prototype**

![Outfit on the normal dock, glass prototype](../../design/pictures/t264-card-dark-glass.png)

**Bright dock · current** — staged at full scenery brightness.

![Outfit on the bright dock, current](../../design/pictures/t264-card-bright-flat.png)

**Bright dock · glass prototype**

![Outfit on the bright dock, glass prototype](../../design/pictures/t264-card-bright-glass.png)

### Combat bars

Same Cinder moth fight paused at step 17. Check the gaps between lit cells and the partial cell beside the laser’s charge.

**Normal battle · current**

![Battle on the normal background, current](../../design/pictures/t264-battle-dark-flat.png)

**Normal battle · glass prototype**

![Battle on the normal background, glass prototype](../../design/pictures/t264-battle-dark-glass.png)

**Bright battle · current** — the port yard is staged behind the controls in both pictures to test readability.

![Battle over a staged dock, current](../../design/pictures/t264-battle-bright-flat.png)

**Bright battle · glass prototype**

![Battle over a staged dock, glass prototype](../../design/pictures/t264-battle-bright-glass.png)

## Goal

Propose a consistent design system for semi-transparent dark glass that lets the game scene show through while text, controls and bar fills stay easy to read.

## Requirements

- Study a representative modal, card and bar in the current game. Compare the flat surfaces with a dark glass treatment on both bright and dark backgrounds.
- Define reusable rules for tint, opacity, edges, highlights, spacing, text contrast and interactive states. Show how to distinguish a bar’s track, fill and segment marks.
- Assess feasibility and rendering cost in Phaser 4. Keep experiments isolated and leave the shipped UI unchanged.

## Done when

- The review brief shows matched in-game screenshots and clearly labelled prototype views for all three components at play size. Check readability in the browser over busy scenery.
- Recommend a treatment with concrete styling values, trade-offs, outstanding uncertainties and a suggested first implementation step. The owner can judge the proposal without a game-wide rollout.
- Run `npm test` and `npm run typecheck`.

## Progress log
- 2026-12-30, `main`. Compare the live Phaser surfaces with a browser-only glass treatment. Check luminance, text, controls and draw cost without changing shipped scenes.
- 2026-12-30, `development`. Resumed the interrupted study. Refresh all three comparisons on the current game and use the latest T274 colours. The previous interval ends at the last browser measurement before the interruption.
- 2026-12-30, `development`. Replayed seed 54 in muted Chrome on 9e9802a. Compared the same Outfit cards, Power panel and paused fight at two brightness levels. Recorded contrast, WebGL draws and triangle counts in the study. All 12 distinct 1280 × 720 pictures opened from My queue. No game files changed. Typecheck passed and all 906 tests passed. No high-density, slow GPU, Canvas or prototype input checks. Next step is owner review of a Power-only trial.
