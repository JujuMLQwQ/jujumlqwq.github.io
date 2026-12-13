---
title: Atlas · A static knowledge base
summary: Compiles a pile of Markdown notes into a searchable, offline-capable static site. No database, no backend.
category: Developer tooling
year: 2024
role: Design, engineering, maintenance (open source)
order: 3
cover: /assets/img/works/atlas.jpg
stack: [TypeScript, Node.js]
link: GitHub | https://github.com/
---
## Why

My notes were scattered across three places: an Obsidian vault, a few loose .md files, and ideas that existed only inside chat logs. I wanted them as one thing — **searchable, readable offline, portable anywhere.**

Most knowledge tools assume a backend, a database, an account. My notes total 3 MB. Pre-rendering the whole site is simply faster than any of that.

## How

Atlas does one thing: read Markdown, emit HTML.

- **The index is built at compile time.** A 40 KB inverted index is inlined into the page, so search runs entirely in the browser — about 4 ms for a term on first paint.
- **Links go both ways.** Write `[[wiki links]]` and the build generates a backlinks panel. That is the one idea I took from Roam, and the most useful one.
- **No CSS framework ships.** All styles total 11 KB: good enough to look considered, small enough to still be readable in ten years.

Building 1,200 notes takes about 1.8 seconds. That speed is why I re-build after changing a single word — and "willing to run it often" is what keeps a tool alive.

## Afterwards

The generator behind this site was cut out of Atlas: all knowledge-base specifics (backlinks, index) removed, leaving only what a multilingual portfolio needs. Being used by its own author is a good sign that a tool is simple enough.

Atlas is still maintained, but grows slowly on purpose. Every feature request gets one question: will it make the next build slower?
