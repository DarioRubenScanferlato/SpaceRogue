---
id: T298
title: Generate animated pixel art talking characters
epic: E8
kind: build
status: todo
depends_on: []
version: v1
---

## Goal

Dialogs can show animated pixel art characters that the game generates, starting with humans and one alien race.

## Requirements

- Owner request (2026-12-31): “for high effort agent: create pixel art animation procedural generator for talking characters, which we will use in dialogs. Start with humans and one alien race”.
- Give this task to an agent running at high reasoning effort.
- Code draws every character. The same seed gives the same character. Add no dependency or paid service without asking.
- Each character has idle and talking animation, and changes expression. Suggested: blink and slow bob at idle, mouth frames while text types, and calm, pleased, wary and alarmed faces.
- Follow your T224 direction: a dialog looks like a monochrome terminal, with a large portrait (96 px art shown at 4×). Draw in one colour in dithered steps. Amber is suggested and green was the other option, so keep the colour easy to change.
- Humans show faces. The [T224 study](../../design/characters.md) warned that code art is weakest there and suggested helmets and hoods, so show plainly how well the faces work.
- Suggested for the alien race: The Long Table or Omnigrasp Holdings from [factions](../../content/factions.md), if you have approved it by then. Otherwise an original race.
- Follow the [art style draft](../../design/art-style.md).
- The dialog screen, named story characters and event changes are later work.

## Done when

- The generator makes clearly different humans and aliens from seeds, each with idle, talking and expression frames.
- Tests show that the same seed gives the same frames.
- The review brief shows at least 12 of each and an animation, and says how to browse more seeds and watch them move.
- Checked in the browser. `npm test` and `npm run typecheck` pass.
