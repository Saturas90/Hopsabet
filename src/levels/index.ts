import { WORLD_IDS, type WorldId } from '../core/catalog';
import { type Level, parseLevel } from '../core/level';

const files = import.meta.glob<unknown>('./*/*.json', { eager: true, import: 'default' });

/** Alle mitgelieferten Level einer Welt in der Reihenfolge ihrer Dateinamen. Jede Welt hat ihren Ordner. */
function levelsOf(world: WorldId): readonly Level[] {
  return Object.keys(files)
    .filter((file) => file.startsWith(`./${world}/`))
    .sort()
    .map((file) => parseLevel(files[file]));
}

export const LEVELS = Object.fromEntries(WORLD_IDS.map((world) => [world, levelsOf(world)])) as Readonly<
  Record<WorldId, readonly Level[]>
>;
