import { letterArt } from '../art/glyphs';
import type { Anlaut } from '../art/pictures';
import { svgInline } from '../art/svg';
import { ICONS } from '../art/icons';
import { el, iconButton } from './dom';

/** Leiste über dem Spiel: Pause, Wort mit nächstem Buchstaben, Anlautbild zum Anhören. */
export class Hud {
  readonly root: HTMLElement;
  private readonly bar: HTMLElement;
  private readonly picture: HTMLButtonElement;
  private tiles: HTMLElement[] = [];

  constructor(onPause: () => void, onListen: () => void) {
    this.bar = el('div', { class: 'wordbar', attrs: { role: 'img' } });
    this.picture = iconButton('sound', 'Anhören', 'picture', onListen);
    this.root = el('div', { class: 'hud' }, [
      iconButton('pause', 'Pause', 'hud-pause', onPause),
      el('div', { class: 'wordbar-wrap' }, [this.bar]),
      this.picture,
    ]);
  }

  setWord(word: string): void {
    const letters = [...word];
    this.bar.style.setProperty('--n', String(letters.length));
    this.bar.setAttribute('aria-label', word);
    this.tiles = letters.map((letter) => el('span', { class: 'tile', svg: svgInline(letterArt(letter, 'currentColor')) }));
    this.bar.replaceChildren(...this.tiles);
  }

  /** `collected` Buchstaben sind geschafft, der nächste leuchtet. `anlaut` ist das Wort, mit dem er angesagt wird. */
  setProgress(collected: number, nextLetter: string | null, anlaut?: Anlaut | null): void {
    this.tiles.forEach((tile, i) => {
      tile.classList.toggle('got', i < collected);
      tile.classList.toggle('next', i === collected);
    });
    if (nextLetter === null) return;
    // Ohne Anlautbild zeigt der Knopf den Buchstaben selbst.
    this.picture.innerHTML =
      svgInline(anlaut?.art ?? letterArt(nextLetter, 'currentColor'), 'art') + svgInline(ICONS.sound, 'badge');
    this.picture.dataset.letter = nextLetter;
    this.picture.dataset.word = anlaut?.word ?? '';
  }

  slotCenter(index: number): { x: number; y: number } | null {
    const box = this.tiles[index]?.getBoundingClientRect();
    return box ? { x: box.left + box.width / 2, y: box.top + box.height / 2 } : null;
  }

  /** Unterkante der Leiste in CSS-Pixeln. */
  get bottom(): number {
    return this.root.getBoundingClientRect().bottom;
  }
}
