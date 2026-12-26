# Ansagen erzeugen

`src/voice/*.mp3` enthält alle Ansagen außer dem Namen des Kindes. Zum Spielen und Bauen ist hier nichts nötig, nur für neue Wörter.

1. Wort und Lautschrift in `lautschrift.json` eintragen. Erlaubt sind die Zeichen aus `phonemes.txt` der Stimme, `#` trennt Wörter. Klingt ein kurzes Wort undeutlich, hilft oft das zweite Modell (`"glow-speak"`, eigene `phonemes.txt`). `"im Satz"` prüft das Wort zusätzlich als letztes Wort eines Satzes.
2. Stimme und Spracherkennung holen. Beides liegt in öffentlichen Docker-Images:
   - `synesthesiam/opentts:de`, Ordner `/home/opentts/app/voices`
   - `alphacep/kaldi-de:latest`, Ordner `/opt/vosk-model-de/model`
3. `pip install onnxruntime numpy vosk` und `ffmpeg` mit MP3 installieren.
4. `python scripts/voice/sprechen.py <voices> <model> [Wort ...]` aufrufen. Ohne Wörter entstehen alle neu.

Das Skript erzeugt von jedem Wort mindestens 18 Fassungen und behält nur eine, die die Spracherkennung richtig versteht.

## Laute

Vor „wie Maus“ steht der Laut aus `laute.json`. `aus` ist eine Silbe, in der er rein vorkommt, `von` und `bis` sind seine Bilder im Mel-Spektrogramm (je 11,6 ms), `lang` dehnt ihn auf so viele Bilder. `wie` ist die Lautschrift des Anlautworts. Neu erzeugen: `... sprechen.py <voices> <model> M`.

Die Spracherkennung prüft hier nur „wie Maus“, denn einzelne Laute versteht sie nicht. Die Laute wurden einmal geprüft, indem sie direkt vor einen Wortrest gesetzt wurden: „t“ vor „isch“ muss „Tisch“ ergeben.

## Herkunft

- Stimme: Thorsten Müller, [Thorsten-Voice](https://github.com/thorstenMueller/Thorsten-Voice), CC0. Modelle aus [Larynx](https://github.com/rhasspy/larynx) (MIT) und [glow-speak](https://github.com/rhasspy/glow-speak) (Stimmmodell CC0; der Programmcode, GPL, wird nicht verwendet).
- Vocoder: [HiFi-GAN](https://github.com/jik876/hifi-gan), MIT.
