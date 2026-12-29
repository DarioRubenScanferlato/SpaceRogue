---
id: T175
title: Explain bold mechanic keywords on hover
epic: E9
kind: build
status: done
depends_on: []
version: beta
---

## Review brief

Only descriptions opt into keyword help. Item and module names, type labels, stats and buttons stay plain. Flicker screen gives ordinary Shield points. Hover the word Shield in its description, click to pin, then click outside to dismiss.

Does that separation read clearly? I recommend keeping the same plain styling for all equipment titles. Accepting this change covers keyword placement and explanations. The approved T134 Screen mechanic still has no live equipment. The final image uses a temporary wrapped example in Chrome to test its definition.

Seed 1, first ship. The other three screenshots use normal game content.

![Flicker screen title stays plain](../../design/pictures/t175-plain.png)
![Shield in the description pins its rule](../../design/pictures/t175-rule.png)
![Overheat in the boss description](../../design/pictures/t175-heat.png)
![Staged Screen description for the approved T134 rule](../../design/pictures/t175-example.png)

## Goal

Understand mechanics where the terms appear.

## Requirements

Bold mechanic terms including Overheat, Shield and Screen. Explain the current rule on hover. Use distinct explanations where terms differ. Any hover details must pin on click and stay visible until a click outside.

## Done when

Check the three examples, text wrapping and dismissal in game. Include screenshots.

## Owner note

keywords should not be highlighted in item and module names, only in the description. Also, flicker screen doesn't actually use the screen mechanic

## Progress log

- 2026-12-27, `main`. Started implementation.
- 2026-12-27, `main`. Added inline rules with word-level hit areas. Chrome checked the three named terms, wrapped text, pin, movement, inside and outside clicks. Matching tests, typecheck, build and suite passed. Other terms were not individually playtested.
- 2026-12-27, `main`. Started implementation.
- 2026-12-27, `main`. Owner revision. Restricted keyword detection to descriptions. Saw the name regression test fail first. Chrome confirmed plain Flicker screen, Shield, Overheat and a staged wrapped Screen rule, pinning and dismissal. Typecheck, tests and build passed. No combat changes.
