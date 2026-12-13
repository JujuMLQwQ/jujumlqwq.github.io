---
title: Aurora · Wetter auf dem Desktop
summary: Ein kleines Werkzeug, das das Wetter zum Hintergrundbild macht. Keine Abzeichen, keine Meldungen — der Bildschirm folgt einfach dem Licht draußen.
category: Desktop-App
year: 2026
role: Design, Entwicklung, Release (allein)
order: 1
cover: /assets/img/works/aurora.jpg
stack: [Rust, Tauri, TypeScript]
link: GitHub | https://github.com/
---
## Warum

Das eingebaute Wetter-Widget braucht eine ganze Seitenleiste für eine Zeile, die ich einmal am Tag ansehe. Eigentlich wollte ich nur eines: aufblicken und wissen, ob ein Schirm nötig ist.

Aurora läuft ohne Fenster im Hintergrund. Alle dreißig Minuten liest es das lokale Wetter und malt den Hintergrund mit einem Farbverlauf neu, abgeleitet aus Tageszeit, Bewölkung und Regen.

## Wie

Das Wetter zu holen ist der leichte Teil. Die Arbeit steckte in drei unspektakulären Dingen:

- **Jede Plattform hat ihre eigene Wallpaper-API.** Windows will SystemParametersInfo, macOS ein Bild je Space, Linux drei Wege je nach Desktop-Umgebung. Alles liegt hinter einem Trait, die Ebene darüber nennt nur noch das gewünschte Bild.
- **Es darf keinen Speicher fressen.** Vergleichbare Tools laufen auf Electron und ruhen bei 90 MB. Aurora nutzt Tauri: 3,2 MB auf der Platte, rund 12 MB im Speicher — weniger als die Systemeingabe.
- **Offline muss gewollt aussehen.** Bricht das Netz weg, bleibt das letzte erfolgreiche Wetter, und im Tray erscheint ein kleiner Punkt. Kein Fehlerdialog.

Die Farben sind nicht beliebig: Farbton kommt von der Temperatur, Helligkeit von der Bewölkung, Sättigung von der Tageszeit. Zweiundvierzig Paletten, alle im Code erzeugt — kein einziges Bild-Asset in der App.

## Danach

Rund 4.800 Installationen im ersten Jahr. Am häufigsten gewünscht: eigene Hintergründe je Monitor. Das habe ich bewusst aus v1 gestrichen, weil die Einstellungen dreimal so komplex geworden wären. Rückblickend war der Tausch richtig: ein Produkt, das man beim ersten Öffnen versteht.

Ich benutze es noch täglich. Für ein kleines Werkzeug ist das wohl die beste Bewertung.
