---
id: T260
title: Animate module charge bars in combat
epic: E9
kind: build
status: done
depends_on: []
version: beta
---

## Review brief

Energy bars in fights are now marked off in half units of the module's cost. Marks start dark and fill smoothly in light blue with a soft glow. The same fraction shows faintly over the module on your ship, with a bright rim along its lower edge. Weapons, shields, drone launches and fabricators get marks. Time-only cooldowns, thrusters and flying drones keep their old bars. Combat rules and controls are unchanged.

![Partly charged gun and shield](../../design/pictures/t260-partial.png)

![A Plasma gun held at full until Release](../../design/pictures/t260-full.png)

To see it: start run seed 1, take the first ship, fight, press Space. The overlay is small at game size. **Question:** is it strong enough, or should the whole module glow harder? Suggested answer: play a few fights first.

## Goal

Let players see how much energy a module needs and how far it has charged at a glance, both in its combat row and on the ship.

## Requirements

- Animate the existing combat charge bars. Each segment represents 0.5 energy of the module’s current charge cost. Show a shorter final segment for any remainder. Changing power allocation changes the fill rate while the scale stays tied to cost.
- Start each segment dark. Fill it smoothly as charge builds, lighting it up in light blue with a soft glow. Keep the divisions visible. Leave time-only cooldowns and continuous upkeep free of energy markings.
- Show the same fraction as a semi-transparent bar over the matching module in the ship drawing. Clip it to the module’s occupied cells so the art, selection outline and neighbouring modules stay clear.
- Keep the screen uncluttered. Small improvements to spacing, alignment or contrast are welcome. Avoid new panels, legends and explanatory copy. Preserve combat rules and controls.

## Done when

- A module that costs 3 energy shows six segments. At 1.25 energy, two are lit and the third is half filled. The ship overlay matches. A modified cost that falls between half units displays accurately.
- In a beta browser fight, verify that the bars and overlays stay in sync through power changes, pause, playback speed changes and discharge. Check a firing weapon, a recharging shield and a Plasma gun held at full charge until Release.
- With several modules charging, the player can still identify and target each weapon, adjust power and read warnings. Embed in-game screenshots of partial and full charge in the review brief and describe how to reproduce the animation.
- Cover segment boundaries and partial fills in tests. Run `npm test` and `npm run typecheck`.

## Progress log

- 2026-12-30, `main`. Claimed. Segmented charge bars and a matching deck overlay.
- 2026-12-30, `main`. Added `src/scenes/chargeSegments.ts` with tests, the marked bars and the deck overlay in `BattleScene`. `npm test` 800 passed, typecheck clean. Muted headless Chrome: gun and shield charging, a Plasma gun held at full, a discharge at 4× speed and a power change mid-charge while paused. Not seen in the browser: drone launch and fabricator bars, several reactors, and a shield recharging after a hit.
