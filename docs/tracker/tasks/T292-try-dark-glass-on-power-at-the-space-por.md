---
id: T292
title: Try dark glass on Power at the space port
epic: E9
kind: build
status: in_review
depends_on: [T264]
version: beta
---

## Review brief

**Is the dock visible enough behind Power?** I recommend keeping the subtle tint. At normal brightness it leaves the ship and numbers prominent. The shop disappears while Power is open and returns on Inventory or close. Accepting keeps this treatment only at the space port, including the bonus screen. Allocation controls stay as they are.

Click the ship in the top bar, open Power, lower a setting, switch to Inventory and back, then press Escape. Reopen Power to check the setting. Both ships passed that sequence in Chrome. Clicking over the hidden shop and departure controls did nothing. I also used Close and left the port normally.

**Seed 23, two reactors, normal dock.** Lowest measured contrast across 28 text boxes was 7.12 to 1.

![Two reactors before](../../design/pictures/t292-dark-before.png)

![Two reactors with glass](../../design/pictures/t292-dark-after.png)

**Seed 54, bright dock.** I raised sky and yard opacity to 100% in Chrome for both pictures. The lowest contrast was 6.36 to 1 across 28 text boxes. These checks cover 1280 × 720 at standard pixel density. High-density displays and the bonus screen were not tested.

![Bright dock before](../../design/pictures/t292-bright-before.png)

![Bright dock with glass](../../design/pictures/t292-bright-after.png)

![Shop restored after Escape on seed 23](../../design/pictures/t292-restored.png)

## Goal

Let the dock show through the Power panel while the ship, numbers and controls stay easy to read. The owner accepted this one-screen direction in T264.

## Requirements

- Apply the [T264 treatment](../../design/dark-glass.md) to Power at the space port. Use the navy tint at 81.5%, thin lit edge, darker wells and dimmed scenery. Keep type solid, with no text glow or background blur.
- Hide the underlying shop controls while Power is open and keep them out of reach. Restore them on exit. Preserve the existing power controls, keyboard behaviour and game rules. T274 and T275 cover the energy controls separately.
- Keep Inventory, combat, shop cards and other locations visually unchanged.

## Done when

- In the browser, compare before and after on bright and dark docks, including a two-reactor ship. Check contrast and include screenshots at play size.
- Adjust power, switch tabs, close with Escape and reopen. Check that the setting survives, the shop is restored and clicks never pass through the panel.
- Run `npm test` and `npm run typecheck`.

## Progress log
- 2026-12-30, `development`. Apply the accepted T264 glass treatment only to port Power and test interaction, contrast and restoration on two dock backgrounds.
- 2026-12-30, `development`. Implemented the T264 glass panel and wells at the space port. Tested seeds 23 and 54 in Chrome, including two reactors, bright scenery, input blocking, switching tabs, Escape, reopening, saved allocation, Close and departure. Typecheck and all 909 tests passed. No high-density or bonus-screen playthrough. Next, compare dock visibility in the screenshots.
