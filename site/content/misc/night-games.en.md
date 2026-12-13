---
title: Three tiny games, written after midnight
summary: 2048, Snake and Memory — all written in the small hours.
date: 2026-12-04
tags: [games, javascript, pixels]
---
The games on this site took three evenings, about three hours each. No engine, no npm package — one canvas and a lot of arrays.

## Why write them myself

Because they're simple. The core of 2048 is under eighty lines: a 4×4 array, a merge function, a direction map. Snake is shorter; the hard part is detail like "you can't reverse into yourself". Memory is shortest of all; the hard part is keeping the flip animation correct when someone clicks fast.

There's a second reason: **size.** All three games are 14 KB, 6 KB gzipped. Dropping in an engine would cost more than that just to load.

## The rules are easy. The feel is not.

- Snake movement has to run on a fixed tick, never tied to render frames, or it runs twice as fast on a 120 Hz screen.
- 2048 has to merge before it drops, otherwise [2,2,4] becomes [4,4] instead of [8].
- Memory must lock the second click, or fast hands flip three cards.

None of these are algorithm problems. They're "does it feel right" problems — which is exactly where game code starts to resemble product work.
