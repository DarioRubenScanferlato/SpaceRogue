---
id: T188
title: Add cost bars to the tracker's task list
epic: E7
kind: build
status: done
depends_on: []
version: beta
---

## Review brief

The Tasks page now draws a bar above each cost, with length proportional to the dollar estimate. All epic tables share one scale, taken from every task, so filtering and searching don't change a bar. Tasks without a cost show "—". At narrow widths the table scrolls sideways to reach the Cost column, as it did before.

To check it, run `npm run tracker`, open Tasks and search for something. Accepting means the bars are what you wanted. There are no open questions.

![Tasks page with cost bars](../../design/pictures/t188-tasks.png)

## Goal

Let the owner see at a glance which tasks cost the most, directly on the tracker's Tasks page.

## Requirements

- In the Tasks page tables, draw a bar in the Cost column whose length is proportional to the task's estimated dollar cost.
- Use one scale for every epic table, so bars compare across epics. Changing a filter or search doesn't change a bar's length.
- Keep the token count and dollar figure, marked "est", readable beside the bar.
- A task with no recorded cost shows "—" and no bar, so it can't be mistaken for a free one.
- This is a tracker change only. The game doesn't change.

## Done when

- On the Tasks page, a task that cost twice as much as another has a bar twice as long, in the same epic or a different one. A very small cost still shows a visible sliver.
- Filtering and searching leave bar lengths unchanged.
- Tasks without a cost look as described above.
- The bars are readable in the page's light and dark appearance, if it has both, and at a narrow window width.
- A screenshot of the Tasks page is in the task's review brief.
- `npm test` and `npm run typecheck` pass.

## Progress log

- 2026-12-27, `main`. Started implementation.
- 2026-12-27, `main`. Added the bars. `npm test` (539 passed) and `npm run typecheck` passed. In headless Chrome: 155 bars, lengths unchanged after a search, no page overflow at 500px in dark mode, the column reachable by sideways scroll, no bars or errors with no cost data.
