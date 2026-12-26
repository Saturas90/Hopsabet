import { ANLAUTE } from '../../art/pictures';
import type { AudioEngine } from './engine';
import type { Recording, RecordingStore } from './recordings';
import type { Speech } from './speech';

/** Was zuletzt zu hören war, für den Test-Zugang. */
export interface Spoken {
  readonly source: 'recording' | 'speech' | 'none';
  readonly text: string;
}

/** Entscheidet, was für einen Buchstaben zu hören ist: eigene Aufnahme vor Anlautwort vor Stille. */
export class Voice {
  private readonly recordings = new Map<string, Recording>();
  private readonly buffers = new Map<string, AudioBuffer>();
  private playing: AudioBufferSourceNode | null = null;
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
    this.buffers.delete(recording.letter);
  }

  async deleteRecording(letter: string): Promise<void> {
    await this.store.delete(letter);
    this.recordings.delete(letter);
    this.buffers.delete(letter);
  }

  /** Spielt den Laut des Buchstabens, sonst das Anlautwort, nie den Buchstabennamen. */
  async sayLetter(letter: string): Promise<void> {
    this.stop();
    if (this.recordings.has(letter) && (await this.playRecording(letter))) return;
    const word = ANLAUTE[letter]?.word;
    if (word) this.sayText(word);
    else this.note({ source: 'none', text: '' });
  }

  sayText(text: string): void {
    this.stop();
    this.note({ source: 'speech', text });
    this.speech.say(text);
  }

  stop(): void {
    this.speech.stop();
    try {
      this.playing?.stop();
    } catch {
      // War schon zu Ende.
    }
    this.playing = null;
  }

  private async playRecording(letter: string): Promise<boolean> {
    const out = this.engine.output;
    const recording = this.recordings.get(letter);
    if (!out || !recording) return false;
    try {
      let buffer = this.buffers.get(letter);
      if (!buffer) {
        // decodeAudioData leert den übergebenen Speicher, deshalb eine Kopie.
        buffer = await out.context.decodeAudioData(recording.data.slice(0));
        this.buffers.set(letter, buffer);
      }
      const source = out.context.createBufferSource();
      source.buffer = buffer;
      source.connect(out.master);
      source.start();
      this.playing = source;
      this.note({ source: 'recording', text: letter });
      return true;
    } catch {
      return false;
    }
  }

  private note(spoken: Spoken): void {
    this.log.push(spoken);
    if (this.log.length > 50) this.log.shift();
  }
}
