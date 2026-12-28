# Hopsabet

Ein Lern-Jump-'n'-Run für Kinder, die noch nicht lesen können. Die Figur läuft von selbst, ein Tipp lässt sie springen. In jedem Level sammelt sie ein Wort Buchstabe für Buchstabe ein.

**Spielen: https://saturas90.github.io/Hopsabet/**

Auf dem Startbild wählt das Kind mit einer Bildkarte seine Welt. Jede hat 18 Level in drei Stufen, danach den Namen des Kindes als eigenes Level, und ihren eigenen Fortschritt:

| | Weltraum mit Lumi | Züge mit der Lok Pfiff | Flugzeuge mit dem Propellerflugzeug Surri |
| --- | --- | --- | --- |
| **Einfach** | MAMA, OMA, OPA, UFO, PAPA, LAMA | LOK, ZUG, RAD, UHR, HUPE, KRAN | BUS, TÜR, WIND, HELM, BERG, MÖWE |
| **Mittel** | LILA, MOND, NASE, ROSE, ESEL, SONNE | AMPEL, WAGEN, KISTE, KOHLE, KARTE, MÜTZE | WOLKE, PILOT, MOTOR, RADAR, INSEL, ADLER |
| **Schwer** | KOMET, TOMATE, SALAMI, PLANET, RAKETE, ROBOTER | TUNNEL, KOFFER, SIGNAL, LATERNE, BAHNHOF, GÜTERZUG | FLÜGEL, DROHNE, TREPPE, TURBINE, FLUGZEUG, PROPELLER |

In „Einfach“ gibt es nur richtige Buchstaben, ab „Mittel“ hängen auch falsche in der Luft, „Schwer“ hat längere Wörter und mehr Hindernisse. Das erste Level jeder Stufe ist immer offen, die übrigen werden der Reihe nach frei.

Kein Game Over, keine Leben, keine Zeit. Kein Konto, keine Werbung, kein Tracking.

## Auf dem Gerät installieren

Einmal mit Internet öffnen und installieren, danach läuft das Spiel auch offline.

**iPad**
1. Die Adresse oben in **Safari** öffnen.
2. Auf *Teilen* tippen (Quadrat mit Pfeil), dann auf *Zum Home-Bildschirm*.
3. Hopsabet ab jetzt über das neue Symbol starten und einmal mit Internet öffnen.

**Android**
1. Die Adresse in **Chrome** öffnen.
2. Im Menü (drei Punkte) *App installieren* oder *Zum Startbildschirm hinzufügen* wählen.

**PC:** Adresse im Browser öffnen. Gesprungen wird mit Leertaste oder Mausklick, Escape macht Pause.

Auf dem iPad haben Safari und das Symbol auf dem Home-Bildschirm getrennte Speicher. Name und Aufnahmen deshalb erst **nach** dem Installieren in der App eingeben. Safari löscht außerdem Daten von Webseiten, die länger nicht besucht wurden. Mit dem Symbol auf dem Home-Bildschirm passiert das nicht so leicht.

## Elternbereich

Auf dem Startbild den Knopf mit den zwei Figuren oben rechts **drei Sekunden gedrückt halten**.

- **Name des Kindes:** wird in jeder Welt zum letzten Level und ist sofort offen. Möglich sind A bis Z, Ä, Ö, Ü und ß, höchstens 16 Buchstaben.
- **Eigene Laute aufnehmen:** Mikrofon antippen, den Laut sprechen („mmm“, nicht „Em“), noch einmal antippen. Die Aufnahme ersetzt die Sprachausgabe für diesen Buchstaben, der Papierkorb löscht sie wieder.
- **Alle Level freischalten** oder den **Fortschritt zurücksetzen**.

Name, Fortschritt und Aufnahmen bleiben auf dem Gerät und werden nirgendwohin geschickt. Werden im Browser die Webseitendaten gelöscht, sind sie weg.

**Zur Stimme:** Das Spiel sagt den Laut mit seinem Anlautwort an („Mmm wie Maus“), nie den Buchstabennamen („Em“). Die Wörter wechseln zufällig: Maus, Mond, Möwe ... Die Ansagen spricht eine computergenerierte Frauenstimme. Sie werden mitgeliefert und brauchen keine Stimme auf dem Gerät. Nur den Namen des Kindes spricht das Gerät selbst, und zwar mit einer deutschen Stimme, die darauf installiert ist. Fehlt sie, steht im Elternbereich ein Hinweis. Das Spiel funktioniert auch ganz ohne Ton.

## Entwickeln

Node 22 oder neuer.

```sh
npm ci
npm run dev        # Entwicklung
npm run build      # fertige App in dist/
npm run preview    # gebaute App auf http://localhost:4173/Hopsabet/
npm run verify     # Typen, Lint, Unit, Build und Browsertests
```

Für die Browsertests braucht es einmalig `npx playwright install chromium webkit`. Fehlt WebKit, laufen lokal nur die Android-Tests, mit einer Warnung. In der CI sind beide Browser Pflicht. Die Tests legen Bildschirmfotos in `screenshots/` ab.

Jeder Push auf `main` startet die CI. Ist sie grün, veröffentlicht der Workflow *Pages* den Stand und prüft die echte Adresse in einem Browser.

| Ordner | Inhalt |
| --- | --- |
| `src/core` | Physik, Segmente, Levelgenerator, Solver und Bots. Reines TypeScript ohne Phaser |
| `src/game` | Darstellung mit Phaser, Eingabe, Ton, Aufnahme |
| `src/ui` | Menüs, Wortleiste, Elternbereich (HTML) |
| `src/art` | Druckbuchstaben, Anlautbilder, Symbole |
| `src/theme` | Aussehen der Spielwelten |
| `src/levels` | Level als JSON, ein Ordner pro Welt |
| `src/worlds.ts` | Verbindet Level und Aussehen zu Welten |

### Level ändern

Das Format steht in [docs/LEVELFORMAT.md](docs/LEVELFORMAT.md). Die Wortlisten stehen in `WORDS` in `src/core/catalog.ts`, `npm run levels` erzeugt daraus die Dateien in `src/levels/`. Welche Schwierigkeit die Level einer Stufe haben, steht dort in `STAGES`. Zu jedem Wort gehört ein Bild in `src/art/pictures.ts`, `space-pictures.ts`, `train-pictures.ts` oder `plane-pictures.ts`. `npm test` prüft, ob jedes Segment lösbar ist.

Neue Wörter brauchen eine Ansage, sonst schlägt `npm test` fehl. Wie sie entsteht, steht in [scripts/voice/README.md](scripts/voice/README.md).

### Thema wechseln oder ergänzen

Ein Thema besteht aus Farben und Zeichnungen: Figur, Boden, Himmel, Hindernisse, Plattformen und Levelbilder. Regeln und Anlautbilder bleiben gleich. Was ein Thema liefern muss, steht in `src/theme/types.ts`; fehlt etwas, meldet es `npm run typecheck`.

**Aussehen einer Welt ändern:** Farben und Zeichnungen in `src/theme/space/`, `src/theme/trains/` oder `src/theme/planes/` anpassen.

**Neue Welt hinzufügen:**

1. Einen Ordner aus `src/theme/` kopieren, zum Beispiel nach `src/theme/ocean/`, und anpassen.
2. In `src/core/catalog.ts` 18 Wörter (sechs pro Stufe) unter einer neuen Kennung in `WORDS` eintragen, dazu eine Kennung für das Namenslevel.
3. Wortbilder zeichnen, dann `npm run levels` ausführen.
4. Die Welt in `src/worlds.ts` anhängen. Das Startbild zeigt dann eine weitere Karte, und alle Karten werden so klein, dass sie nebeneinander passen (im Hochformat untereinander).

Die erste Welt in `src/worlds.ts` gibt Startbild und Elternbereich die Farben. `npm run icons` erzeugt die App-Symbole aus dem Weltraum-Thema neu. Die Hintergrundfarbe beim Start steht in `public/manifest.webmanifest` und `index.html`.

Entscheidungen und ihre Gründe stehen in [DECISIONS.md](DECISIONS.md), der Stand in [PROGRESS.md](PROGRESS.md).
