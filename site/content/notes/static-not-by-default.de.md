---
title: Warum dieses Blog statisch ist
summary: Keine Datenbank, kein Login, kein Adminbereich. Ein Ordner, der überall läuft.
date: 2026-11-18
---
Nach fünf Jahren mit einem dynamischen Blog habe ich die Seite komplett auf statische Ausgabe umgebaut. Der Grund war nicht Geschwindigkeit, sondern **Pflegeaufwand**.

## Drei Altlasten eines dynamischen Blogs

Ein System der WordPress-Klasse kostet jeden Monat drei Sorgen: Kern aktualisieren, Plugin-Kompatibilität, Datenbank-Backups. Lässt man es, bricht nichts sofort zusammen — es bricht um zwei Uhr nachts, wenn man es am wenigsten braucht.

- **Aktualisieren ist eine Schuld.** Jedes Update hat etwa eine Zehn-Prozent-Chance, ein Plugin zu zerlegen, und dieses Plugin ist vielleicht der einzige Grund für die Seite.
- **Ein Backup ist erst ein Backup, wenn es sich zurückspielen lässt.** Ich habe zu viele getroffen, die drei Jahre gesichert haben und beim Wiederherstellen merkten, dass sie eine leere Datenbank kopiert hatten.
- **Die Angriffsfläche schließt nie.** Solange eine Anmeldeseite antwortet, rät jemand Passwörter.

## Wie statisch aussieht

Markdown schreiben → einen Befehl ausführen → einen Ordner voller HTML erhalten → hochladen.

Die ganze Kette hier ist eine Datei ohne fremde Abhängigkeiten. In zehn Jahren, nach drei großen Node-Versionen, braucht es ein paar geänderte Zeilen.

Es kostet etwas: keine Kommentare, keine Suche auf der Seite (bei dieser Größe egal), kein Bearbeiten im Browser. Die ersten zwei akzeptiere ich, das dritte löst ein lokaler Editor plus Push — und schenkt nebenbei Versionshistorie.

## Der kontraintuitive Punkt

**Eine statische Seite hat nicht „weniger Funktionen", sie verlagert Komplexität in den Build.**

Die Maschine denkt nur in den zwei Sekunden des Veröffentlichens. Danach ist sie eine Handvoll HTML-Dateien. Genau das wollte ich: Inhalt bleibt Inhalt, Maschine bleibt Maschine.
