---
id: T287
title: Develop on the development branch and merge to main on request
epic: E7
kind: build
status: in_progress
depends_on: []
version: beta
---

## Goal

`main`, which is what gets published, only changes when the owner says so.

## Requirements

- Owner request (2026-12-30): "development should happen on the development branch, and we merge to main when I tell you to (e.g. when I'm confident after playtesting). Ensure you create agent instructions so both anthropic and openai models can find the info".
- The progress page saves on the branch the work happens on.

## Done when

- `AGENTS.md`, which `CLAUDE.md` links to, states the rule, so Claude and OpenAI agents both read it.
- A test shows the progress page saves on `development` and not on `main`.
- A `development` branch exists on GitHub and the owner's folder is on it.
- `npm test` and `npm run typecheck` pass.

## Progress log

- 2026-12-30, `main`. Started.
