---
id: T310
title: Start with the music off
epic: E9
kind: build
status: done
depends_on: []
version: beta
---

## Goal

The game makes no sound until the player turns the music on.

## Requirements

- Music is off when the game loads. No click or key press starts it.
- Options has one switch that turns the music on and off. Turning it on plays the usual mix, without switching each part on.

## Done when

- A new load is silent after clicks and key presses, and Options shows the music off.
- The switch in Options starts the music and stops it again.

## Progress log

- 2026-12-31 development: started on the owner's request to disable the music by default and publish.
- 2026-12-31: music is off on load, with a Music switch at the top of Options. Updated soundtrack.md and Status. 1036 tests and typecheck passed. In muted headless Chrome no audio context was made by clicks or keys, the switch started one and suspended it, and it stayed suspended through later clicks. Not listened to by ear.
