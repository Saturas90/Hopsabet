import { buildLevel } from './generator';
import type { Level } from './level';
import { hashText } from './rng';

/** Eine Welt hat elf feste Wörter, von leicht nach schwer. Ihr Level 12 ist der Name des Kindes. */
export const WORDS = {
  weltraum: ['MAMA', 'OMA', 'LAMA', 'LILA', 'PAPA', 'OPA', 'SALAMI', 'ESEL', 'TOMATE', 'NASE', 'ROSE'],
  zuege: ['LOK', 'ZUG', 'RAD', 'HUPE', 'KRAN', 'AMPEL', 'WAGEN', 'TUNNEL', 'KOFFER', 'LATERNE', 'GÜTERZUG'],
  flugzeuge: ['BUS', 'WIND', 'HELM', 'MÖWE', 'WOLKE', 'PILOT', 'MOTOR', 'FLÜGEL', 'TREPPE', 'TURBINE', 'FLUGZEUG'],
} as const satisfies Record<string, readonly string[]>;

export type WorldId = keyof typeof WORDS;

export const WORLD_IDS = Object.keys(WORDS) as readonly WorldId[];

/** Unter diesen Kennungen steht das Namenslevel im Spielstand. */
export const NAME_LEVEL_IDS: Readonly<Record<WorldId, string>> = { weltraum: 'name', zuege: 'name-zuege', flugzeuge: 'name-flugzeuge' };
const NAME_DIFFICULTY = 7;

const TRANSCRIBED: Readonly<Record<string, string>> = { ä: 'ae', ö: 'oe', ü: 'ue', ß: 'ss' };

/** Kennung eines Worts, zugleich sein Dateiname: GÜTERZUG wird gueterzug. */
export function levelId(word: string): string {
  return word.toLowerCase().replace(/[äöüß]/g, (char) => TRANSCRIBED[char] ?? char);
}

/** Baut das Namenslevel auf dem Gerät, in jeder Welt ein anderes. `name` ist mit normalizeWord() bereinigt. */
export function buildNameLevel(world: WorldId, name: string): Level {
  const seed = hashText(world === 'weltraum' ? name : `${world} ${name}`);
  return buildLevel({ id: NAME_LEVEL_IDS[world], word: name, difficulty: NAME_DIFFICULTY, seed });
}
