import { buildLevel } from './generator';
import type { Level } from './level';
import { hashText } from './rng';

/** So viele Level hat jede Stufe. */
export const LEVELS_PER_STAGE = 6;

/**
 * Die drei Stufen jeder Welt. `difficulties` nennt für jedes Level der Stufe die
 * Schwierigkeit im Generator: Einfach hat keine falschen Buchstaben, Mittel hat
 * welche, Schwer hat dazu längere Wörter, Türme und zwei Hindernisse hintereinander.
 */
export const STAGES = [
  { id: 'einfach', title: 'Einfach', difficulties: [1, 2, 2, 3, 3, 3] },
  { id: 'mittel', title: 'Mittel', difficulties: [4, 5, 5, 6, 6, 7] },
  { id: 'schwer', title: 'Schwer', difficulties: [8, 8, 9, 9, 10, 11] },
] as const;

/** Die festen Wörter jeder Welt, eine Zeile pro Stufe. Danach kommt der Name des Kindes. */
export const WORDS = {
  weltraum: [
    'MAMA', 'OMA', 'OPA', 'UFO', 'PAPA', 'LAMA',
    'LILA', 'MOND', 'NASE', 'ROSE', 'ESEL', 'SONNE',
    'KOMET', 'TOMATE', 'SALAMI', 'PLANET', 'RAKETE', 'ROBOTER',
  ],
  zuege: [
    'LOK', 'ZUG', 'RAD', 'UHR', 'HUPE', 'KRAN',
    'AMPEL', 'WAGEN', 'KISTE', 'KOHLE', 'KARTE', 'MÜTZE',
    'TUNNEL', 'KOFFER', 'SIGNAL', 'LATERNE', 'BAHNHOF', 'GÜTERZUG',
  ],
  flugzeuge: [
    'BUS', 'TÜR', 'WIND', 'HELM', 'BERG', 'MÖWE',
    'WOLKE', 'PILOT', 'MOTOR', 'RADAR', 'INSEL', 'ADLER',
    'FLÜGEL', 'DROHNE', 'TREPPE', 'TURBINE', 'FLUGZEUG', 'PROPELLER',
  ],
} as const satisfies Record<string, readonly string[]>;

export type WorldId = keyof typeof WORDS;

export const WORLD_IDS = Object.keys(WORDS) as readonly WorldId[];

/** Unter diesen Kennungen steht das Namenslevel im Spielstand. */
export const NAME_LEVEL_IDS: Readonly<Record<WorldId, string>> = { weltraum: 'name', zuege: 'name-zuege', flugzeuge: 'name-flugzeuge' };
const NAME_DIFFICULTY = 7;

const TRANSCRIBED: Readonly<Record<string, string>> = { ä: 'ae', ö: 'oe', ü: 'ue', ß: 'ss' };

/** Schwierigkeit im Generator für das feste Level an diesem Platz, ab 0. */
export function difficultyAt(index: number): number {
  const difficulty = STAGES[Math.floor(index / LEVELS_PER_STAGE)]?.difficulties[index % LEVELS_PER_STAGE];
  if (difficulty === undefined) throw new Error(`Für Level ${index + 1} gibt es keine Stufe`);
  return difficulty;
}

/** Kennung eines Worts, zugleich sein Dateiname: GÜTERZUG wird gueterzug. */
export function levelId(word: string): string {
  return word.toLowerCase().replace(/[äöüß]/g, (char) => TRANSCRIBED[char] ?? char);
}

/** Baut das Namenslevel auf dem Gerät, in jeder Welt ein anderes. `name` ist mit normalizeWord() bereinigt. */
export function buildNameLevel(world: WorldId, name: string): Level {
  const seed = hashText(world === 'weltraum' ? name : `${world} ${name}`);
  return buildLevel({ id: NAME_LEVEL_IDS[world], word: name, difficulty: NAME_DIFFICULTY, seed });
}
