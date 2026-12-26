---
id: T112
title: Include Codex usage in tracker estimates
epic: E7
kind: build
status: done
depends_on: [T92]
---

## Goal

Account for the switch from Claude Code to Codex.

## Requirements

- Identify the model and project from local session logs. Use verified model prices and cache accounting. Avoid counting cumulative usage twice.
- Preserve Claude history. Leave unsupported estimates blank and explain missing coverage.

## Done when

- Test Claude, Codex, mixed sessions, missing prices and missing logs. Verify a known session against its usage report.

## Progress log

- 2026-12-25, `main`. Started implementation.
- 2026-12-25, `main`. Added Codex project and model detection, cumulative deltas, cache accounting and standard GPT-6.3 Astra pricing. A local session snapshot of 333 reports yielded 330 usage records. The calculated 44,177,158 tokens and 43,282,642 cache reads exactly matched the final cumulative report. Preserved historical Claude rows and verified mixed, missing and unsupported inputs. Typecheck and 419 tests passed. Estimates exclude tools and subscription adjustments.
