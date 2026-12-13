---
title: Arcade · drei in einem
summary: 2048, Snake und Memory — drei Sachen, nachts geschrieben. Keine Anmeldung, die Punkte bleiben im Browser.
category: Minispiele
year: 2026
role: Design und Umsetzung (allein)
order: 11
type: game
cover: /assets/img/works/arcade.jpg
stack: [Canvas, TypeScript, WebAudio]
link: Jetzt spielen | /games/
---
## Warum

Bei großen Projekten bleiben mittags zwanzig Minuten, in denen der Kopf noch kompiliert und die Hände leer sind. Also drei Spiele, die sofort anfangen und genauso sofort aufhören.

## Wie

- Alles handgeschrieben, ohne Engine: 2048 ist Array-Verschieben plus Zusammenführen, Snake ein 300-ms-Timer mit Richtungsqueue, Memory ein Shuffle plus ein Flip-Transform.
- Punkte liegen in localStorage. Nichts wird hochgeladen, niemand muss sich anmelden.
- Gefühl vor Optik: Verschmelzen staucht 80 ms, Karten federn leicht, Tastatur und Finger funktionieren beide.

## Fehlt noch

Sound. Die WebAudio-Haken sind da, aber die Version, die nicht nervt, habe ich noch nicht gefunden.
