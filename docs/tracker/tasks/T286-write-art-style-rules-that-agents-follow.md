---
id: T286
title: Write art style rules that agents follow
epic: E8
kind: build
status: todo
depends_on: []
version: beta
---

## Review brief

I drafted [art-style.md](../../design/art-style.md). Edit it directly or answer here. Once you accept it, I'll point `AGENTS.md` at it.

The short version: ships and modules are seen straight from above; stations and scenery are tilted so walls show; colours come from the generators' alloys; metal is never one flat tone; start from a generator and compare one sample with a reference before drawing a set.

![Target: the space port](../../design/pictures/t179-glass-ring3.png)


**Why agents draw flat.** The faction script uses only the simple three-tone helpers in `pixels.ts`. The detailed shading is locked inside the ship and station generators. Rules help, but a shared surfacing helper would help more (a follow-up, if you want it).

**T273 risk.** It asks for faction ship art that follows the T272 studies. As written, it would put the flat style into the game.

**Questions.**

1. Modules have 8 by 8 art pixels per cell, which limits detail. May they use 16 by 16, finer than the hull? Suggested: yes, after one sample on a real ship.
2. What is worst about the event pictures? My guess: small props floating on black, at mixed scales, with no scene. A scene rule would follow from your answer.
3. Do item and HUD icons follow these rules? Suggested: colours and surfaces yes, camera no.

## Goal

An agent asked to draw something already knows the game's art style, without being steered.

## Requirements

- Owner request (2026-12-30): "set up some rules and guidelines so that when agent is asked to draw some graphics, it already knows which style to use". Work them out with the owner.
- Backgrounds and scenery are seen from above at an angle, so some of the vertical axis shows, as at the space port.
- Surfaces are detailed, not plain. Shadows where appropriate. Neighbouring palette colours give metal its detail.
- Palettes like the ship and port generators.
- Bad example: the T272 fleet pictures.
- Not good examples either: the event pictures (owner, same conversation).
- The ship and port art is good. The module art is ok and needs improvement.

## Done when

- The owner has accepted the rules in [art-style.md](../../design/art-style.md).
- `AGENTS.md` sends any drawing work to those rules.
- `npm test` and `npm run typecheck` pass.

## Owner note

With high effort, create some shared helpers and then showcase it with some examples, proposing some art that could be useful for the game. You can propose improvements to existing event scenes, generate some objects/buildings that can be added to enrich sceneries (e.g. a tower that can be added to a space station, or for a new city scenery), or you can also give me some objects that you think would fit the game.

## Progress log

- 2026-12-30, `main`. Started. Compared the ship, port, module, event and faction art and wrote a first draft of the rules for the owner to edit.
- 2026-12-30, `main`. Draft in `docs/design/art-style.md`, waiting on the owner. `npm test` 872 pass before these wording edits; rerun at handoff. No art drawn, no code changed, `AGENTS.md` not yet pointing at the draft.
