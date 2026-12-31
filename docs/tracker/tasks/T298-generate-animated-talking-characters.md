---
id: T298
title: Generate animated pixel art talking characters
epic: E8
kind: build
status: in_review
depends_on: []
version: v1
---

## Review brief

Changed on your note: humans are now women, men or nonbinary (45 / 45 / 10 in 100) and wear glasses, goggles, eyepatches and jewels. Scars (4 in 100) and face tattoos (3 in 100) are rare. The Long Table have no genders, but get accessories where their anatomy allows.

![Every accessory, scar and tattoo](../../design/pictures/t298-accessories.png)

Code draws animated talking characters from a seed: humans and The Long Table, in amber or green. Each has calm, pleased, wary and alarmed faces that blink, bob and talk. Nothing shows them in the game yet. The dialog screen, named characters and events are later work.

![Two humans and two of The Long Table idling and talking](../../design/pictures/t298-talking.png)

![Humans, seeds 1 to 16 as they come](../../design/pictures/t298-humans.png)

![The Long Table, seeds 1 to 16 as they come](../../design/pictures/t298-aliens.png)

![Six chosen seeds across the four expressions](../../design/pictures/t298-expressions.png)

**Watch them move.** Run `npm run dev` and open <http://localhost:5173/tools/characters/>. Use the arrow keys or the seed field for more characters, and Space to talk.

**Trade-offs.** The faces read and the expressions are clear, but some humans still look related. A long-haired man without a beard, and many nonbinary faces, can be read either way. Piercings are only a few pixels. Age is faint, dark skin with black hair is the dimmest portrait, and white hair can look flat. The Long Table hold up better. [More on the limits](../../design/characters.md#what-is-built-t298).

**Not checked.** The portraits have only been seen on this page, not inside a dialog screen. Green was checked less than amber. Not every seed has been looked at.

**Open questions.**

1. Are the human faces good enough to use? Suggested: yes, for event characters. Choose the seed by eye for anyone who returns, and keep helmets and hats common.
2. Should a named character be a seed you pick, or a description (hair, headwear, age) the code follows? Suggested: a seed you pick, until one character can't be found that way.
3. Amber or green? Suggested: amber for everyone, keeping green for a later use such as a distress channel.

Accepting means this generator and The Long Table's look are what dialogs will use. It approves no named character.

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

## Owner note

add different genders, and other accessories (glasses, eye patches, goggles, jewels). with lesser frequency scars and face tatoos

## Progress log

- 2026-12-31: started on `development`. An agent at high reasoning effort builds it, as the requirements ask.
- 2026-12-31: built the generator (`src/scenes/art/portrait.ts`, `humanPortrait.ts`, `alienPortrait.ts`, `character.ts`, with tests), the browsing page and picture script (`tools/characters/`), four pictures and the review brief. The Long Table is the alien race. Checked the page in muted headless Chrome: idle and talking animate, both races, the four expressions and both colours switch. 1,500 seeds of each race stay inside the canvas. Not checked: inside a dialog screen (none exists), and by ear (there is no sound).
- 2026-12-31: owner note (genders, accessories, rarer scars and face tattoos), on `development`. An agent at high reasoning effort does the rework.
- 2026-12-31: rework done: three genders, glasses, goggles, eyepatch, jewels, rarer scars and tattoos, more varied faces; a fifth picture (`t298-accessories.png`). Seeds now give different characters than before. `npm test` 1035 passed, `npm run typecheck` clean; the agent checked the page in muted headless Chrome, and I looked at the human and accessory pictures. Not checked: inside a dialog screen (none exists).
