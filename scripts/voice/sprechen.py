"""Erzeugt die Ansagen in src/voice/ mit der Stimme "Thorsten". Anleitung: README.md in diesem Ordner.

Von jedem Text entstehen mehrere Fassungen. Eine Spracherkennung hört sie ab, und nur
eine Fassung, die sie richtig versteht, kommt ins Spiel. Für die Buchstaben kommt vor
"wie Maus" der gedehnte Laut aus laute.json.
"""

import itertools
import json
import re
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
import onnxruntime as ort
from vosk import KaldiRecognizer, Model, SetLogLevel

HERE = Path(__file__).parent
OUT = HERE.parent.parent / "src" / "voice"
RATE = 22050
LENGTHS = (1.1, 1.25, 1.4)  # größer = langsamer
NOISES = (0.25, 0.5, 0.667)
MAX_ROUNDS = 4
# Klingt genauso, die Spracherkennung schreibt es nur anders.
SOUNDS_LIKE = {"Rad": {"rat"}, "Lok": {"log"}}
FRAME = 256  # Abtastwerte je Bild des Mel-Spektrogramms
LAUT_LENGTH, LAUT_NOISE, LAUT_SEED = 1.5, 0.333, 1  # Dazu passen "von" und "bis" in laute.json.
LAUT_PAUSE = 0.2
WIE = {"larynx": "v iː # ", "glow-speak": "v ˈ iː # "}
MODELS = {"larynx": "larynx/de-de/thorsten-glow_tts", "glow-speak": "glow-speak/de_thorsten"}


class Voice:
    """Zwei Modelle desselben Sprechers. Kurze Wörter gelingen glow-speak besser."""

    def __init__(self, voices: Path, model: str):
        speaker = voices / MODELS[model]
        self.model = model
        lines = (speaker / "phonemes.txt").read_text(encoding="utf-8").splitlines()
        self.ids = {name: int(number) for number, name in (line.split(" ", 1) for line in lines if line)}
        self.text_to_mel = ort.InferenceSession(str(speaker / "generator.onnx"))
        self.mel_to_audio = ort.InferenceSession(str(voices / "larynx/hifi_gan/universal_large/generator.onnx"))

    def say(self, phonemes: str, length: float, noise: float, seed: int) -> np.ndarray:
        return trim(self.vocode(self.mel(phonemes, length, noise, seed)))

    def mel(self, phonemes: str, length: float, noise: float, seed: int) -> np.ndarray:
        ids = [self.ids["#"]]
        for word in phonemes.split("#"):
            ids += [self.ids[p] for p in word.split()] + [self.ids["#"]]
        if self.model == "glow-speak":
            ids = [self.ids["^"], *ids, self.ids["."], self.ids["$"]]
        else:
            ids.append(self.ids["‖"])
        ort.set_seed(seed)
        return self.text_to_mel.run(
            None,
            {
                "input": np.array([ids], np.int64),
                "input_lengths": np.array([len(ids)], np.int64),
                "scales": np.array([noise, length], np.float32),
            },
        )[0]

    def vocode(self, mel: np.ndarray) -> np.ndarray:
        # Das Modell liefert Dezibel zwischen -1 und 1, der Vocoder will natürliche Logarithmen.
        decibel = (np.clip(mel, -1, 1) + 1) * 50 - 80
        mel = np.log(np.maximum(1e-5, np.power(10.0, decibel))).astype(np.float32)
        return self.mel_to_audio.run(None, {"mel": mel})[0].squeeze()

    def laut(self, recipe: dict) -> np.ndarray:
        """Schneidet einen einzelnen Laut aus einer Silbe und dehnt ihn auf "lang" Bilder."""
        whole = self.mel(recipe["aus"], LAUT_LENGTH, LAUT_NOISE, LAUT_SEED)
        part = whole[:, :, recipe["von"] : recipe["bis"]]
        held = "lang" in recipe
        if held:
            at = np.linspace(0, part.shape[2] - 1, recipe["lang"])
            low = np.floor(at).astype(int)
            high = np.minimum(low + 1, part.shape[2] - 1)
            part = part[:, :, low] * (1 - (at - low)) + part[:, :, high] * (at - low)
        silence = np.full((1, 80, 8), whole.min(), np.float32)
        audio = self.vocode(np.concatenate([silence, part, silence], 2).astype(np.float32))
        audio = audio[7 * FRAME : -7 * FRAME].copy()
        fade_in, fade_out = (600, 1800) if held else (100, 700)
        audio[:fade_in] *= np.linspace(0, 1, fade_in)
        audio[-fade_out:] *= np.linspace(1, 0, fade_out)
        # Leise Laute wie F dürfen leiser bleiben als Vokale, aber nicht untergehen.
        reference = loudness(self.vocode(whole))
        audio *= np.clip(0.2 * loudness(audio) / reference, 0.09, 0.17) / loudness(audio)
        return audio * min(1, 0.95 / np.abs(audio).max())


def loudness(audio: np.ndarray) -> float:
    active = np.abs(audio) > np.abs(audio).max() * 0.05
    return float(np.sqrt(np.mean(audio[active] ** 2)))


def trim(audio: np.ndarray) -> np.ndarray:
    """Schneidet Stille weg, blendet weich ein und aus und gleicht die Lautstärke an."""
    level = np.convolve(np.abs(audio), np.ones(220) / 220, "same")
    loud = np.where(level > level.max() * 0.02)[0]
    audio = audio[max(0, loud[0] - 400) : loud[-1] + 1500].copy()
    audio[:200] *= np.linspace(0, 1, 200)
    audio[-1000:] *= np.linspace(1, 0, 1000)
    audio *= 0.2 / loudness(audio)
    return audio * min(1, 0.95 / np.abs(audio).max())


def listen(model: Model, audio: np.ndarray) -> tuple[str, float]:
    count = int(len(audio) * 16000 / RATE)
    samples = np.interp(np.arange(count) * RATE / 16000, np.arange(len(audio)), audio)
    samples = np.concatenate([np.zeros(4800), samples, np.zeros(8000)])
    ear = KaldiRecognizer(model, 16000)
    ear.SetWords(True)
    ear.AcceptWaveform((samples * 32767).astype("<i2").tobytes())
    heard = json.loads(ear.FinalResult())
    return heard["text"], float(np.mean([w["conf"] for w in heard.get("result", [])] or [0]))


def file_name(text: str) -> str:
    """Muss zu clipName() in src/game/audio/clips.ts passen."""
    name = text.lower()
    for umlaut, letters in {"ä": "ae", "ö": "oe", "ü": "ue", "ß": "ss"}.items():
        name = name.replace(umlaut, letters)
    return re.sub(r"[^a-z]+", "-", name).strip("-")


def save(audio: np.ndarray, path: Path) -> None:
    pcm = (audio * 32767).astype("<i2").tobytes()
    command = ["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(RATE), "-ac", "1", "-i", "-"]
    subprocess.run([*command, "-c:a", "libmp3lame", "-b:a", "48k", "-map_metadata", "-1", str(path)], input=pcm, check=True)


def best_version(voice: Voice, model: Model, pool: ThreadPoolExecutor, text: str, phonemes: str, before: np.ndarray | None):
    wanted = {" ".join(re.findall(r"[a-zäöüß]+", text.lower()))} | {t.lower() for t in SOUNDS_LIKE.get(text, set())}
    versions = []
    for round_ in range(MAX_ROUNDS):

        def attempt(recipe):
            length, noise, seed = recipe
            audio = voice.say(phonemes, length, noise, seed)
            heard, confidence = listen(model, audio)
            if before is not None and heard in wanted:
                # Seltene kurze Wörter erkennt sie allein nur unsicher. Im Satz muss das Wort stimmen.
                sentence, _ = listen(model, np.concatenate([before, np.zeros(1500), audio]))
                confidence = 1.0 + confidence if sentence.split(" ")[-1] == text.lower() else 0.0
            return {"length": length, "audio": audio, "ok": heard in wanted, "confidence": confidence}

        seeds = range(round_ * 2, round_ * 2 + 2)
        versions += pool.map(attempt, itertools.product(LENGTHS, NOISES, seeds))
        good = [v for v in versions if v["ok"]]
        good = [v for v in good if v["confidence"] > 0]
        if good and max(v["confidence"] for v in good) >= 0.85:
            break
    if not good:
        return None

    def score(version) -> float:
        # Wird ein Tempo oft verstanden, ist auch die einzelne Fassung vertrauenswürdiger.
        same = [v["ok"] for v in versions if v["length"] == version["length"]]
        return version["confidence"] + 0.5 * sum(same) / len(same) - abs(version["length"] - 1.25)

    best = max(good, key=score)
    return best, len(good), len(versions)


def main() -> None:
    voices, ears = Path(sys.argv[1]), sys.argv[2]
    only = set(sys.argv[3:])
    SetLogLevel(-1)
    ort.set_default_logger_severity(3)
    speakers, model = {name: Voice(voices, name) for name in MODELS}, Model(ears)
    OUT.mkdir(parents=True, exist_ok=True)
    words = json.loads((HERE / "lautschrift.json").read_text(encoding="utf-8"))
    letters = json.loads((HERE / "laute.json").read_text(encoding="utf-8"))
    failed = []

    def record(text: str, spoken: str, entry: str | dict, laut: np.ndarray | None = None) -> None:
        entry = {"larynx": entry} if isinstance(entry, str) else entry
        name = next(name for name in MODELS if name in entry)
        sentence = entry.get("im Satz")
        before = speakers["larynx"].say(sentence, 1.1, 0.333, 1) if sentence else None
        result = best_version(speakers[name], model, pool, spoken, entry[name], before)
        if not result:
            failed.append(text)
            print(f"{text}: NICHT VERSTANDEN", flush=True)
            return
        best, good, count = result
        audio = best["audio"]
        if laut is not None:
            audio = np.concatenate([laut, np.zeros(int(LAUT_PAUSE * RATE)), audio])
        save(audio, OUT / f"{file_name(text)}.mp3")
        print(f"{text}: {good}/{count} verstanden, Sicherheit {best['confidence']:.2f}, Tempo {best['length']}, {len(audio) / RATE:.2f} s", flush=True)

    with ThreadPoolExecutor(4) as pool:
        for text, entry in words.items():
            if not only or text in only:
                record(text, text, entry)
        for letter, recipe in letters.items():
            if not only or letter in only:
                phrase = {model_: WIE[model_] + recipe["wie"][model_] for model_ in recipe["wie"]}
                record(f"{letter} wie {recipe['Wort']}", f"wie {recipe['Wort']}", phrase, speakers["larynx"].laut(recipe))
    if failed:
        sys.exit(f"Ohne brauchbare Fassung: {', '.join(failed)}")


main()
