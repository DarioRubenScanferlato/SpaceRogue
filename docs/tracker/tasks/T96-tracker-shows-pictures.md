---
id: T96
title: The tracker shows pictures
epic: E7
kind: build
status: done
depends_on: []
---

## Goal

From D24: pictures in tasks and docs, to show sample art and evidence of tests.

## Requirements

- A picture linked from a task or a doc is shown on the page.
- Pictures are files under `docs/`, so their history is kept with the text that shows them.

## Done when

- A test for which files the page serves.
- Seen in a browser.

## Progress log

- 2026-12-24, `main` (not committed): started.
- 2026-12-24, `main` (not committed): pictures under docs/ show on task, doc and queue pages and open at full size; other images are not fetched. See docs/tracker/README.md. Test added; npm test 256 passed, typecheck clean. Seen on D24 in headless Chrome.
