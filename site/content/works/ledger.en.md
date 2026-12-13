---
title: Ledger · Local-first bookkeeping
summary: A bookkeeping app with no account and no cloud: the data lives on your device, and one entry takes under three seconds.
category: Mobile app
year: 2025
role: Design, engineering (solo)
order: 2
cover: /assets/img/works/ledger.jpg
stack: [Flutter, SQLite, Dart]
link: GitHub | https://github.com/
---
## Why

I tried four bookkeeping apps and abandoned all of them at the same step: they wanted me to register, sync, subscribe. All I wanted was to record "lunch, 28" and see at month's end where the money went.

So Ledger's first rule is: **no account.** Open it and start. The data stays on this device.

## How

Bookkeeping apps fail from friction, not from missing features. The whole design therefore orbits one number: from waking the screen to a saved entry, under **three seconds**.

- The first screen is a number pad with the caret already in the amount field; the five most used categories sit in the top row as large buttons.
- Amounts accept expressions: type `28+12` and get 40 without switching to a calculator.
- A recurring entry (the daily metro, say) can be long-pressed and duplicated; the second time you only change the amount.
- Storage is a single SQLite file, and every record exports to one encrypted file you can drop anywhere.

Sync is deliberately absent. If you truly need it, an encrypted export in your own cloud drive is more trustworthy than any service — and it lets me say, honestly, that this app has never sent a byte anywhere, because it has no network permission at all.

## Afterwards

Three years in, my own ledger holds 14,000 entries, about 400 a month. That number means one thing: **it is fast enough that you never skip a meal out of laziness.**

The one regret is reporting. I wanted a "where did this year's money go" visualisation, then realised halfway that any beautiful chart tempts people to optimise the chart instead of their life. It ended as a very plain monthly bar chart.
