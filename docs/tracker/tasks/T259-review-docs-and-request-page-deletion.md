---
id: T259
title: Review unused proposals and request page deletion in Docs
epic: E7
kind: build
status: done
depends_on: []
version: beta
---

## Goal

Help the owner clean up pages proposed but never implemented and signal which files an agent should delete later.

## Requirements

- Check proposals against the game, decisions and ongoing work. Record recommendations with links.
- Let the owner request and undo deletion in Docs. Keep the file available until an agent handles the request.

## Done when

- The owner can find the review and pending requests in the tracker. Another session can find the requests on disk.
- Verify persistence, undo and protected pages in a browser. Run npm test and npm run typecheck.

## Progress log

- 2026-12-30, `main`. Started the documentation audit and tracker change.
- 2026-12-30, `main`. [Docs](http://localhost:5180/#/docs) opens the [review and request list](../deletions.md). Removed the T225 page per its owner note. Visual polish is a candidate for retirement. Commerce contains live T212 rules. Neither has a pending request.
- 2026-12-30, `main`. Confirmed requests record the page version and appear on every Ready scan. Concurrent tracker saves now check versions in order. Chrome on a temporary copy verified review links, cancellation, reload, scan output, holds after edits, undo, protected pages and a narrow viewport. Typecheck and all 763 tests passed. No gameplay changes or game playtest. The next cleanup should check the list before removing files.

![Request deletion beside Edit on a design page in the test copy](../../design/pictures/t259-request.png)
