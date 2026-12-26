---
id: T166
title: Publish the game on GitHub Pages
kind: build
epic: E1
status: done
depends_on: []
version: beta
---

## Goal

Anyone with the link can play the current game in a browser.

## Requirements

- Build the static site and deploy it to GitHub Pages from `main` (owner's request, 2026-12-26).
- Only the game is published, not the tracker or docs.

## Done when

- The site builds, loads and plays from a subfolder.
- The page is live at its GitHub Pages address.

## Progress log

- 2026-12-26, `main`. Started implementation.
- 2026-12-26, `main`. Live at https://dariorubenscanferlato.github.io/SpaceRogue/. On your answer the repository is now public and its default branch is main. A push to main runs the tests, builds and deploys. Checked: a clean clone passes 505 tests and builds, the workflow run succeeded, and in headless Chrome the live page loaded and took a ship pick with no errors. Not played beyond that on the live page.
