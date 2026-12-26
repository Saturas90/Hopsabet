import { buildLevel } from './generator';
import type { Level } from './level';

/** Die elf festen Wörter in ihrer Reihenfolge. Level 12 ist der Name des Kindes. */
export const WORDS = ['MAMA', 'OMA', 'LAMA', 'LILA', 'PAPA', 'OPA', 'SALAMI', 'ESEL', 'TOMATE', 'NASE', 'ROSE'] as const;

export const NAME_LEVEL_ID = 'name';
const NAME_DIFFICULTY = 7;

export function levelId(word: string): string {
  return word.toLowerCase();
}

/** Baut das Namenslevel auf dem Gerät. `name` ist mit normalizeWord() bereinigt. */
export function buildNameLevel(name: string): Level {
  return buildLevel({ id: NAME_LEVEL_ID, word: name, difficulty: NAME_DIFFICULTY });
}
