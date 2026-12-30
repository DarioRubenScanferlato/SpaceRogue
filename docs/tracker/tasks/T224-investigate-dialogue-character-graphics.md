---
id: T224
title: Investigate graphics for dialogue and talking characters
epic: E8
kind: build
status: todo
depends_on: []
version: v1
---

## Review brief

I recommend characters seen in helmets, visors and hoods, built in code like the ships, with a radio waveform instead of a moving mouth and short synthesized voice blips. It costs nothing per character and matches the game. The limit is that they are told apart by shape, colour, kit and voice, not by face.

The other ways: faces built in code (likely to look poor), an image generator (subscription, its own style, and purely generated images have no US copyright) or a commissioned artist (about $25 to $55 a still portrait on marketplace listings, with rights to agree). [Full comparison and sources](../../design/characters.md).

Which way should it be? Accepting means I write text proposals for two characters for your approval, then build the speech panel with an empty portrait box. No character is drawn before you approve it. Suggested answer: the helmets.

![Layout sketch with an empty portrait box](../../design/pictures/t224-layout.png)

## Goal

Find out how to show characters who talk, in a way that fits the game.

## Requirements

- Compare ways to make them. Suggestions: procedural portraits built like the ships, hand-made parts combined in code, generated images, or a commissioned artist.
- Cover expressions, mouth or idle animation, how text appears, sound, screen layout and how many characters each way can support.
- For each, give effort, cost, licence and how well it matches the procedural ships and stations.
- Investigation only. Add no dependency or paid service without asking, and draw no proposed character before the owner approves it.

## Done when

- The review brief recommends one way, with a layout sketch and the next build tasks.
- `npm test` passes.

## Owner note

it should look like a monochromatic terminal

## Progress log

- 2026-12-30 (`main`): claimed. Investigation only.
- 2026-12-30 (`main`): wrote `docs/design/characters.md` and a layout wireframe. Prices and terms come from web pages read today and are rough. PixelLab subscription prices were not confirmed. No dependency or service added and no character drawn. `npm test` 748 passed.
