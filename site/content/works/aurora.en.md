---
title: Aurora · Desktop weather
summary: A small utility that turns the weather into your desktop background. No badges, no notifications — it just lets the screen keep up with the light outside.
category: Desktop app
year: 2026
role: Design, engineering, release (solo)
order: 1
cover: /assets/img/works/aurora.jpg
stack: [Rust, Tauri, TypeScript]
link: GitHub | https://github.com/
---
## Why

The built-in weather widget takes a whole sidebar to tell me one thing I glance at once a day. What I actually wanted: look up from my work and know whether to take an umbrella.

Aurora stays in the background with no window at all. Every thirty minutes it reads the local weather and repaints the desktop with a gradient derived from the time of day, cloud cover and rain.

## How

Fetching weather is the easy part. The real work was three unglamorous things:

- **Every platform has its own wallpaper API.** Windows wants SystemParametersInfo, macOS wants per-Space images, Linux splits into three approaches by desktop environment. All of it sits behind one trait, so the layer above only says which image it wants.
- **It must not eat memory.** Comparable tools ship Electron and idle at 90 MB. Aurora uses Tauri: 3.2 MB on disk, roughly 12 MB resident — less than the system input method.
- **Offline has to look deliberate.** If the network drops, the last successful weather stays and a tiny dot appears on the tray icon. No error dialog.

The colours are not arbitrary: hue comes from temperature, lightness from cloud cover, saturation from time of day. Forty-two palettes, all generated in code — not a single image asset ships with the app.

## Afterwards

About 4,800 installs in the first year. The most requested feature was per-monitor wallpapers, which I deliberately cut from v1 because it would have tripled the settings surface. In hindsight that trade was right: it bought a product you understand the first time you open it.

I still use it every day. That is probably the best review a small tool can get.
