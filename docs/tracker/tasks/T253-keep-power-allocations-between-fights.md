---
id: T253
title: Keep power allocations between fights
epic: E4
kind: build
status: done
depends_on: []
version: beta
---

## Review brief

A power setting you make in a fight now opens the next one, zero and part settings included. The ship panel lists your settings under **Power for the next fight**. Modules you never touched use the old opening rules with whatever energy is left. If a refit or another reactor can't take a setting, it is cut to fit for that fight and remembered as you set it.

![Set to 1.5 a second in one fight](../../design/pictures/t253-set.png)

![The ship panel between fights](../../design/pictures/t253-panel.png)

![The next fight opens on 1.5 a second](../../design/pictures/t253-next.png)

A gun left at its maximum stays at that number after an upgrade raises the maximum. **Question:** should "full" follow the new maximum? Suggested answer: yes, as a small follow-up.

## Goal

Carry the player’s chosen module settings through the run and show them on the ship screen.

## Requirements

Remember the latest player allocations, including zero and partial settings. Preserve valid choices through refits and reactor changes. Drop stale assignments and use existing opening rules for unset modules. Temporary combat effects must leave preferences intact. Reset stored energy and combat state as usual.

## Done when

Use fixed seeds to check consecutive battles, module removal and replacement, changed limits and a fresh run. Capture the last settings in one fight, the intervening ship panel and the next opening in the browser. Run npm test and npm run typecheck.

## Progress log

- 2026-12-30, `main`. Claimed. Keep the settings the player set, by module, and apply them at the next opening.
- 2026-12-30, `main`. Settings are kept on the run (`power`, by module uid) and applied in `createBattle`. Tests in `src/game/power.test.ts`; uids are never reused, so removed modules drop out. `npm test` and `npm run typecheck` pass. Muted headless Chrome, seed 1: set the gun to 1.5, won, checked the panel, and the next fight opened on 1.5. Not seen in the browser: refits, reactor changes and a fresh run.
