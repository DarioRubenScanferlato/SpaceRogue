---
id: T189
title: Add a cost statistics dashboard to the tracker
epic: E7
kind: build
status: done
depends_on: []
version: beta
---

## Review brief

There is a new **Costs** page: headline totals, then cost by epic, top 15 tasks, model, provider, version, kind of task and day (UTC). `npm run cost` now records a Models column in `costs.md`, and every priced row on this machine got a split without any earlier figure changing. It shows dollars, with tokens on hover. There is no version filter or dollars/tokens switch.

One limitation affects the numbers: rows that overlap, from two sessions working at once, count the same replies twice. That was already true of the overview total. T190 covers it.

Accepting means the page shows what you wanted. There are no open questions.

![Cost dashboard](../../design/pictures/t189-costs.png)

## Goal

Give the owner a statistics page in the tracker, like a BI dashboard, that shows where the development money and tokens went.

## Requirements

- A new page, linked from the tracker's navigation, built from the figures in `docs/tracker/costs.md`. Amounts stay marked "est".
- Headline figures: total dollars and tokens, the split between work on tasks and on no task, the number of tasks with a cost and the average and median cost per task.
- Cost by epic, as bars proportional to cost, with each epic linking to its page.
- Top tasks by cost, ranked, with bars and links to the tasks.
- Cost by model and by provider (Anthropic, OpenAI). `costs.md` doesn't record the model today, so `npm run cost` has to keep a per-model split that survives on a machine without the logs. Rows whose logs are gone count as "Unknown model", so the breakdown still adds up to the total.
- Suggestions for further views, not requirements: cost over time, cost by version, cost by task kind, a switch between dollars and tokens, a version filter like the Tasks page's.
- Stretches shared by several tasks are split as `costByTask` splits them now.
- Rows without a figure aren't counted as zero cost silently: the page says how many there are.
- This is a tracker change only. Don't add a dependency or UI framework without the owner's agreement.

## Done when

- The page shows every required figure and breakdown, and the totals by epic (including no task), by model and by provider each match the overview's Spent total, apart from rounding.
- After `npm run cost` on this machine, rows with local logs have a model split. Running it again, or without logs, doesn't lose or change recorded figures.
- Tests cover the per-model split, the unknown-model remainder, the epic totals and the ranking.
- The page works with no cost data at all, and at a narrow window width.
- `costs.md`'s notes describe how the model split is stored.
- A screenshot of the dashboard is in the task's review brief.
- `npm test` and `npm run typecheck` pass.

## Progress log

- 2026-12-27, `main`. Started implementation.
- 2026-12-27, `main`. Added the page, the per-model column and tests. `npm test` (539 passed) and `npm run typecheck` passed. `npm run cost` gave all priced rows a model split. In headless Chrome: model, provider and epic figures add up to the total within a cent, no page overflow at 390px in dark mode, and the empty state renders with `costs.md` withheld. Running `npm run cost` without logs was checked by test only.
