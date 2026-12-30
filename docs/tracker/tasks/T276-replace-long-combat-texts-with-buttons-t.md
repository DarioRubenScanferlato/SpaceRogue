---
id: T276
title: Replace long combat texts with buttons that explain on hover
epic: E9
kind: build
status: in_review
depends_on: []
version: beta
---

## Review brief

The long lines on the combat screen are now short chips marked **?**. Hover one to read it, click to pin it, click elsewhere to close. No combat rule changed.

| Before | Now |
| --- | --- |
| The enemy's behaviour note, always on screen | **Behaviour** chip. It turns amber and reads **New behaviour** when the enemy changes below half hull. |
| "Click a weapon to aim it at the hull or drone…" and "Select a gun, then a ship or drone to aim." | **Aiming** chip. While you are choosing, "Choose a target" shows. |
| The stat line under each weapon | **?** after the name opens the module's card, which has every number. |
| Long module titles such as "Vector jets, 15% evasion for 1 energy a second" | The name. The rest is on the card. |
| "68% · 3 energy / 3s" under a shield | "68%". The price is on the card. |
| "Cut power 2.0s → ×3 charge for 2s" | "×3 in 2.0s". The rule is on the card. |
| "Shield 82% · 5 energy / 5s" on the enemy | **Shield 82%** chip. |
| "Plating 1: takes 1 off each hit", "Evasion 25%" | **Plating 1** and **Evasion 25%** chips. |
| "Pause (space)", "Keys 1 2 4" | "Pause", "Speed 1x" and one **?** chip for the keys. |
| "X makes 3 a second. Take energy from another module first" | "No spare energy in X". |

Still on screen without hovering: hull, shields, charge, the time to each attack, the reactor's balance and shortfall, Stun, Slow, Brownout, Overheat and the other active effects, and the countdown of a timed defence.

![Before: drone carrier](../../design/pictures/t276-before-drone.png)

![Now: drone carrier](../../design/pictures/t276-after-drone.png)

![Before: shielded enemy](../../design/pictures/t276-before-shield.png)

![Now: shielded enemy](../../design/pictures/t276-after-shield.png)

![A module's card pinned from its ? chip](../../design/pictures/t276-open-module.png)

![The enemy's behaviour on hover](../../design/pictures/t276-open-behaviour.png)

These fights are staged: a tough ship against chosen enemies.

### Not checked

The two-ship fight's own short lines (name, hull, energy, gun, time) are unchanged. The result screen and the Escape and supply buttons are unchanged. I hovered and pinned the chips in a browser with a mouse; touch was not tried.

### Question

**Is a ? chip after each module's name what you want?** Suggested: yes. The name already opens the card, but nothing said so.

Accepting this task keeps the chips.

## Goal

The combat screen reads at a glance, and the detail is there when you point at it.

## Requirements

- Owner request (2026-12-30): "In combat ui, replace long cluttering texts with buttons that have a description on hover."
- Cover every long or repeated line on the combat screen. Examples: the enemy's behaviour note ("Two tow drones. A third launches below half hull. Aim a weapon at a drone to disable it."), shield and status explanations, the stat line under each weapon and the key hints under Pause and Speed. List what was changed on the review card.
- Each becomes a short button or icon. Its description appears on hover and pins on click, as module details do (T173). It can be read while the fight is paused and never covers the control being used.
- What you need to act on stays visible without hovering: hull, charge, the time to the next attack, a shortfall of power and active effects.
- No change to combat rules.

## Done when

- In the browser, play a fight with a drone carrier, one with a shielded enemy and one with two ships. Each replaced description appears on hover and pins on click.
- Include screenshots before and after, and one with a description open.
- Run `npm test` and `npm run typecheck`.

## Progress log
- 2026-12-30, `development`. Turn the combat screen's long lines into hover buttons that pin on click.
- 2026-12-30, `development`. Added src/scenes/tips.ts and changed BattleScene: behaviour, aiming, shield, plating, evasion and key texts became chips; weapon stat lines and long module titles moved to the module card. npm test 875 passed, typecheck clean. Browser (muted): hover, pin and close checked in staged fights with a drone carrier, a shielded enemy and two ships, plus a crowded ship and the Act 1 boss. Touch not tried.
