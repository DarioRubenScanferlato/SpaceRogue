---
id: T283
title: Review the codebase for flaws and improvements
epic: E7
kind: build
status: done
depends_on: []
version: beta
---

## Review brief

**Fixed finding 1 at the owner’s request.** An installed event reward now adds its actual increase in maximum hull to current hull. Existing damage stays the same. A reward left in cargo or declined adds nothing. The other findings in the [original review](../../design/code-review.md) are deferred.

In Chrome, seed 58 with a staged Stranded pilot encounter and reward seed 17, installing Hull bracing took the ship from 28/28 to 33/33.

![Hull bracing offered by the stranded pilot](../../design/pictures/t283-offer.png)

![Hull after installing the bracing](../../design/pictures/t283-map.png)

### Original findings

**1. A bug: a hull module from an event raises maximum hull but not current hull.** Stranded pilot, Wired weapon rack and Derelict tender can offer Hull bracing, Armoured hold or a Keel frame. Taking one leaves the hull as it was, while buying the same module in a shop adds the hull. In a test, a ship at 20 of 20 took a Keel frame and left at 20 of 23; in a shop it left at 23 of 23. The player is short 3 to 9 hull or pays to repair it. The fix is one line in `src/game/event.ts:375` and a test. Small.

**2. A refresh or closed tab loses the run.** Nothing is saved, and a run is up to 48 jumps. The run state is already plain data that survives being written out, so resuming is a medium job. Saves from older versions would need to be turned down.

**3. `development` is never tested automatically.** GitHub runs the tests only on `main`, so a broken commit, or a cloud agent's pull request, waits until you publish. Small.

**4. Six rule test files test only the alpha setup, which nobody plays.** A change that breaks the beta alone can pass them. Medium to large.

**Also:** a smaller second bug (goods thrown away at the shop that sold them still count as bought, which can cost a few credits of sale bonus), one unused map layout, no automated check that the screens run, four very large files, art tools outside the type check, and old backgrounds never freed (not measured).

**Not reviewed:** balance, the art and music code, a few rule files (`variants`, `starters`, `hull`, `frame`), most of the map and event screens, the simulation reports, the progress page's screens, what the tests assert, performance, accessibility and other browsers.

## Goal

You know where the code is weak and what is worth improving.

## Requirements

- Owner request (2026-12-30): "general code review - analyze the codebase and flag any flaws, or improvement ideas".
- Cover the rules, content, scenes, tools, tests and build. Check the rules in AGENTS.md "Architecture" and "Verifying changes" among them.
- Keep flaws apart from improvement ideas, and rank each list by what it costs you if left alone.
- For each finding give the place in the code, what goes wrong, how sure you are, a suggested fix and its size. Reproduce a claimed bug before reporting it as one.
- Say which parts were not reviewed.
- Change no game code. Suggested: create follow-up tasks only for the findings the owner picks.

## Done when

- A report is in `docs/design/`, and the review card gives the top findings in full, readable without opening another page.
- Run `npm test` and `npm run typecheck`.

## Owner note

Fix item 1, other don't matter for now

## Progress log
- 2026-12-30, `development`. Claimed. Review rules, content, scenes, tools, tests and build; reading started 18:54Z.
- 2026-12-30, `development`. Wrote docs/design/code-review.md: 3 flaws and 7 improvements, the two bugs reproduced in a throwaway copy, what was not reviewed. No game code changed. npm test (889), typecheck and build pass. Follow-up tasks wait for the owner to pick findings.
- 2026-12-30, `development`. After the completed review, follow the owner’s instruction to fix only F1. Reproduce the event reward hull discrepancy first.
- 2026-12-30, `development`. F1 only, per the owner note. Two failing cases reproduced lost hull with Hull bracing and Keel frame. Added the max-hull delta on installation. Full, damaged, packed and declined cases pass. Chrome staged the pilot and verified 28/28 to 33/33. Typecheck and all 909 tests passed. No other findings addressed.
