---
id: T261
title: Queue content approvals and reissue revisions
epic: E7
kind: build
status: done
depends_on: []
version: beta
---

## Goal

Review content across catalogues and return revised proposals for a fresh owner verdict.

## Requirements

- Give pending content its own approval queue. Keep task sign-offs separate.
- Rejections automatically score 1, including existing rejections. Preserve earlier feedback.
- Support Uninteresting, Overpowered, Underpowered and Interesting but rework alongside comments and ratings.
- When agents find new feedback in scope, revise the proposal and put the new version back in the queue. Update the content review workflow and affected tasks.

## Done when

- Queue, wiki and batch cards agree after edits and reloads. A revised proposal keeps its earlier feedback separate and awaits a new verdict.
- Verify with browser checks, tests and typecheck. Record the affected content and outstanding owner reviews.

## Progress log

- 2026-12-30, `main`. Started tracker and content review workflow changes.
- 2026-12-30, `main`. Added [Content approvals](http://localhost:5180/#/approvals), four flags, rejection scoring and version history. Normalized 91 existing rejections and preserved five earlier higher scores. Three of those rejected designs now have pending revisions. Updated T138, T141, T156, T246 and the agent workflow. Agents make revisions when they encounter feedback in scope. No background rewriting.
- 2026-12-30. Typecheck and all 811 tests passed. Chrome on an isolated tracker verified flags, filters, saved comments, rejection, undo, approval, reload, stale verdict protection and a narrow screen. The live tracker showed 12 revised proposals in T246, including two earlier versions of Heirloom gun. Owner verdicts remain pending in [Revised](http://localhost:5180/#/approvals/revised). No gameplay changes.

![Revised entries in Content approvals](../../design/pictures/t261-approvals.png)
