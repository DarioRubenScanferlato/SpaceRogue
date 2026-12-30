---
id: T283
title: Review the codebase for flaws and improvements
epic: E7
kind: build
status: todo
depends_on: []
version: beta
---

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
