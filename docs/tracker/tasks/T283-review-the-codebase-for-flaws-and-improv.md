---
id: T283
title: Review the codebase for flaws and improvements
epic: E7
kind: build
status: in_review
depends_on: []
version: beta
---

## Review brief

The report is in [code-review.md](../../design/code-review.md). No game code changed. The tests, type check and build pass. The top findings, in full:

**1. A bug: a hull module from an event raises maximum hull but not current hull.** Stranded pilot, Wired weapon rack and Derelict tender can offer Hull bracing, Armoured hold or a Keel frame. Taking one leaves the hull as it was, while buying the same module in a shop adds the hull. In a test, a ship at 20 of 20 took a Keel frame and left at 20 of 23; in a shop it left at 23 of 23. The player is short 3 to 9 hull or pays to repair it. The fix is one line in `src/game/event.ts:375` and a test. Small.

**2. A refresh or closed tab loses the run.** Nothing is saved, and a run is up to 48 jumps. The run state is already plain data that survives being written out, so resuming is a medium job. Saves from older versions would need to be turned down.

**3. `development` is never tested automatically.** GitHub runs the tests only on `main`, so a broken commit, or a cloud agent's pull request, waits until you publish. Small.

**4. Six rule test files test only the alpha setup, which nobody plays.** A change that breaks the beta alone can pass them. Medium to large.

**Also:** a smaller second bug (goods thrown away at the shop that sold them still count as bought, which can cost a few credits of sale bonus), one unused map layout, no automated check that the screens run, four very large files, art tools outside the type check, and old backgrounds never freed (not measured).

**Not reviewed:** balance, the art and music code, a few rule files (`variants`, `starters`, `hull`, `frame`), most of the map and event screens, the simulation reports, the progress page's screens, what the tests assert, performance, accessibility and other browsers.

### Questions

**Which findings should become tasks?** Suggested: fix both bugs, add the tests on `development`, and save the run. Leave the rest.

**Should a reload resume the run?** Suggested: yes, one saved run that ends with the run. Nothing would carry over to the next one.

Accepting this task means you have read the findings. I create follow-up tasks only for the ones you pick.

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

## Progress log
- 2026-12-30, `development`. Claimed. Review rules, content, scenes, tools, tests and build; reading started 18:54Z.
- 2026-12-30, `development`. Wrote docs/design/code-review.md: 3 flaws and 7 improvements, the two bugs reproduced in a throwaway copy, what was not reviewed. No game code changed. npm test (889), typecheck and build pass. Follow-up tasks wait for the owner to pick findings.
