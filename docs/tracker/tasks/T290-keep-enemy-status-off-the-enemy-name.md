---
id: T290
title: Keep the enemy's status from covering its name in a fight
epic: E9
kind: build
status: todo
depends_on: []
version: beta
---

## Goal

You can always read the enemy's name and its status effects.

## Requirements

- Found on T277: with a long enemy name, the status over its hull bar is drawn on top of the name. Seen with "Scrapper tender, challenge 2" and "Vulnerable 5.7s".
- Show both in full without overlapping, for the longest enemy names and with several effects at once. Your ship's side must not overlap either.
- No change to combat rules.

## Done when

- In the browser, a fight with a long name and several effects shows every word. Include a screenshot.
- `npm test` and `npm run typecheck` pass.
