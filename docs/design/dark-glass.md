# Dark glass for the ship interface

T264 · Browser study, 30 December 2026 · [Six pairs at play size](../tracker/tasks/T264-research-a-dark-glass-ui-for-modals-card.md#review-brief)

**Try the Power panel at the port first.** The silhouette of the dock shows through the empty space around the ship. The shortfall and module settings have quiet backgrounds. This is the one surface where the picture changes appreciably at the normal brightness of the game. With the shop open, the small gain in depth competes with prices and equipment art.

![Power panel over the brighter port in the prototype](pictures/t264-modal-bright-glass.png)

The [T292 trial](../tracker/tasks/T292-try-dark-glass-on-power-at-the-space-por.md#review-brief) applies the panel and wells at the space port. It retains the existing allocation controls. Map shops, Inventory and combat keep their previous surfaces.

## How to draw it

Let the scene show through one large surface. Put small numbers and controls on darker patches. Keep labels, ship art, icons and the inside of a meter opaque. Apply alpha to each background fill individually so it never fades its children.

| Surface | Colour and opacity | What goes behind it |
| --- | --- | --- |
| Ship modal | `#041623` at 81.5% | Keep the sky and dock. Hide the other interface while open and dim the scene with `#010812` at 38%. Keep the input blocker. |
| Figures inside the modal | `#021420` at 85% | Group output, draw and balance in separate wells. Use `#144159` at 75% for the reactor heading. |
| Outfit cards | `#061927` at 84.5% | Group on `#03121f` at 28%. Darken bare headings with `#041320` at 77%. The ship preview can use 78.5% tint. |
| Combat rows | `#051824` at 82% | One backing per side. Keep the centre gap clear and the top edge faint. |

- **Light.** Use a one-pixel steel edge in `#437087`. Inside it, draw one pixel of `#c3eeff` along the top at 46% opacity, or 72% on the modal. Shade the bottom edge with `#010b13` at 80%. Fade `#9fe5ff` from 5.5% at the upper left of a card or 7% on a modal to almost zero at the bottom. On panels taller than 110 px, one angled glint at 4% can extend up to 85 px down the left. Keep the light still.
- **Space.** At 1280 × 720 allow 24 px inside the modal, 12 px in a card and 8 px between related wells. Preserve the existing controls and hit areas. Keep reflections clear of labels and coloured category stripes.
- **Type.** Use solid cream `#f1ead9`, muted `#acd0dc` and a lighter coral `#ffaaa3` for weapon labels. Retain the red weapon stripe. Aim for at least 4.5 to 1 in every text box. Darken a backing first if a label misses it. Keep text free of glow (T206).
- **Input.** Proposed states for a trial are a one-pixel cyan hover edge, a two-pixel inset cyan focus outline, a persistent blue underline on the selected tab and a darkened face on press. Retain amber for the primary action. Keep disabled labels readable in grey, omit the gleam and ignore hover. The prototype keeps existing buttons. These states still need an interaction check.

## Energy

![Stored energy, module charge and settings on the normal battle background](pictures/t264-battle-dark-glass.png)

Use one rectangular cell for each 0.5 energy of storage or module charge, and each 0.5 per second of allocation (T260, T274). Keep the number and its units beside the control. A short last cell represents the remainder. Fill the active cell continuously from left to right, using the existing charge fraction. Use the same colours on the Power tab. Keep hull, shield points and time-only cooldowns distinct.

- **Empty** is `#3a677f`. **Full** is `#8fdcff`, with a 2 px upper edge in `#d0f4ff` and a faint 18% blue glow extending 2 px above and below. Clip the glow to the lit width.
- Use an opaque `#020e17` bed with 2 px gaps. Use 1 px gaps for cells at most 6 px wide. Round both cell edges independently to whole pixels. The lit fill contrasts with the empty track by 4.04 to 1 and the track with the gaps by 3.18 to 1.
- Combat bars are 12 px tall. The compact Power readout is 7 px tall with a 1 px gleam. Keep the small HUD total as a single blue meter at this scale. Avoid a second grid over the ship drawing. Its existing translucent charge overlay still works.
- These pictures test the material. The choice of controls, interaction and coverage of all loadouts remains with T274 and T275.

## Browser check

Chrome, WebGL, Phaser 4.3.0, development commit `9e9802a`, 1280 × 720 at device pixel ratio 1. The study modified only the page in a temporary browser session. Seed 54, first ship and first port bonus. Capture Outfit, buy the Flicker screen, open Power and raise the screen to 1/s. Travel to 1-1 and advance the paused Cinder moth fight to step 17. Keep state, layout and background identical within each pair.

The normal port uses 28% sky and yard opacity. The bright case raises both to 100%. The bright battle is deliberately staged with the same yard at half brightness behind the controls. The normal fight has no yard. The modal hides shop controls because dimmed lettering otherwise shows through the glass.

| Lowest sampled text contrast | Normal, current | Normal, glass | Bright, current | Bright, glass |
| --- | ---: | ---: | ---: | ---: |
| Port, 71 labels | 4.25 | 6.99 | 4.25 | 4.93 |
| Power, 28 labels | 7.32 | 7.22 | 7.32 | 6.36 |
| Player combat rows, 12 labels | 9.00 | 9.00 | 2.32 | 8.40 |

Ratios are relative to 1. For each label, make only the glyphs transparent, preserve the backing, then compare the specified text colour against every pixel in its box using relative luminance. Exclude the icon padding before Reroll. These minima can include pixels between glyphs. They do not measure antialiasing, every seed or every control state. The original red WEAPON label was the weakest at the port. On glass the weakest was DECK CELLS, so avoid making that area more transparent.

## Cost and limits

Use alpha rectangles and one static layer of edges per panel. [Phaser 4 Graphics](https://phaser.io/oss/docs/api-documentation/class/gameobjects-graphics#fillgradientstyle) supports a corner gradient in WebGL. On Canvas, omit the gradient and retain the solid tint and thin edges. Reuse the static geometry until the layout changes and redraw only the live bars. This approach needs no background blur, framebuffer copy or animation loop of its own.

| Bright scene | Median WebGL draws per frame, current → glass | Median triangles, current → glass |
| --- | ---: | ---: |
| Port | 109 → 109 | 814 → 910 |
| Power | 159 → 48 | 966 → 247 |
| Battle | 23 → 22 | 510 → 660 |

Counted draw calls and triangle primitives across the entire scene for 48 rendered frames after five warm-up frames per variant. Median frame spacing was 16.7 ms throughout. Hiding the shop behind Power removes work, and replacing the slider changes geometry. These numbers cannot isolate the cost of transparency. Blending large layers still costs GPU time, especially at high pixel density.

For a first trial, change only the Power panel at the port. Keep the same buttons. Check pointer blocking, Escape, tab changes, reopening and restoring the shop underneath. Compare several yards at normal and double pixel density, including a two-reactor ship. Check the Canvas fallback and profile on a slower device before extending the treatment. Leave the cards and combat background alone until then.
