# Levelformat (Version 1)

Ein Level ist eine JSON-Datei in `src/levels/<welt>/`, also `weltraum`, `zuege` oder `flugzeuge`. Der Dateiname beginnt mit einer Nummer, sie bestimmt die Reihenfolge (`01-mama.json`). Das Spiel liest jede Datei mit `parseLevel()` aus `src/core/level.ts`. Ein externer Generator braucht nur dieses Format zu schreiben.

## Beispiel

```json
{
  "format": "hopsabet-level",
  "version": 1,
  "id": "oma",
  "word": "OMA",
  "segments": [
    {
      "letter": "O",
      "normal": {
        "length": 1120,
        "gaps": [{ "x": 400, "w": 96 }],
        "stones": [],
        "platforms": [],
        "target": { "x": 780, "y": 34 },
        "decoys": [{ "letter": "M", "x": 780, "y": 160 }]
      }
    },
    { "letter": "M", "normal": { "length": 920, "target": { "x": 560, "y": 130 } } },
    { "letter": "A", "normal": { "length": 920, "target": { "x": 560, "y": 130 } } }
  ]
}
```

## Maße

- Alle Zahlen sind ganz. Eine Einheit ist ein Weltpunkt.
- `x` zählt ab dem Segmentanfang nach rechts, `y` ab dem Boden nach oben.
- Die Figur läuft 4 Weltpunkte pro Tick, das sind 240 pro Sekunde. Sie ist 36 breit und 60 hoch.
- Ein Sprung dauert 55 Ticks (rund 0,9 s), ist 128 hoch und auf flachem Boden 220 weit.
- Der richtige Buchstabe trifft in einem Quadrat von 56 × 56 um seinen Mittelpunkt, ein falscher nur in einem von 20 × 20. Wer ihn bloß streift, hat ihn nicht gewählt.

## Felder

| Feld | Bedeutung |
| --- | --- |
| `format`, `version` | Immer `"hopsabet-level"` und `1`. |
| `id` | Kennung aus `a-z`, `0-9` und Bindestrich, höchstens 40 Zeichen. Unter ihr wird der Fortschritt gespeichert, deshalb darf sie in keiner anderen Welt vorkommen. |
| `word` | 1 bis 16 Buchstaben aus `A-Z`, `Ä`, `Ö`, `Ü`, `ß`. |
| `segments` | Genau ein Segment pro Buchstabe, in der Reihenfolge des Worts. |
| `segments[].letter` | Der Buchstabe dieses Segments. |
| `segments[].normal` | Die normale Fassung. |
| `segments[].easy` | Die leichte Fassung nach zwei Fehlversuchen. Fehlt sie, nimmt das Spiel eine eingebaute: flacher Boden, ein niedriger Buchstabe, Tipp-Hinweis. |

Felder einer Fassung (`normal` und `easy`):

| Feld | Pflicht | Bedeutung |
| --- | --- | --- |
| `length` | ja | Länge des Segments, 480 bis 6000, durch 4 teilbar. |
| `target` | ja | Mittelpunkt des richtigen Buchstabens: `{ "x", "y" }`. |
| `gaps` | nein | Löcher: `{ "x", "w" }` mit linkem Rand und Breite. |
| `stones` | nein | Steine: `{ "x" }`, die Mitte. Sie sind 28 breit und 28 hoch. |
| `platforms` | nein | Plattformen: `{ "x", "w", "y" }`, `y` ist die Oberkante. Von unten durchlässig. |
| `decoys` | nein | Falsche Buchstaben: `{ "letter", "x", "y" }`. |
| `hint` | nein | `true` zeigt die tippende Hand. |

## Regeln

`parseLevel()` lehnt eine Datei ab, wenn eine dieser Regeln verletzt ist. Die Meldung nennt die Stelle.

1. Die ersten und die letzten 240 Punkte jedes Segments sind flach und leer.
2. Steine liegen nicht über Löchern, und zwischen zwei Löchern bleiben mindestens 28 Punkte Boden.
3. Ein falscher Buchstabe ist nie der richtige und liegt nie auf derselben Höhe wie der richtige.

`checkLevel()` aus `src/core/solver.ts` prüft danach, ob das Level fair ist:

4. Jede Fassung ist lösbar, und die Figur steht am Ende wieder auf dem Boden.
5. Jeder nötige Sprung hat ein zusammenhängendes Zeitfenster von mindestens 18 Ticks (300 ms). Nach jedem Tipp in diesem Fenster bleibt auch der Rest so lösbar.
6. Auf diesem Weg berührt die Figur keinen falschen Buchstaben, bevor sie den richtigen hat. Mit rund 125 Punkten Abstand in der Höhe geht das bequem.
7. Das gilt auch, wenn die Figur springend aus dem vorigen Segment ankommt.

## Eigene Level prüfen

Datei nach `src/levels/<welt>/` legen und `npm test` ausführen. Die Tests prüfen jede Datei in diesen Ordnern. `tests/unit/generator.test.ts` erwartet dabei pro Welt die elf Wörter aus `src/core/catalog.ts`. Wer die Wortliste ändert, ändert sie dort mit.

`npm run levels` schreibt alle mitgelieferten Level neu. Eigene Änderungen an diesen Dateien gehen dabei verloren.
