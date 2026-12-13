---
title: Grain · Korn
summary: Ein Satz im Code erzeugter Papiertstrukturen: Rauschen, Halbton und Übereinanderdruck — die besondere Unsauberkeit von Gedrucktem.
category: Bildexperiment
year: 2023
role: Generativer Algorithmus, Ausgabe, Palette
order: 4
cover: /assets/img/works/grain.jpg
stack: [Python, Pillow]
link: GitHub | https://github.com/
---
## Warum

Digitales Design hat ein chronisches Problem: Es ist zu sauber. Flächenfarbe verschmiert nie, Verläufe verlaufen nicht, Kanten bleiben messerscharf. Es sieht nach Plastik aus.

Druck ist anders. Farbe läuft aus, Korn klumpt, zwei Farben ergeben einen schmutzigen dritten Ton. Genau diese Unsauberkeit wollte ich — und zwar **gerechnet**, nicht als Filter darübergelegt.

## Wie

Der ganze Algorithmus sind drei Schichten, und gestapelt wirken sie überraschend überzeugend:

1. **Grundrauschen.** Fraktales Rauschen — drei Perlin-Oktaven — als Papierfaser.
2. **Halbton.** Helligkeit wird zur Punktdichte, aber jeder Punkt bekommt einen zufälligen Versatz. Ein mechanisches Raster verrät sofort, dass es digital ist.
3. **Übereinanderdruck.** Zwei Farben multiplizieren sich, an der Grenze wird etwas dritte Farbe beigemischt — so wie Farbe Farbe frisst.

Ergebnis ist ein PNG mit 3.000 × 2.000 oder ein SVG, in dem Halbtonpunkte zu Vektorkreisen werden und Plakatgröße überstehen.

## Danach

Alle Titelbilder dieser Website stammen aus Grain — auch das, das Sie gerade ansehen. Angefangen als Hintergrund für mich selbst, wurde daraus eine kleine Werkzeugkette.

Die nützlichste Erkenntnis: **Zufall braucht Richtung, nicht Freiheit.** Die erste Version war völlig zufällig und ergab Rauschen. Erst mit 42 Paletten und drei Oktaven wirkte es gestaltet. Je mehr Einschränkung, desto mehr sieht es aus, als hätte jemand es ernst gemeint.
