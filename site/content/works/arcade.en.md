---
title: Arcade · Three in one
summary: 2048, Snake and Memory — three things I wrote late at night. No sign-in; your scores stay in your own browser.
category: Mini games
year: 2026
role: Design and build (solo)
order: 11
type: game
cover: /assets/img/works/arcade.jpg
stack: [Canvas, TypeScript, WebAudio]
link: Play now | /games/
---
## Why

Big projects leave you with twenty minutes at lunch when your head is still compiling and your hands are empty. So I wrote three games that start instantly and close just as fast.

## How

- Hand-written, no engine: 2048 is array shifting plus merging, Snake is a 300 ms timer with a direction queue, Memory is a shuffle plus one flip transform.
- Scores live in localStorage. Nothing uploads, nothing asks you to sign up.
- Feel beats looks: merges squash for 80 ms, cards spring slightly, and both keyboard and touch work.

## Still missing

Sound. The WebAudio hooks are there, but I have not found the version that is not annoying yet.
