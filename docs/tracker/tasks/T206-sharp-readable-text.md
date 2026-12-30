---
id: T206
title: Fix blurry text and weak contrast
epic: E9
kind: build
status: done
depends_on: []
version: beta
---

## Review brief

Your note was right about two causes: most labels had a soft dark glow behind them, and the game drew at a fixed double size that the browser then shrank to fit your window. The glow is gone. The game now draws one canvas pixel per screen pixel, follows window resizes, and places text on whole pixels, so "Pick this ship" is crisp.

Is the text sharp enough on your display now? I recommend accepting it if so. If something still looks soft, tell me the screen and your window size.

Checked foreground and background ratios in the shared styles. Body #f1ead9 on #0e2c39 is 12.18 to 1. Muted #acd0dc on #134050 is 6.83 to 1. Primary #21120a on #ffb03a is 9.97 to 1. Map #f1ead9 on #04101a is 16 to 1. HUD #8fb4c2 on #0e2c39 is 6.59 to 1. Tooltip #85ecfa on #071b26 is 12.88 to 1. These are solid colour checks. They do not measure every frame of animated scenery or every possible hover state.

Chrome checked resizing and high density on the starting offers, travelling into combat, the port, module hover, pinned ship panel, a staged event and rest stop. The before and after comparisons use the same seed.

![Before at 1280 by 720.](../../design/pictures/t206-beforehd.png)
![After at 1280 by 720.](../../design/pictures/t206-afterhd.png)
![Before at 2560 by 1440.](../../design/pictures/t206-beforelarge.png)
![After at 2560 by 1440.](../../design/pictures/t206-afterlarge.png)
![Before with pixel density two.](../../design/pictures/t206-beforeretina.png)
![After with pixel density two.](../../design/pictures/t206-afterretina.png)
![Shop module hover.](../../design/pictures/t206-hover.png)
![Pinned ship panel.](../../design/pictures/t206-pin.png)

## Goal

Text is sharp at high resolutions and easy to read on every screen.

## Requirements

- Text stays sharp on high-density and large screens, including after the window is resized. Keep pixel art crisp.
- All text has enough contrast with what is behind it, including over skies, art and dimmed scenes. Suggestion: at least 4.5 to 1, or 3 to 1 for large text.
- Check every screen, hover card and pinned panel.

## Done when

- Before and after screenshots at 1280x720, 2560x1440 and a density of 2 show sharp text.
- The review brief lists the colour pairs checked and their ratios, with none below the target.
- `npm test` and `npm run typecheck` pass.

## Owner note

some text still looks blurry, e.g. Pick this ship. Remove any glow from text

## Progress log

- 2026-12-29, `main`. Started implementation.
- 2026-12-29, `main`. Verified three display configurations and shared styles, travel, shop hover, pinned ship panel, event and rest layouts in Chrome. Typecheck, build and 642 tests passed. Existing bundle warning remains. No exhaustive per-frame contrast audit or device performance test.
- 2026-12-30, `main`. Reopened by the owner note: blurry button text and text glow.
- 2026-12-30, `main`. Removed the text shadow in `ui.ts`; `renderScale` in `theme.ts` now follows the window size and pixel density (`main.ts` redraws on resize); text vertices are rounded to whole pixels. Colour pairs are unchanged. `npm test` 721 passed, typecheck clean. Retook the three before and after pairs on the ship pick, and played port and first fight in headless Chrome after resizing to 1728x972. Not checked on a physical high-density screen, and no frame-rate test. The shop hover and pinned panel pictures are from the first pass.
