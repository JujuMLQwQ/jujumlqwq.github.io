---
title: Grain · Procedural paper
summary: A set of code-generated paper textures: noise, halftone and overprint, to get the particular uncleanliness of printed matter.
category: Image experiment
year: 2023
role: Generative algorithm, output, palette
order: 4
cover: /assets/img/works/grain.jpg
stack: [Python, Pillow]
link: GitHub | https://github.com/
---
## Why

Digital design has a chronic problem: it is too clean. Flat colour never smudges, gradients never bleed, edges stay razor sharp. It looks like plastic.

Print is different. Ink spreads, grain clumps, two colours overprint into a third dirty tone. I wanted exactly that uncleanliness — and I wanted it **computed**, not applied as a filter.

## How

The whole algorithm is three layers, and stacked together the effect is surprisingly convincing:

1. **Base noise.** Fractal noise — three Perlin octaves at different frequencies — for paper fibre.
2. **Halftone.** Lightness becomes dot density, but every dot gets a random offset. A mechanical grid instantly reveals that it is digital.
3. **Overprint.** Two inks multiply together, with a trace of a third colour mixed at the boundary, the way ink eats into ink.

Output is a 3,000 × 2,000 PNG, or SVG where halftone dots become vector circles and survive enlargement to poster size.

## Afterwards

Every cover image on this site was generated with Grain — including the one you are looking at. It started as a way to get a nice background for myself and slowly became a small toolchain.

The most useful thing I learned: **randomness needs direction, not freedom.** The first version was entirely random and produced noise. Once I restricted it to 42 palettes and three octaves, it began to look designed. The more constraints, the more it looks like someone meant it.
