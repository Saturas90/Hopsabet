/** Pause nach dem Abbrechen: Safari verschluckt sonst, was direkt danach gesprochen wird. */
const AFTER_CANCEL_MS = 80;

/** Männliche deutsche Stimmen von Apple und Windows. Wie sie heißen, ist das Einzige, was der Browser verrät. */
const MALE = /\b(martin|markus|viktor|yannick|stefan|conrad|killian)\b/i;

/**
 * Sprachausgabe mit einer deutschen Stimme, die auf dem Gerät selbst liegt.
 * Netzstimmen würden den Text an fremde Server schicken und scheiden aus.
 */
export class Speech {
  private voice: SpeechSynthesisVoice | null = null;
  private unlocked = false;
  private timer = 0;
  /** Safari bricht ab, wenn das Objekt während des Sprechens aufgeräumt wird. */
  private current: SpeechSynthesisUtterance | null = null;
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
    if (!this.synth) return;
    // Manche Browser melden erst eine Stimme und später eine bessere.
    this.voice = pickVoice(this.synth.getVoices()) ?? this.voice;
  }

  /**
   * Gibt die Sprachausgabe auf iPad und iPhone frei. Das geht nur mitten in einer
   * Geste, die der Browser als Bedienung zählt: am Ende einer Berührung oder bei
   * einer Taste, noch nicht beim Aufsetzen des Fingers.
   */
  unlock(): void {
    if (this.unlocked || !this.synth || !this.available) return;
    this.unlocked = true;
    // Kein Leerzeichen: Darauf wartet Safari ewig, und alles Weitere bleibt stumm.
    const silent = this.utter('a');
    silent.volume = 0;
    silent.rate = 2;
    this.speakNow(silent);
  }

  say(text: string): void {
    this.findVoice();
    if (this.muted || !this.synth || !this.voice) return;
    const busy = this.stop();
    const utterance = this.utter(text);
    utterance.rate = 0.85;
    // Gibt es keine männliche Stimme, spricht die vorhandene wenigstens tiefer.
    utterance.pitch = MALE.test(this.voice.name) ? 1 : 0.8;
    if (busy) this.timer = window.setTimeout(() => this.speakNow(utterance), AFTER_CANCEL_MS);
    else this.speakNow(utterance);
  }

  /** Ergibt true, wenn gerade etwas abgebrochen wurde. */
  stop(): boolean {
    window.clearTimeout(this.timer);
    try {
      if (this.synth && (this.synth.speaking || this.synth.pending)) {
        this.synth.cancel();
        return true;
      }
    } catch {
      // Nichts zu stoppen.
    }
    return false;
  }

  private utter(text: string): SpeechSynthesisUtterance {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'de-DE';
    utterance.voice = this.voice;
    return utterance;
  }

  private speakNow(utterance: SpeechSynthesisUtterance): void {
    this.current = utterance;
    utterance.onend = () => {
      if (this.current === utterance) this.current = null;
    };
    try {
      this.synth?.speak(utterance);
    } catch {
      // Ohne Stimme geht das Spiel stumm weiter.
    }
  }
}

type VoiceInfo = Pick<SpeechSynthesisVoice, 'lang' | 'localService' | 'default' | 'name' | 'voiceURI'>;

/** Beste lokale deutsche Stimme: erst männlich, dann de-DE, dann jede andere deutsche. */
export function pickVoice<T extends VoiceInfo>(voices: readonly T[]): T | null {
  // Apples Stimmen liegen immer auf dem Gerät, auch wenn Safari das nicht bei allen angibt.
  const german = voices.filter((v) => (v.localService || v.voiceURI.startsWith('com.apple.')) && /^de([-_]|$)/i.test(v.lang));
  const exact = german.filter((v) => /^de[-_]DE$/i.test(v.lang));
  return german.find((v) => MALE.test(v.name)) ?? exact.find((v) => v.default) ?? exact[0] ?? german[0] ?? null;
}
