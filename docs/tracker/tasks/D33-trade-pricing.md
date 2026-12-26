---
id: D33
title: How much should each trade change local prices?
epic: E5
kind: decision
status: done
depends_on: [T98]
version: alpha
---

## Question

T98 says trades move prices. How many units change a price, and how should a bulk trade cross a price boundary?

## Suggested answer

Move one scarcity tier per five net units bought or sold, within the existing range. Price bulk trades one unit at a time so splitting orders gives the same result. Keep the single Data core at its initial tier unless sold back.

## Decision

go with suggested
