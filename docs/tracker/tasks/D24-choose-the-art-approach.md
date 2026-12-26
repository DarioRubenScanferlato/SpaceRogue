---
id: D24
title: Choose where the art comes from
epic: E8
kind: decision
status: done
depends_on: [T71]
version: alpha
---

## Question

After the spike: which way do we get the art, and which style?

## Suggested answer

A suggestion, not settled. Change it as you like.

Use code-drawn art for modules, ships, icons and effects. Try Retro Diffusion for one background and one event picture before choosing how backgrounds are made.

## Your first answer

Update the tracker to be able to attach pictures so you can give me evidence of tests, or sample art. Then show me 10 simple objects (ships, modules) from the game docs, generated with the suggested method. A cell should be 32 pixels. Note that we should also generate how to generate backgrounds, other icons, etc. If different generation methods are required for different elements, let me know (e.g. an image generation service for pixel art backgrounds). If you recommend any MCPs let me know.

## The 10 objects, again for your review

![The 10 objects and 5 icons, at twice their size](../../design/pictures/d24-objects.png)

1. Bulwark with four modules installed
2. Scrap skiff (enemy)
3. Static wisp (enemy)
4. Fission core
5. Heavy screen
6. Pulse laser
7. Slug cannon
8. Vector jets
9. Cargo pod
10. Repair gantry

A cell is 32x32 pixels. This is the size in the game, on a 1280x720 screen, over a background also drawn by code:

![The sprites at the size the game would show them](../../design/pictures/d24-in-game-size.png)

At 32 pixels, typing sprites letter by letter stops being practical, so these are drawn by shape commands in `tools/art/sample.mjs`: same idea, one palette, no outside assets. The shapes and sizes come from the game's modules and enemies.

**What it would change on screen:** port cells go from 40 to 32 px. In a battle they go from 30 to 32, and a ship of 4 rows or more no longer fits where it is now, so the battle screen needs rearranging.

**Backgrounds, icons and the rest:** [art.md](../../design/art.md) says which method I'd use for each, and what two image services cost.

Please say: does this look good enough, and do you want to try an image service for backgrounds and event pictures? For that you would make the account and give me the key.

## Decision

ok, iterate on this style with a bit less saturation. Change the dark grey of the modules to the lighter gray of the edge of the ship, so that the ship has a more consistent color
Actually the background is pretty good, make the planet vary in color size and position
