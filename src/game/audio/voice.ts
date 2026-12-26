import { ANLAUTE } from '../../art/pictures';
import { clipUrl } from './clips';
import type { AudioEngine } from './engine';
import type { Recording, RecordingStore } from './recordings';
import type { Speech } from './speech';

/** Nach drei Leveln schlägt die Figur eine Pause vor. */
export const BREAK_QUESTION = 'Puh! Wollen wir eine kleine Pause machen?';

/** Was zuletzt zu hören war, für den Test-Zugang. */
export interface Spoken {
  /** Eigene Aufnahme, mitgelieferte Ansage, Stimme des Geräts oder nichts. */
  readonly source: 'recording' | 'clip' | 'speech' | 'none';
  readonly text: string;
}

/**
 * Entscheidet, was zu hören ist: eigene Aufnahme vor mitgelieferter Ansage vor
 * der Stimme des Geräts. Diese spricht nur noch, was erst auf dem Gerät
 * entsteht, also den Namen des Kindes.
 */
export class Voice {
  private readonly recordings = new Map<string, Recording>();
  private readonly buffers = new Map<string, AudioBuffer>();
  private playing: AudioBufferSourceNode | null = null;
  /** Zählt jede neue Ansage und jedes Stoppen: Was zu spät geladen ist, bleibt still. */
  private turn = 0;
  readonly log: Spoken[] = [];

  constructor(
    private readonly engine: AudioEngine,
    private readonly speech: Speech,
    private readonly store: RecordingStore,
  ) {}

  async load(): Promise<void> {
    try {
      for (const recording of await this.store.all()) this.recordings.set(recording.letter, recording);
    } catch {
      // Ohne Datenbank (z. B. im privaten Modus) gibt es eben keine Aufnahmen.
    }
  }

  hasRecording(letter: string): boolean {
    return this.recordings.has(letter);
  }

  async saveRecording(recording: Recording): Promise<void> {
    await this.store.put(recording);
    this.recordings.set(recording.letter, recording);
    this.buffers.delete(recordingKey(recording.letter));
  }

  async deleteRecording(letter: string): Promise<void> {
    await this.store.delete(letter);
    this.recordings.delete(letter);
    this.buffers.delete(recordingKey(letter));
  }

  /** Lädt die Ansagen eines Levels, damit sie später ohne Verzögerung kommen. */
  prepare(word: string): void {
    const texts = [spokenWord(word), ...[...word].map((letter) => letterText(letter) ?? '')];
    for (const text of new Set(texts)) void this.clip(text).catch(() => null);
  }

  /** Spielt die eigene Aufnahme, sonst „Mmm wie Maus“. Den Buchstabennamen gibt es nie zu hören. */
  async sayLetter(letter: string): Promise<void> {
    const turn = this.begin();
    const recording = this.recordings.get(letter);
    if (recording) {
      const played = await this.play(turn, { source: 'recording', text: letter }, () =>
        // decodeAudioData leert den übergebenen Speicher, deshalb eine Kopie.
        this.decode(recordingKey(letter), () => Promise.resolve(recording.data.slice(0))),
      );
      if (played || turn !== this.turn) return;
    }
    const text = letterText(letter);
    if (!text) {
      this.note({ source: 'none', text: '' });
      return;
    }
    const played = await this.play(turn, { source: 'clip', text }, () => this.clip(text));
    if (played || turn !== this.turn) return;
    // Aus „M wie Maus“ würde die Stimme des Geräts „Em wie Maus“ machen, deshalb nur das Wort.
    await this.sayText(ANLAUTE[letter]?.word ?? '');
  }

  /** Spricht das fertige Wort eines Levels. */
  async sayWord(word: string): Promise<void> {
    await this.sayText(spokenWord(word));
  }

  async sayText(text: string): Promise<void> {
    const turn = this.begin();
    if (clipUrl(text)) {
      const played = await this.play(turn, { source: 'clip', text }, () => this.clip(text));
      if (played || turn !== this.turn) return;
    }
    this.note({ source: 'speech', text });
    this.speech.say(text);
  }

  stop(): void {
    this.begin();
  }

  private begin(): number {
    this.turn += 1;
    this.speech.stop();
    try {
      this.playing?.stop();
    } catch {
      // War schon zu Ende.
    }
    this.playing = null;
    return this.turn;
  }

  /** Ergibt false, wenn es nicht geklappt hat und etwas anderes sprechen soll. */
  private async play(turn: number, spoken: Spoken, load: () => Promise<AudioBuffer | null>): Promise<boolean> {
    try {
      const buffer = await load();
      const out = this.engine.output;
      if (!buffer || !out || turn !== this.turn) return false;
      const source = out.context.createBufferSource();
      source.buffer = buffer;
      source.connect(out.master);
      source.start();
      this.playing = source;
      this.note(spoken);
      return true;
    } catch {
      return false;
    }
  }

  private clip(text: string): Promise<AudioBuffer | null> {
    const url = clipUrl(text);
    if (!url) return Promise.resolve(null);
    return this.decode(url, async () => {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`${url}: ${response.status}`);
      return response.arrayBuffer();
    });
  }

  private async decode(key: string, load: () => Promise<ArrayBuffer>): Promise<AudioBuffer | null> {
    const known = this.buffers.get(key);
    if (known) return known;
    const out = this.engine.output;
    if (!out) return null;
    const buffer = await out.context.decodeAudioData(await load());
    this.buffers.set(key, buffer);
    return buffer;
  }

  private note(spoken: Spoken): void {
    this.log.push(spoken);
    if (this.log.length > 50) this.log.shift();
  }
}

const recordingKey = (letter: string): string => `aufnahme ${letter}`;

/** Text und Dateiname der Ansage für einen Buchstaben. Zu hören ist darin sein Laut: „Mmm wie Maus“. */
export function letterText(letter: string): string | null {
  const word = ANLAUTE[letter]?.word;
  return word ? `${letter} wie ${word}` : null;
}

/** "Mama" statt "MAMA", sonst buchstabieren manche Stimmen. */
function spokenWord(word: string): string {
  return word.charAt(0) + word.slice(1).toLowerCase();
}
