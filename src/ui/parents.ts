import { letterArt } from '../art/glyphs';
import { ANLAUTE } from '../art/pictures';
import { svgInline } from '../art/svg';
import { LETTERS, MAX_WORD_LENGTH, normalizeWord } from '../core/letters';
import { type ActiveRecording, recordingFormat, startRecording } from '../game/audio/recorder';
import type { Voice } from '../game/audio/voice';
import { keepStorage, type Store } from '../store';
import { el, iconButton } from './dom';

export interface ParentsOptions {
  readonly store: Store;
  readonly voice: Voice;
  readonly speechAvailable: () => boolean;
  readonly onNameChange: (name: string) => void;
  readonly onClose: () => void;
}

/** Elternbereich: Name, eigene Laute, Freischalten. Der einzige Ort mit Text. */
export class ParentsScreen {
  readonly root: HTMLElement;
  private active: { letter: string; recording: ActiveRecording } | null = null;
  private starting = false;
  private readonly status: HTMLElement;
  private readonly speechInfo: HTMLElement;
  private readonly rows = new Map<string, { record: HTMLButtonElement; play: HTMLButtonElement; remove: HTMLButtonElement }>();
  private readonly nameInput: HTMLInputElement;
  private readonly namePreview: HTMLElement;
  private readonly unlock: HTMLInputElement;

  constructor(private readonly options: ParentsOptions) {
    const { store } = options;
    this.status = el('p', { class: 'status', attrs: { role: 'status' } });
    this.speechInfo = el('p', { class: 'note' });

    this.nameInput = el('input', {
      id: 'child-name',
      attrs: {
        type: 'text',
        maxlength: '40',
        autocomplete: 'off',
        autocorrect: 'off',
        autocapitalize: 'characters',
        spellcheck: 'false',
        enterkeyhint: 'done',
      },
    });
    this.namePreview = el('div', { class: 'name-preview' });
    this.nameInput.addEventListener('input', () => {
      const name = normalizeWord(this.nameInput.value);
      options.onNameChange(name);
      this.showName(name);
    });
    this.nameInput.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') this.nameInput.blur();
    });

    this.unlock = el('input', { id: 'unlock-all', attrs: { type: 'checkbox' } });
    this.unlock.addEventListener('change', () => {
      store.unlockAll = this.unlock.checked;
    });

    this.root = el('section', { class: 'screen parents', attrs: { 'aria-label': 'Elternbereich' } }, [
      el('header', {}, [el('h1', { text: 'Elternbereich' }), iconButton('close', 'Schließen', 'round', () => this.close())]),
      el('div', { class: 'scroll' }, [
        el('div', { class: 'card' }, [
          el('label', { text: 'Name des Kindes (letztes Level)', attrs: { for: 'child-name' } }),
          this.nameInput,
          this.namePreview,
          el('p', {
            class: 'note',
            text: `Der Name ist in jeder Welt das letzte Level und sofort offen. A bis Z, Ä, Ö, Ü und ß, höchstens ${MAX_WORD_LENGTH} Buchstaben. Er bleibt auf diesem Gerät.`,
          }),
        ]),
        el('div', { class: 'card' }, [
          el('h2', { text: 'Eigene Laute aufnehmen' }),
          el('p', {
            class: 'note',
            text:
              'Sprechen Sie den Laut, nicht den Namen des Buchstabens: „mmm“, nicht „Em“. ' +
              'Mikrofon antippen, sprechen, noch einmal antippen. Eigene Aufnahmen haben Vorrang vor der Sprachausgabe und bleiben auf diesem Gerät.',
          }),
          this.speechInfo,
          this.status,
          el('div', { class: 'letters' }, LETTERS.map((letter) => this.letterRow(letter))),
        ]),
        el('div', { class: 'card' }, [
          el('label', { class: 'switch' }, [this.unlock, el('span', { text: 'Alle Level freischalten' })]),
          this.resetControl(),
        ]),
      ]),
    ]);
  }

  open(): void {
    const { store } = this.options;
    this.nameInput.value = store.name;
    this.showName(store.name);
    this.unlock.checked = store.unlockAll;
    this.status.textContent = recordingFormat() === null ? 'Dieser Browser kann nicht aufnehmen. Die mitgelieferten Ansagen funktionieren trotzdem.' : '';
    this.speechInfo.textContent = this.options.speechAvailable()
      ? 'Ohne Aufnahme ist der Laut mit seinem Anlautwort zu hören, zum Beispiel „Mmm wie Maus“. Im Spiel wechseln die Wörter. Die Stimme ist computergeneriert. Den Namen des Kindes spricht die Stimme des Geräts.'
      : 'Ohne Aufnahme ist der Laut mit seinem Anlautwort zu hören, zum Beispiel „Mmm wie Maus“. Im Spiel wechseln die Wörter. Die Stimme ist computergeneriert. Nur der Name des Kindes bleibt stumm, weil auf diesem Gerät keine deutsche Stimme installiert ist.';
    for (const letter of LETTERS) this.refreshRow(letter);
  }

  /** Beendet eine laufende Aufnahme, zum Beispiel beim App-Wechsel. */
  stopRecording(): void {
    this.active?.recording.stop();
  }

  private close(): void {
    this.stopRecording();
    this.options.voice.stop();
    this.options.onClose();
  }

  private showName(name: string): void {
    this.namePreview.innerHTML = [...name].map((letter) => svgInline(letterArt(letter, 'currentColor'))).join('');
    this.namePreview.setAttribute('aria-label', name);
  }

  private letterRow(letter: string): HTMLElement {
    const { voice } = this.options;
    const anlaut = ANLAUTE[letter]?.[0];
    const record = iconButton('mic', `${letter} aufnehmen`, 'round record', () => void this.toggleRecording(letter));
    const play = iconButton('play', `${letter} anhören`, 'round', () => void voice.sayLetter(letter));
    const remove = iconButton('trash', `Aufnahme für ${letter} löschen`, 'round', () => {
      void voice.deleteRecording(letter).then(
        () => this.refreshRow(letter),
        () => (this.status.textContent = 'Das Löschen hat nicht geklappt.'),
      );
    });
    this.rows.set(letter, { record, play, remove });
    return el('div', { class: 'letter-row', attrs: { 'data-letter': letter } }, [
      el('span', { class: 'glyph', svg: svgInline(letterArt(letter, 'currentColor')) }),
      el('span', { class: 'art', svg: anlaut ? svgInline(anlaut.art) : '' }),
      el('span', { class: 'word', text: anlaut?.word ?? 'ohne Bild' }),
      record,
      play,
      remove,
    ]);
  }

  private refreshRow(letter: string): void {
    const row = this.rows.get(letter);
    if (!row) return;
    const recorded = this.options.voice.hasRecording(letter);
    const recording = this.active?.letter === letter;
    row.record.classList.toggle('recording', recording);
    row.record.classList.toggle('has', recorded);
    row.record.setAttribute('aria-pressed', String(recording));
    row.play.disabled = !recorded && !ANLAUTE[letter];
    row.remove.disabled = !recorded;
  }

  private async toggleRecording(letter: string): Promise<void> {
    if (this.starting) return;
    const running = this.active;
    if (running) {
      running.recording.stop();
      if (running.letter === letter) return;
      await running.recording.result.catch(() => undefined);
    }
    this.options.voice.stop();
    this.starting = true;
    try {
      const recording = await startRecording();
      this.active = { letter, recording };
      this.status.textContent = `Aufnahme für ${letter} läuft …`;
      this.refreshRow(letter);
      this.starting = false;
      const { mimeType, data } = await recording.result;
      await this.options.voice.saveRecording({ letter, mimeType, data });
      keepStorage();
      this.status.textContent = `Aufnahme für ${letter} gespeichert.`;
      void this.options.voice.sayLetter(letter);
    } catch (error) {
      this.status.textContent = explain(error);
    } finally {
      this.starting = false;
      if (this.active?.letter === letter) this.active = null;
      this.refreshRow(letter);
    }
  }

  private resetControl(): HTMLElement {
    const button = el('button', { class: 'text-btn', text: 'Fortschritt zurücksetzen', attrs: { type: 'button' } });
    let armed = 0;
    button.addEventListener('click', () => {
      if (!armed) {
        button.textContent = 'Wirklich zurücksetzen? Noch einmal tippen';
        armed = window.setTimeout(() => {
          armed = 0;
          button.textContent = 'Fortschritt zurücksetzen';
        }, 4000);
        return;
      }
      window.clearTimeout(armed);
      armed = 0;
      this.options.store.resetProgress();
      button.textContent = 'Fortschritt ist zurückgesetzt';
    });
    return button;
  }
}

function explain(error: unknown): string {
  // Safaris OverconstrainedError ist nicht überall ein Error, hat aber immer einen Namen.
  const name = typeof error === 'object' && error !== null && 'name' in error ? String(error.name) : '';
  if (name === 'NotAllowedError' || name === 'SecurityError') {
    return 'Das Mikrofon ist nicht erlaubt. Bitte in den Einstellungen des Browsers für diese Seite freigeben.';
  }
  if (name === 'NotFoundError' || name === 'OverconstrainedError') return 'Es wurde kein Mikrofon gefunden.';
  return `Die Aufnahme hat nicht geklappt. ${error instanceof Error ? error.message : ''}`.trim();
}
