---
id: T176
title: Display items with their icons
epic: E9
kind: build
status: done
depends_on: []
version: beta
---

## Review brief

The same approved icon appears on starter cards, bonus offers, battle prizes, shop shelves, owned items and in the ship panel. Click an icon to pin details and click elsewhere to dismiss. In Outfit only the price button sells the item. The cargo summary gives a count and points to Ship for the full list.

Is the separate sale price easy to find? I recommend keeping it separate to prevent accidental sales while inspecting.

Seed 1, first ship and third bonus. Follow Hair-trigger relays into inventory. The last image stages that same item on a battle result to check the prize layout. It does not change boss drops.

![Starter Cargo netting](../../design/pictures/t176-starter.png)
![Free item offer](../../design/pictures/t176-preview.png)
![Owned relays with separate sell button](../../design/pictures/t176-owned.png)
![Ship inventory](../../design/pictures/t176-modal.png)
![Staged item prize](../../design/pictures/t176-prize.png)

## Goal

Recognize items consistently wherever they appear.

## Requirements

Show the matching icon alongside each item in offers, rewards and owned inventory. Keep names and effects legible. Use only approved art. Any hover details must pin on click and stay visible until a click outside.

## Done when

Check an item through acquisition and inventory and show in-game screenshots.

## Progress log

- 2026-12-27, `main`. Started implementation.
- 2026-12-27, `main`. Chrome checked item identity through acquisition, pin, outside click, ship panel, sale and staged battle prize. Repaired a hidden prize icon after screenshot inspection. Build, typecheck and tests passed. No new art or changes to loot pools.
