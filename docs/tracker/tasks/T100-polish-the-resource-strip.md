---
id: T100
title: Make the resource strip look like a game GUI
epic: E9
kind: build
status: done
depends_on: [T75, T72]
version: alpha
---

## Goal

From your note on T75: the strip is ok for now, but still looks like a prototype GUI, not a polished game GUI.

## Requirements

- Icons for the resources, from the art of T72.
- Panels and type that match the art style of D24.

## Done when

- Played in a browser on the port, map, event and fight screens.

![Battle instruments](../../design/pictures/t100-instruments.png)

## Progress log

- 2026-12-25, `main`. Started implementation.
- 2026-12-25, `main`. Added seven shared pixel instruments and bevelled panels. Verified placeholders, preview and live resource changes on the space port, map, event and active fight in Chrome seed 2. Typecheck and 414 tests passed.
