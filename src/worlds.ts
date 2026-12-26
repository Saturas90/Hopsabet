import type { WorldId } from './core/catalog';
import type { Level } from './core/level';
import { LEVELS } from './levels';
import { planeTheme } from './theme/planes';
import { spaceTheme } from './theme/space';
import { trainTheme } from './theme/trains';
import type { Theme } from './theme/types';

/** Eine Spielwelt: eigene Wörter und eigenes Aussehen, gleiche Regeln. */
export interface World {
  readonly id: WorldId;
  /** Hören nur Vorlesehilfen, zu sehen ist die Bildkarte. */
  readonly title: string;
  readonly theme: Theme;
  /** Die festen Level. Danach kommt in jeder Welt das Namenslevel. */
  readonly levels: readonly Level[];
}

/** In dieser Reihenfolge stehen sie auf dem Startbild. Die erste gibt Startbild und Elternbereich die Farben. */
export const WORLDS: readonly [World, ...World[]] = [
  { id: 'weltraum', title: 'Weltraum', theme: spaceTheme, levels: LEVELS.weltraum },
  { id: 'zuege', title: 'Züge', theme: trainTheme, levels: LEVELS.zuege },
  { id: 'flugzeuge', title: 'Flugzeuge', theme: planeTheme, levels: LEVELS.flugzeuge },
];
