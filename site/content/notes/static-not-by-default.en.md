---
title: Why I made this blog static
summary: No database, no login, no admin panel. One folder that runs anywhere.
date: 2026-11-18
---
After five years of running a dynamic blog, I rebuilt the whole thing as static output. The reason was not performance. It was **maintenance cost**.

## Three liabilities of a dynamic blog

A WordPress-class system costs you three worries every month: upgrading the core, plugin compatibility, database backups. Skip them and nothing breaks immediately — it breaks at 2 a.m., at the moment you least want to deal with it.

- **Upgrading is a liability.** Every upgrade has roughly a one-in-ten chance of breaking a plugin, and that plugin may be the only reason you kept the site.
- **A backup is only a backup if it restores.** I have met too many people who backed up for three years and discovered, at restore time, that they had been copying an empty database.
- **The attack surface never closes.** As long as something answers at the login path, someone is always guessing passwords.

## What static looks like

Write Markdown → run one command → get a folder of HTML → upload it.

The whole build chain here is one file with zero third-party dependencies. Ten years from now, even after three major Node versions, it will need a few lines changed and nothing else.

There are costs: no comments, no on-site search (irrelevant at this size), no browser editing. I can live with the first two; the third is solved by a local editor and a push, which incidentally gives me version history for free.

## The counterintuitive part

**A static site is not "fewer features". It is complexity moved to build time.**

The machine only thinks for the two seconds when I publish. The rest of the time it is a handful of HTML files. That is what I wanted: content stays content, machines stay machines.
