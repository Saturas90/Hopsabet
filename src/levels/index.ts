import { type Level, parseLevel } from '../core/level';

/** Alle mitgelieferten Level in der Reihenfolge ihrer Dateinamen. */
const files = import.meta.glob<unknown>('./*.json', { eager: true, import: 'default' });

export const LEVELS: readonly Level[] = Object.keys(files)
  .sort()
  .map((file) => parseLevel(files[file]));
