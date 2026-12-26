import {
  FLAT_END,
  FLAT_START,
  FOOT_HALF_WIDTH,
  LETTER_HALF,
  RUN_SPEED,
  STONE_HALF_WIDTH,
} from './constants';
import { isLetter, MAX_WORD_LENGTH } from './letters';

/** Levelformat, Version 1. Beschrieben in docs/LEVELFORMAT.md. */
export const LEVEL_FORMAT = 'hopsabet-level';
export const LEVEL_VERSION = 1;

/** Loch im Boden von x bis x + w. */
export interface Gap {
  readonly x: number;
  readonly w: number;
}

/** Stein auf dem Boden, x ist die Mitte. */
export interface Stone {
  readonly x: number;
}

/** Schwebende Plattform von x bis x + w, y ist die Höhe der Oberkante. Von unten durchlässig. */
export interface Platform {
  readonly x: number;
  readonly w: number;
  readonly y: number;
}

/** Mittelpunkt eines Buchstabens über dem Boden. */
export interface Spot {
  readonly x: number;
  readonly y: number;
}

export interface Decoy extends Spot {
  readonly letter: string;
}

/** Eine Fassung eines Segments: normal oder leicht. */
export interface Variant {
  readonly length: number;
  readonly gaps: readonly Gap[];
  readonly stones: readonly Stone[];
  readonly platforms: readonly Platform[];
  readonly target: Spot;
  readonly decoys: readonly Decoy[];
  /** Zeigt die tippende Hand. */
  readonly hint: boolean;
}

export interface Segment {
  readonly letter: string;
  readonly normal: Variant;
  readonly easy: Variant;
}

export interface Level {
  readonly format: typeof LEVEL_FORMAT;
  readonly version: typeof LEVEL_VERSION;
  readonly id: string;
  readonly word: string;
  readonly segments: readonly Segment[];
}

/** Die leichte Fassung ist für jeden Buchstaben gleich: flacher Boden, ein niedriger Buchstabe, Tipp-Hinweis. */
export const EASY_VARIANT: Variant = {
  length: 920,
  gaps: [],
  stones: [],
  platforms: [],
  target: { x: 560, y: 122 },
  decoys: [],
  hint: true,
};

export class LevelError extends Error {
  override name = 'LevelError';
}

type Json = Record<string, unknown>;

function fail(path: string, message: string): never {
  throw new LevelError(`${path}: ${message}`);
}

function asObject(value: unknown, path: string): Json {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) fail(path, 'Objekt erwartet');
  return value as Json;
}

function asInt(value: unknown, path: string, min: number, max: number): number {
  if (typeof value !== 'number' || !Number.isInteger(value)) fail(path, 'ganze Zahl erwartet');
  if (value < min || value > max) fail(path, `muss zwischen ${min} und ${max} liegen, ist ${value}`);
  return value;
}

function asList<T>(value: unknown, path: string, read: (item: Json, path: string) => T): T[] {
  if (value === undefined) return [];
  if (!Array.isArray(value)) fail(path, 'Liste erwartet');
  return value.map((item, i) => read(asObject(item, `${path}[${i}]`), `${path}[${i}]`));
}

function asLetter(value: unknown, path: string): string {
  if (typeof value !== 'string' || !isLetter(value)) fail(path, 'ein Buchstabe A-Z, Ä, Ö, Ü oder ß erwartet');
  return value;
}

function parseVariant(value: unknown, path: string, letter: string): Variant {
  const raw = asObject(value, path);
  const length = asInt(raw.length, `${path}.length`, FLAT_START + FLAT_END, 6000);
  if (length % RUN_SPEED !== 0) fail(`${path}.length`, `muss durch ${RUN_SPEED} teilbar sein`);

  // Alles, was den Lauf beeinflusst, liegt zwischen flachem Anfang und flachem Ende.
  const from = FLAT_START;
  const to = length - FLAT_END;
  const inside = (x: number, w: number, itemPath: string): void => {
    if (x < from || x + w > to) fail(itemPath, `muss ganz zwischen x=${from} und x=${to} liegen`);
  };

  const gaps = asList(raw.gaps, `${path}.gaps`, (item, p): Gap => {
    const gap = { x: asInt(item.x, `${p}.x`, 0, length), w: asInt(item.w, `${p}.w`, 2 * FOOT_HALF_WIDTH, 2000) };
    inside(gap.x, gap.w, p);
    return gap;
  }).sort((a, b) => a.x - b.x);
  gaps.forEach((gap, i) => {
    const next = gaps[i + 1];
    if (next && gap.x + gap.w + 2 * FOOT_HALF_WIDTH > next.x) fail(`${path}.gaps`, 'Löcher liegen zu dicht beieinander');
  });

  const stones = asList(raw.stones, `${path}.stones`, (item, p): Stone => {
    const stone = { x: asInt(item.x, `${p}.x`, 0, length) };
    inside(stone.x - STONE_HALF_WIDTH, 2 * STONE_HALF_WIDTH, p);
    if (gaps.some((g) => stone.x + STONE_HALF_WIDTH > g.x && stone.x - STONE_HALF_WIDTH < g.x + g.w)) {
      fail(p, 'Stein liegt über einem Loch');
    }
    return stone;
  });

  const platforms = asList(raw.platforms, `${path}.platforms`, (item, p): Platform => {
    const platform = {
      x: asInt(item.x, `${p}.x`, 0, length),
      w: asInt(item.w, `${p}.w`, 2 * FOOT_HALF_WIDTH, 2000),
      y: asInt(item.y, `${p}.y`, 1, 200),
    };
    inside(platform.x, platform.w, p);
    return platform;
  });

  const spot = (item: Json, p: string): Spot => {
    const s = { x: asInt(item.x, `${p}.x`, 0, length), y: asInt(item.y, `${p}.y`, LETTER_HALF, 400) };
    inside(s.x - LETTER_HALF, 2 * LETTER_HALF, p);
    return s;
  };

  const target = spot(asObject(raw.target, `${path}.target`), `${path}.target`);
  const decoys = asList(raw.decoys, `${path}.decoys`, (item, p): Decoy => {
    const decoy = { letter: asLetter(item.letter, `${p}.letter`), ...spot(item, p) };
    if (decoy.letter === letter) fail(`${p}.letter`, 'ein falscher Buchstabe darf nicht der richtige sein');
    if (decoy.y === target.y) fail(`${p}.y`, 'falsche Buchstaben liegen auf anderer Höhe als der richtige');
    return decoy;
  });

  if (raw.hint !== undefined && typeof raw.hint !== 'boolean') fail(`${path}.hint`, 'true oder false erwartet');
  return { length, gaps, stones, platforms, target, decoys, hint: raw.hint === true };
}

/** Prüft Aufbau und Maße eines Levels. Ob es lösbar ist, prüft checkLevel() im Solver. */
export function parseLevel(value: unknown): Level {
  const raw = asObject(value, 'level');
  if (raw.format !== LEVEL_FORMAT) fail('level.format', `"${LEVEL_FORMAT}" erwartet`);
  if (raw.version !== LEVEL_VERSION) fail('level.version', `Version ${LEVEL_VERSION} erwartet`);
  if (typeof raw.id !== 'string' || !/^[a-z0-9-]{1,40}$/.test(raw.id)) {
    fail('level.id', 'Kennung aus a-z, 0-9 und Bindestrich erwartet');
  }
  if (typeof raw.word !== 'string') fail('level.word', 'Text erwartet');
  const letters = [...raw.word];
  if (letters.length < 1 || letters.length > MAX_WORD_LENGTH) fail('level.word', `1 bis ${MAX_WORD_LENGTH} Buchstaben erwartet`);
  letters.forEach((letter, i) => asLetter(letter, `level.word[${i}]`));

  if (raw.segments === undefined) fail('level.segments', 'Liste erwartet');
  const segments = asList(raw.segments, 'level.segments', (item, p): Segment => {
    const letter = asLetter(item.letter, `${p}.letter`);
    return {
      letter,
      normal: parseVariant(item.normal, `${p}.normal`, letter),
      easy: item.easy === undefined ? EASY_VARIANT : parseVariant(item.easy, `${p}.easy`, letter),
    };
  });
  if (segments.map((s) => s.letter).join('') !== raw.word) {
    fail('level.segments', 'ein Segment pro Buchstabe, in der Reihenfolge des Worts');
  }
  return { format: LEVEL_FORMAT, version: LEVEL_VERSION, id: raw.id, word: raw.word, segments };
}
