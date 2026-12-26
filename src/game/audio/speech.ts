/**
 * Sprachausgabe mit einer deutschen Stimme, die auf dem Gerät selbst liegt.
 * Netzstimmen würden den Text an fremde Server schicken und scheiden aus.
 */
export class Speech {
  private voice: SpeechSynthesisVoice | null = null;
  private unlocked = false;
  muted = false;

  constructor(private readonly synth: SpeechSynthesis | null = 'speechSynthesis' in window ? window.speechSynthesis : null) {
    this.findVoice();
    // Viele Browser liefern die Stimmenliste erst später.
    if (this.synth && 'addEventListener' in this.synth) this.synth.addEventListener('voiceschanged', () => this.findVoice());
  }

  get available(): boolean {
    this.findVoice();
    return this.voice !== null;
  }

  private findVoice(): void {
    if (!this.synth || this.voice) return;
    this.voice = pickVoice(this.synth.getVoices());
  }

  /** Bei der ersten Berührung rufen: iPads geben die Sprachausgabe erst dann frei. */
  unlock(): void {
    if (this.unlocked || !this.available) return;
    this.unlocked = true;
    const silent = new SpeechSynthesisUtterance(' ');
    silent.volume = 0;
    this.speakNow(silent);
  }

  say(text: string): void {
    this.findVoice();
    if (this.muted || !this.synth || !this.voice) return;
    this.stop();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.85;
    utterance.pitch = 1.05;
    this.speakNow(utterance);
  }

  stop(): void {
    try {
      if (this.synth && (this.synth.speaking || this.synth.pending)) this.synth.cancel();
    } catch {
      // Nichts zu stoppen.
    }
  }

  private speakNow(utterance: SpeechSynthesisUtterance): void {
    utterance.lang = 'de-DE';
    utterance.voice = this.voice;
    try {
      this.synth?.speak(utterance);
    } catch {
      // Ohne Stimme geht das Spiel stumm weiter.
    }
  }
}

/** Beste lokale deutsche Stimme: erst de-DE, dann jede andere deutsche. */
export function pickVoice<T extends Pick<SpeechSynthesisVoice, 'lang' | 'localService' | 'default'>>(voices: readonly T[]): T | null {
  const german = voices.filter((v) => v.localService && /^de([-_]|$)/i.test(v.lang));
  const exact = german.filter((v) => /^de[-_]DE$/i.test(v.lang));
  return exact.find((v) => v.default) ?? exact[0] ?? german[0] ?? null;
}
