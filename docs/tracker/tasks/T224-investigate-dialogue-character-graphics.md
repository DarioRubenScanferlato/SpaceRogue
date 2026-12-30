---
id: T224
title: Investigate graphics for dialogue and talking characters
epic: E8
kind: build
status: done
depends_on: []
version: v1
---

## Review brief

Redone for your notes. The portrait is now a third larger each way (96 px art at 4×) and the choices are about twice as tall in larger type. A conversation is now a one-colour terminal: header with the speaker, portrait, typed text with a block cursor, numbered choices with the chosen one inverted. No glow, and the rest of the game keeps its colours. I still recommend helmets, visors and hoods built in code, drawn in the same single colour. One colour also makes a generated or commissioned portrait easier to fit than before. [Full comparison and sources](../../design/characters.md).

Two questions. **Amber or green?** I suggest amber, which matches the game's action buttons. **Helmets built in code?** I suggest yes. Accepting means I write text proposals for two characters for your approval, then build the terminal screen with an empty portrait box.

![The terminal in amber](../../design/pictures/t224-terminal-amber.png)
![The same in green](../../design/pictures/t224-terminal-green.png)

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

make portrait and choices larger

## Progress log

- 2026-12-30 (`main`): claimed. Investigation only.
- 2026-12-30 (`main`): wrote `docs/design/characters.md` and a layout wireframe. Prices and terms come from web pages read today and are rough. PixelLab subscription prices were not confirmed. No dependency or service added and no character drawn. `npm test` 748 passed.
- 2026-12-30, `main`. Reopened by the owner note: monochrome terminal look.
- 2026-12-30, `main`. Reworked `docs/design/characters.md` and the sketches as a monochrome terminal. Sketches are mock-ups rendered from a throwaway page, not game screens. No character drawn. `npm test` passed. The prices and terms were not re-read.
- 2026-12-30, `main`. Reopened by the owner note: larger portrait and choices.
- 2026-12-30, `main`. Re-rendered both mock-ups with a 384 px portrait and larger choices; looked at the amber one. Not a game screen. A fourth choice was not rendered.
