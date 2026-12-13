---
title: The cost of five languages
summary: The expensive part of a multilingual site is not translation. It is everything you forgot to translate.
date: 2026-08-04
---
This site speaks Chinese, English, Japanese, Russian and German. Before starting I assumed translation would be the expensive part. It turned out to be three other things.

## One: not every sentence has a counterpart

"Some things I have made" translates naturally into Chinese and awkwardly into German, where it becomes a long compound that does not read like a heading. Japanese is harder still: the same page written in polite or plain form reads as two different personalities.

My answer: **let every language have its own headline.** You translate the thing that belongs in that slot, not the words. It costs five copies of every string and rewards you with copy that sounds human in each language.

## Two: typography betrays you

The same line-height that feels right for Chinese at 1.7 makes German look loose, because German words are long and leave gaps. Russian has more capitals and looks heavier at the same size. Japanese punctuation carries full-width space and its own line-breaking rules.

So the stylesheet has small per-language overrides:

- German: tighter tracking, one step lighter in headings.
- Russian: Cyrillic reads larger, so 0.02em smaller.
- Japanese: 0.05 more leading, with manual room for punctuation compression.

Nobody will compliment these. Without them, however, a non-Chinese reader senses within a second that this is a Chinese site translated.

## Three: never send people back to the homepage

This is the easiest thing to get wrong. Someone is reading an article, switches to English, and lands on the front page — they conclude the site is broken.

The correct behaviour: **check whether this page exists in the target language**, jump to it if so, otherwise fall back to that language's index while keeping the sense of where they came from. Generating hreflang for every page is the same act of respect, addressed to search engines.

## One number

Five languages across the site produce 37 HTML files per build, 1.2 MB in total. Languages are not cheap. They are also not that expensive.
