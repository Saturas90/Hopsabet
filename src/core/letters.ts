/** Alle Buchstaben, die das Spiel kennt. */
export const LETTERS = Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜß');

const LETTER_SET = new Set(LETTERS);

/** Längster Name für das Namenslevel. */
export const MAX_WORD_LENGTH = 16;

export function isLetter(char: string): boolean {
  return LETTER_SET.has(char);
}

/**
 * Macht aus einer Eingabe ein spielbares Wort: Großbuchstaben, ß bleibt ß,
 * andere Akzente fallen weg (É wird E), alles Übrige wird entfernt.
 */
export function normalizeWord(input: string): string {
  let word = '';
  for (const raw of input.normalize('NFC')) {
    // toUpperCase() würde aus ß ein SS machen.
    const upper = raw === 'ß' || raw === 'ẞ' ? 'ß' : raw.toUpperCase();
    for (const char of upper) {
      const base = isLetter(char) ? char : (char.normalize('NFD')[0] ?? '');
      if (isLetter(base)) word += base;
    }
  }
  return [...word].slice(0, MAX_WORD_LENGTH).join('');
}

/** Buchstaben, die sich ähnlich sehen, stehen nie als richtig und falsch nebeneinander. */
const LOOKALIKES = ['OÖQDCGUÜ', 'EFLB', 'IJLT', 'MNWVU', 'PRBDF', 'AÄV', 'SßBZ', 'KXY', 'VYU', 'ZN'];

export function looksSimilar(a: string, b: string): boolean {
  return a === b || LOOKALIKES.some((group) => group.includes(a) && group.includes(b));
}
