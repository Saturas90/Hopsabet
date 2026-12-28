# Entscheidungen

Kurz notiert: was entschieden wurde und warum.

## Name

- **Das Spiel heißt „Hopsabet“.** Im Auftrag stand zuerst „Anlauf“, das wurde am 26.12.2026 korrigiert.

## Werkzeuge

- **TypeScript 6.0.3 statt 7.x.** typescript-eslint 8.77 unterstützt nur Versionen unter 6.1. Ohne typgeprüftes Linting wäre der Gewinn von 7.x kleiner als der Verlust.
- **Playwright 1.63.0.** Passt zum vorinstallierten Chromium der Entwicklungsumgebung. Alle Versionen sind ohne Bereichszeichen gepinnt (`save-exact`).
- **WebKit ist in der CI Pflicht, lokal optional.** Fehlt WebKit auf einem Rechner, überspringt die Playwright-Konfiguration das iPad-Projekt mit einer sichtbaren Warnung. In der CI (`CI=true`) wird es nie übersprungen.
- **CI und Pages sind getrennte Workflows.** Pages veröffentlicht nur Stände mit grüner CI und prüft danach die echte Adresse mit einem Browser.
- **Content-Security-Policy im HTML.** Der Browser selbst verbietet damit jeden Aufruf fremder Server.

## Spielregeln im Kern

- **Zeit und Ort sind dasselbe.** Die Figur läuft immer 4 Weltpunkte pro Tick. Der Solver kann dadurch vollständig suchen statt zu raten.
- **Strenge Lesart des Zeitfensters.** Nach jedem Tipp in einem Fenster muss auch der Rest noch mit Fenstern von mindestens 18 Ticks lösbar sein, nicht nur nach dem besten Tipp.
- **„Im selben Zustand“ gilt für den Lösungsweg.** Tippt das Kind im letzten Augenblick, fliegt die Figur ohne Ruck ins nächste Segment, statt dass Tipps am Segmentende verpuffen. Der flache Anfang (240 Punkte, ein Sprung ist 220 weit) fängt das auf. Der Solver prüft jedes Segment aus allen fliegenden Anfangszuständen mit.
- **Stolpern über Steine zählt wie ein Sturz.** So gibt es nur eine Regel: zurück an den Segmentanfang.
- **Nach einem Sturz ist auch der Buchstabe dieses Segments wieder offen.** Im Generator kommt der Buchstabe immer nach dem letzten Hindernis, der Fall tritt also nur in fremden Leveln auf.
- **Falsche Buchstaben ändern die Flugbahn nicht.** Sie federn selbst weg. Ein Fehler kostet nichts außer der Gelegenheit, ist aber deutlich zu merken: zwei tiefe Töne, rotes Kreuz, die Figur schüttelt sich, Android vibriert.
- **Richtig und falsch hängen so weit auseinander, dass man eines davon wählt.** Der Solver verlangt einen Weg, der keinen falschen Buchstaben berührt, und falsche haben eine kleinere Trefferfläche. Ist der richtige gesammelt, verschwinden die falschen.
- **Ähnliche Buchstaben (O/Q, M/N, E/F ...) stehen nie als richtig und falsch nebeneinander.**
- **Die leichte Fassung ist immer gleich:** flacher Boden, ein niedriger Buchstabe, Tipp-Hinweis.
- **Der allererste Sprung in Level 1 zeigt den Tipp-Hinweis sofort.** Das Kind kann keine Anleitung lesen.
- **Namen:** ß bleibt ß, andere Akzente fallen weg (É wird E), Leerzeichen und Bindestriche auch. Höchstens 16 Buchstaben.

## Welten

- **„Züge“ ist eine zweite Welt neben dem Weltraum, kein Ersatz.** Die Level und der Spielstand vom Weltraum bleiben, wie sie waren. Jede Welt hat ihren eigenen Fortschritt, ihr erstes Level ist immer offen.
- **Eine Bildkarte pro Welt auf dem Startbild ersetzt den Startknopf.** So wählt das Kind ohne Lesen und ohne zusätzlichen Schritt.
- **Elf Zug-Wörter plus Name, also zwölf Level wie im Weltraum.** Die Schwierigkeit steigt genauso. (Inzwischen sind es mehr, siehe „Stufen“.)
- **Wortwahl:** nur Wörter, deren Buchstaben alle ein Anlautbild haben, und möglichst so geschrieben, wie man sie spricht. Deshalb LOK statt LOKOMOTIVE (V) und keine BRÜCKE oder SCHIENE (C).
- **Figur: Pfiff**, eine kleine lila Dampflok. Frei erfunden, und bewusst nicht blau, grün oder rot wie bekannte Lok-Figuren.
- **Waggons sind Plattformen.** Sie stehen auf dem Nebengleis: Die Lok fährt davor vorbei oder springt aufs Dach. Die Regeln im Kern sind dieselben.
- **„Flugzeuge“ ist die dritte Welt**, im selben Umfang und mit eigenem Fortschritt.
- **Wortwahl bei den Flugzeugen:** wieder nur Buchstaben mit Anlautbild und Wörter, die man schreibt, wie man sie spricht. Deshalb kein JET (klingt wie „Dschet“), kein HUBSCHRAUBER und kein COCKPIT (C). BUS ist der Flughafenbus, WIND der Windsack, TREPPE die Fluggasttreppe.
- **Figur: Surri**, ein kleines türkises Propellerflugzeug mit gelben Flügeln. Frei erfunden, und bewusst nicht rot-weiß oder orange wie bekannte Flugzeug-Figuren.
- **Morgenhimmel statt Tageslicht**, damit sich die Flugzeug-Welt auf den ersten Blick von der Zug-Welt unterscheidet.
- **Wolken sind Plattformen.** Sie haben eine Umrisslinie, die Wolken am Himmel nicht. So ist klar, worauf man landen kann.
- **Das Namenslevel sieht in jeder Welt anders aus**, gebaut wird es weiter auf dem Gerät.

## Stufen

- **18 Level pro Welt in drei Stufen zu je sechs**, dazu der Name. Die elf Wörter von vorher sind einsortiert, sieben neue kommen pro Welt dazu. Geschaffte Level bleiben geschafft, denn der Spielstand merkt sich Wörter und keine Nummern.
- **Der Unterschied ist spielerisch klar:** Einfach hat keine falschen Buchstaben, Mittel hat welche, Schwer hat längere Wörter und mehrere Hindernisse hintereinander. Vorher kamen falsche Buchstaben ab Level 4, jetzt ab Level 7.
- **Das erste Level jeder Stufe ist immer offen.** Sonst wäre die Wahl der Schwierigkeit nur zu sehen, aber nicht zu benutzen. Innerhalb einer Stufe geht es der Reihe nach.
- **Das Namenslevel ist offen, sobald ein Name eingetragen ist.** Hinter 18 Leveln käme es zu spät.
- **Jede Stufe hat ein Schild mit Farbe, Treppe und Wort.** Die Treppe mit einer, zwei oder drei Stufen versteht auch, wer noch nicht liest.
- **Hervorgehoben wird das nächste Level der Stufe, in der zuletzt gespielt wurde**, nicht das erste offene der ganzen Welt.
- **Neue Wörter:** wieder nur Buchstaben mit Anlautbild. KOHLE, BAHNHOF, UHR und DROHNE haben ein stummes H. Das ist eine Ausnahme von „schreiben, wie man spricht“, dafür kennt und erkennt das Kind sie. Kein ALIEN, STERN, TOWER oder SCHAFFNER.

## Darstellung und Ton

- **Menüs und Leiste sind HTML, nur die Spielwelt ist Phaser.** Safe Areas, große Tippflächen und Vorlesehilfen funktionieren in HTML von selbst.
- **Eigene Druckbuchstaben aus Strichen (`src/art/glyphs.ts`) statt einer Schriftart.** So sehen sie auf jedem Gerät gleich aus und haben runde Schulformen.
- **Figur: Lumi**, ein kleines rundes, oranges Wesen im Glashelm. Frei erfunden.
- **Richtige und falsche Buchstaben sehen gleich aus.** Nur die Form des Buchstabens entscheidet.
- **Sternenstaub zeigt die Flugbahn nur, wo es keine falschen Buchstaben gibt.** Sonst würde er die Lösung verraten.
- **In der Zug-Welt pfeift am Ende die Lok, in der Flugzeug-Welt klingt der Flughafen-Gong**, statt der Fanfare und nicht zusätzlich. So klingt nie zweierlei gleichzeitig.
- **Keine Hintergrundmusik.** Die Laute sollen gut zu hören sein.
- **Angesagt wird der Laut mit seinem Wort („Mmm wie Maus“), nicht der Buchstabenname („Em wie Maus“).** So passt es zum Lesenlernen nach Lauten. Dehnbare Laute werden etwa 0,35 Sekunden gehalten, P, T und K kommen ohne Vokal dahinter, B, D und G mit einem leisen „e“ wie am Ende von „Liebe“, weil sie ohne Vokal abgehackt klingen. S ist weich wie in Sonne.
- **Der Buchstabe wird nur am Segmentanfang angesagt („das suchst du“).** Beim Einsammeln kommt allein der Erfolgston. Anfangs wurde die Ansage dabei wiederholt, das hat beim Spielen verwirrt.
- **Die Ansagen sind mitgelieferte Tondateien, nicht mehr die Sprachausgabe des Geräts.** Auf Apple-Geräten blieb sie stumm, obwohl die Effekte zu hören waren. Die Dateien klingen überall gleich und laufen über denselben Ausgang wie die Effekte. Es spricht eine Frauenstimme (Supertonic 3, Stimme F2), erzeugt mit `scripts/voice`. Die Spracherkennung versteht sie besser als die Männerstimme davor und als sieben andere freie Frauenstimmen. Sie prüft auch jede Datei. Die Lizenz des Modells verlangt den Hinweis, dass die Stimme computergeneriert ist, er steht im Elternbereich.
- **Den Namen des Kindes spricht das Gerät,** weil er nie ins Repository darf. Dafür kommen nur Stimmen infrage, die auf dem Gerät liegen, am liebsten weibliche. Netzstimmen, etwa „Google Deutsch“ in Chrome am PC, schicken den Text an fremde Server.
- **Zu jedem Buchstaben gibt es drei bis fünf Anlautwörter, die sich zufällig abwechseln** (Ä, Ö und Ü: zwei). Alle Wörter kommen dran, bevor sich eines wiederholt, und nie eines zweimal nacheinander. Das Bild zum Anhören zeigt immer das angesagte Wort. Nach einem Fehlversuch bleibt das Wort gleich, denn das Kind sucht noch denselben Buchstaben. Das Wort des Levels kommt nicht vor, sonst wäre es verraten. Gibt es eine eigene Aufnahme, bleibt es beim ersten Wort, neben dem sie im Elternbereich steht.
- **Anlautwörter mit kurzem und langem Vokal sind nur bei A und Ä gemischt** (Affe, Ameise). Bei E, I, O, U, Ö und Ü klingt jedes Wort am Anfang wie der lange Laut, der auch angesagt wird. Deshalb kein ENTE und kein INSEL. Wörter mit Au, Ei, Sch, St und Sp am Anfang fallen weg, weil sie anders klingen.
- **Hochformat und Querformat funktionieren beide.** Ein Hinweis „bitte drehen“ wäre für das Kind nicht verständlich.
- **Level werden innerhalb ihrer Stufe der Reihe nach frei.** Im Elternbereich lassen sich alle auf einmal freischalten.

## App, Offline und Tests

- **Eigener kleiner Service Worker (`scripts/pwa-plugin.ts`) statt einer Bibliothek.** Er legt beim ersten Besuch alle Dateien ab und liefert sie danach immer aus dem Speicher. Eine neue Version erscheint beim übernächsten Start.
- **Der Build bricht ab, wenn alles zusammen größer als 5 MB ist.**
- **Der Name wird nur auf dem Gerät gespeichert**, und die Namenslevel werden dort im Browser erzeugt. Tests benutzen erfundene Namen.
- **Der Test-Zugang (`?test=1`) steuert nur Bot, Zeitraffer und Standbild.** Er geht über denselben Weg wie ein Tipp. Ein eigener Test spielt zusätzlich mit echten Tipps auf den Bildschirm.
- **Die Browsertests laufen im Zeitraffer.** Jeder Tick wird gerechnet, nur gezeichnet wird seltener. Sonst dauert ein Durchlauf ohne Grafikkarte zu lange.
- **Die CI verteilt `npm run verify` auf mehrere Jobs.** In einem einzigen Job brauchten beide Browser zusammen über eine halbe Stunde.
- **Aufnahme in WebKit wird mit einem nachgebildeten MediaRecorder getestet.** Das WebKit von Playwright hat unter Linux weder Mikrofon noch MediaRecorder. Formatwahl, Speichern, Laden und Abspielen laufen dort echt, die Aufnahme selbst nur in Chromium. Das echte iPad-Mikrofon muss ein Mensch prüfen.
