import { type Anlaut, ANLAUTE } from '../art/pictures';

/**
 * Sucht zufällig aus, mit welchem Wort ein Buchstabe angesagt wird. Jedes Wort
 * kommt einmal dran, bevor sich eines wiederholt, und nie zweimal nacheinander.
 */
export class AnlautPicker {
  private readonly waiting = new Map<string, readonly Anlaut[]>();
  private readonly last = new Map<string, string>();

  constructor(private readonly random: () => number = Math.random) {}

  /** Das Wort des Levels bleibt aus, sonst wäre es vor dem Ziel verraten. */
  pick(letter: string, levelWord: string): Anlaut | null {
    const all = ANLAUTE[letter];
    if (!all) return null;
    const fits = ({ word }: Anlaut): boolean => word.toUpperCase() !== levelWord && word !== this.last.get(letter);
    let waiting = this.waiting.get(letter) ?? all;
    if (!waiting.some(fits)) waiting = all;
    const choice = waiting.filter(fits);
    const picked = choice[Math.floor(this.random() * choice.length)] ?? all[0];
    this.waiting.set(
      letter,
      waiting.filter((anlaut) => anlaut !== picked),
    );
    this.last.set(letter, picked.word);
    return picked;
  }
}
