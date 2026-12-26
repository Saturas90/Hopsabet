# Entscheidungen

Kurz notiert: was entschieden wurde und warum.

## Name

- **Das Spiel heißt „Hopsabet“.** Im Auftrag stand zuerst „Anlauf“, Michael hat das am 26.12.2026 korrigiert.

## Werkzeuge

- **TypeScript 6.0.3 statt 7.x.** typescript-eslint 8.77 unterstützt nur Versionen unter 6.1. Ohne typgeprüftes Linting wäre der Gewinn von 7.x kleiner als der Verlust.
- **Playwright 1.63.0.** Passt zum vorinstallierten Chromium der Entwicklungsumgebung. Alle Versionen sind ohne Bereichszeichen gepinnt (`save-exact`).
- **WebKit ist in der CI Pflicht, lokal optional.** Fehlt WebKit auf einem Rechner, überspringt die Playwright-Konfiguration das iPad-Projekt mit einer sichtbaren Warnung. In der CI (`CI=true`) wird es nie übersprungen.
- **CI und Pages sind getrennte Workflows.** Pages veröffentlicht nur Stände mit grüner CI und prüft danach die echte Adresse mit einem Browser.
- **Content-Security-Policy im HTML.** Der Browser selbst verbietet damit jeden Aufruf fremder Server.
