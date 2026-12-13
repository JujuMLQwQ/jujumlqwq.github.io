---
title: Ledger · Haushaltsbuch ohne Cloud
summary: Ein Haushaltsbuch ohne Konto und ohne Cloud: Die Daten bleiben auf dem Gerät, ein Eintrag dauert unter drei Sekunden.
category: Mobile App
year: 2025
role: Design, Entwicklung (allein)
order: 2
cover: /assets/img/works/ledger.jpg
stack: [Flutter, SQLite, Dart]
link: GitHub | https://github.com/
---
## Warum

Ich habe vier Haushaltsbuch-Apps probiert und alle an derselben Stelle aufgegeben: Registrierung, Synchronisierung, Abo. Ich wollte nur „Mittagessen, 28" notieren und am Monatsende sehen, wohin das Geld ging.

Die erste Regel von Ledger lautet deshalb: **kein Konto.** Öffnen, loslegen, die Daten bleiben auf diesem Gerät.

## Wie

Solche Apps scheitern an Reibung, nicht an fehlenden Funktionen. Das ganze Design kreist um eine Zahl: vom Aufwecken des Bildschirms bis zum gespeicherten Eintrag unter **drei Sekunden**.

- Der erste Bildschirm ist ein Ziffernblock, der Cursor steht schon im Betragsfeld; die fünf häufigsten Kategorien liegen als große Schaltflächen in der obersten Reihe.
- Beträge verstehen Ausdrücke: `28+12` ergibt 40, ohne Taschenrechnerwechsel.
- Ein wiederkehrender Eintrag lässt sich per Langdruck duplizieren; beim zweiten Mal ändert sich nur der Betrag.
- Gespeichert wird in einer einzigen SQLite-Datei; alle Einträge lassen sich in eine verschlüsselte Datei exportieren.

Synchronisierung fehlt bewusst. Wer sie braucht, ist mit einem verschlüsselten Export im eigenen Speicher besser bedient als mit jedem Dienst — und ich kann ehrlich sagen, dass diese App noch nie ein Byte gesendet hat, weil sie keine Netzwerkberechtigung besitzt.

## Danach

Nach drei Jahren stehen 14.000 Einträge in meinem Buch, rund 400 im Monat. Die Zahl sagt eines: **Es ist schnell genug, dass man nie aus Bequemlichkeit ein Essen auslässt.**

Der einzige Verlust sind Berichte. Ich hatte eine Auswertung „wohin ging das Jahr" gebaut und mittendrin gemerkt: Jedes schöne Diagramm verleitet dazu, das Diagramm zu optimieren statt das Leben. Geblieben ist ein sehr schlichtes Balkendiagramm pro Monat.
