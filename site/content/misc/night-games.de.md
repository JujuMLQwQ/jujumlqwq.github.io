---
title: Drei kleine Spiele, nach Mitternacht geschrieben
summary: 2048, Snake und Memory — alle in den frühen Morgenstunden entstanden.
date: 2026-12-04
tags: [spiele, javascript, pixel]
---
Die Spiele auf dieser Seite haben drei Abende gebraucht, je etwa drei Stunden. Keine Engine, kein npm-Paket — ein Canvas und viele Arrays.

## Warum selbst schreiben

Weil sie einfach sind. Der Kern von 2048 sind unter achtzig Zeilen: ein 4×4-Array, eine Merge-Funktion, eine Richtungstabelle. Snake ist kürzer; schwer sind Details wie „du kannst nicht auf der Stelle kehrtmachen". Memory ist am kürzesten; schwer ist, die Flip-Animation bei schnellen Klicks korrekt zu halten.

Dazu kommt die **Größe**: alle drei zusammen 14 KB, 6 KB gzip. Eine Engine wäre allein beim Laden größer.

## Schwer sind nicht die Regeln, sondern das Gefühl

- Snake muss auf einem festen Tick laufen, nie an Renderframes gekoppelt, sonst ist es auf 120 Hz doppelt so schnell.
- 2048 muss erst verschmelzen, dann rutschen, sonst wird aus [2,2,4] [4,4] statt [8].
- Memory muss den zweiten Klick sperren, sonst öffnen schnelle Finger drei Karten.

Nichts davon ist ein Algorithmusproblem. Es sind „fühlt sich das richtig an"-Probleme — genau da wird Spielecode zu Produktarbeit.
