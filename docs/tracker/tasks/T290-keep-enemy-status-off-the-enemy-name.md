---
id: T290
title: Keep the enemy's status from covering its name in a fight
epic: E9
kind: build
status: in_review
depends_on: []
version: beta
---

## Review brief

In a fight, each side's effects now sit on its hull bar, so they can't run into the name or the numbers. Your evasion and plating moved to the left of your hull bar for the same reason. A very long name shrinks a little only if the numbers would still reach it.

![A long name and several effects on both sides](../../design/pictures/t290-names.png)

The picture is a test fight with long names set by hand. **Question.** Is the hull bar a good place for effects? Suggested: accept.

## Goal

You can always read the enemy's name and its status effects.

## Requirements

- Found on T277: with a long enemy name, the status over its hull bar is drawn on top of the name. Seen with "Scrapper tender, challenge 2" and "Vulnerable 5.7s".
- Show both in full without overlapping, for the longest enemy names and with several effects at once. Your ship's side must not overlap either.
- No change to combat rules.

## Done when

- In the browser, a fight with a long name and several effects shows every word. Include a screenshot.
- `npm test` and `npm run typecheck` pass.

## Progress log
- 2026-12-30, `development`. Claimed.
- 2026-12-30, `development`. 2026-12-30, `development`. Effects moved to a chip on each hull bar, evasion and plating to a chip on yours, and names shrink only if the numbers would reach them. No rules changed. Checks: `npm test`, `npm run typecheck`, muted headless Chrome with a 31-letter ship name, a long enemy name and Weak, Overheat and Vulnerable on both sides. Not checked: other window sizes.
