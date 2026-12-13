---
title: Atlas · Statische Wissensbasis
summary: Übersetzt einen Haufen Markdown-Notizen in eine durchsuchbare, offline lesbare statische Website. Ohne Datenbank, ohne Backend.
category: Entwicklerwerkzeug
year: 2024
role: Design, Entwicklung, Pflege (Open Source)
order: 3
cover: /assets/img/works/atlas.jpg
stack: [TypeScript, Node.js]
link: GitHub | https://github.com/
---
## Warum

Meine Notizen lagen an drei Orten: ein Obsidian-Vault, einige lose .md-Dateien und Gedanken, die nur im Chat existierten. Ich wollte sie als eines — **durchsuchbar, offline lesbar, überallhin mitnehmbar.**

Die meisten Wissenswerkzeuge setzen Backend, Datenbank und Konto voraus. Meine Notizen wiegen 3 MB. Die ganze Seite vorab zu bauen ist schlicht schneller.

## Wie

Atlas tut eines: Markdown lesen, HTML schreiben.

- **Der Index entsteht beim Build.** Ein invertierter Index von 40 KB wird in die Seite eingebettet, die Suche läuft vollständig im Browser — rund 4 ms pro Begriff.
- **Links laufen in beide Richtungen.** `[[Wiki-Links]]` erzeugen beim Build ein Backlink-Panel. Die einzige Idee, die ich von Roam übernommen habe, und die nützlichste.
- **Kein CSS-Framework an Bord.** Alle Stile zusammen 11 KB: genug, um durchdacht zu wirken, wenig genug, um in zehn Jahren noch lesbar zu sein.

1.200 Notizen brauchen etwa 1,8 Sekunden. Deshalb baue ich nach einem einzigen geänderten Wort neu — und genau diese Bereitschaft hält ein Werkzeug am Leben.

## Danach

Der Generator dieser Website wurde aus Atlas herausgeschnitten: alles Wissensbasisspezifische entfernt, nur das Nötige für ein mehrsprachiges Portfolio bleibt. Wenn der Autor sein eigenes Werkzeug benutzt, ist es wohl einfach genug.

Atlas wird weiter gepflegt, wächst aber absichtlich langsam. Jede Funktionsanfrage bekommt eine Frage: Wird der nächste Build dadurch langsamer?
