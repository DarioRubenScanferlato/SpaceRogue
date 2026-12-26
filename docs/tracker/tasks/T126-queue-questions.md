---
id: T126
title: Show each complete decision in My queue
epic: E7
kind: build
status: done
depends_on: []
---

## Goal

The owner can read and answer questions directly in the tracker queue.

## Requirements

- Show the full question and suggested answer on the card. Links are optional background.
- Avoid duplicate requests to unblock the same work. Keep independent owner requests visible.
- Keep the question visible in the queue when it is associated with a build task.
- Record the workflow in project instructions.

## Done when

- Check queue rendering and saving answers, including a decision shared by multiple tasks.
- Verify the live queue without submitting an answer on the owner's behalf.

## Progress log

- 2026-12-25, `main`. Started implementation.
- 2026-12-26, `main`. All queue cards show their own prompts and forms. Removed duplicate unblock prompts, added pending questions to build pages and documented the workflow. Preserved owner notes and recorded D35 and D42 from reviews. Reproduced duplicate cards first. Typecheck and 460 tests passed. Chrome checked eight cards, separate drafts, suggestion targeting and a save against an in-memory copy. No live owner answers submitted.
