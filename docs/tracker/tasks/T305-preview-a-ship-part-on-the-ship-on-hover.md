---
id: T305
title: Preview a ship part on the ship on hover
epic: E10
kind: build
status: todo
depends_on: [T303]
version: beta
---

## Goal

Before choosing, you see what a ship part would do to your ship.

## Requirements

- Owner request (2026-12-31): "When a ship part reward is shown, when the player hovers on the ship part, a preview should be shown onto the ship."
- The preview shows the new look and the new cells. For a replacement it also shows the old part and its cells gone, and any module that would move.
- It works wherever a ship part is offered: stations and events.
- Moving the pointer away restores the current ship. Hovering changes nothing in the run.
- Suggested: clicking pins the preview and keeps the confirm step, so touch screens work too.

## Done when

- In the browser, hover each offered part on a station reward and on an event, including a replacement and a paint part. Include screenshots.
- A test shows that previewing leaves the run unchanged.
- Run `npm test` and `npm run typecheck`.
