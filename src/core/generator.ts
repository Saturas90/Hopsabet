import { FLAT_END, LETTER_HALF, RUN_SPEED } from './constants';
import { looksSimilar } from './letters';
import {
  type Decoy,
  EASY_VARIANT,
  type Gap,
  type Level,
  LEVEL_FORMAT,
  LEVEL_VERSION,
  type Platform,
  type Segment,
  type Spot,
  type Stone,
  type Variant,
} from './level';
import { hashText, Rng } from './rng';
import { solveFromAnywhere, solvesItself } from './solver';

/** Was vor dem Buchstaben im Weg ist. */
type Obstacle = 'none' | 'gap' | 'stone' | 'gap+gap' | 'stone+gap' | 'gap+stone';

/** Wo der Buchstabe hängt und wo ein falscher daneben. */
type Goal =
  /** frei in der Luft */
  | 'hop'
  /** über dem letzten Hindernis */
  | 'over'
  /** richtig oben, falsch unten */
  | 'high'
  /** richtig unten, falsch oben */
  | 'low'
  /** richtig auf der Plattform, falsch darunter */
  | 'deck'
  /** richtig unter der Plattform, falsch darauf */
  | 'under'
  /** erst auf die Plattform, dort richtig oben, falsch unten */
  | 'tower';

type Shape = readonly [Obstacle, Goal];

interface Difficulty {
  readonly shapes: readonly Shape[];
  /** Breite der Löcher in Weltpunkten. */
  readonly gap: readonly [number, number];
  /** Kleinstes Zeitfenster, das der Generator hier annimmt. */
  readonly minWindow: number;
  /** Zusätzlicher falscher Buchstabe hoch oben am Anfang. */
  readonly lure?: boolean;
}

/** Schwierigkeit 1 bis 11. Welches Level welche hat, steht in STAGES im Katalog. Falsche Buchstaben gibt es ab 4. */
const DIFFICULTIES: readonly Difficulty[] = [
  { shapes: [['none', 'hop']], gap: [80, 90], minWindow: 34 },
  { shapes: [['gap', 'over'], ['none', 'hop']], gap: [80, 90], minWindow: 34 },
  { shapes: [['stone', 'over'], ['gap', 'over'], ['none', 'hop']], gap: [84, 96], minWindow: 28 },
  { shapes: [['none', 'high'], ['gap', 'low']], gap: [84, 100], minWindow: 28 },
  { shapes: [['gap', 'high'], ['gap', 'low'], ['none', 'high'], ['stone', 'low']], gap: [84, 104], minWindow: 28 },
  { shapes: [['none', 'deck'], ['gap', 'under'], ['none', 'high']], gap: [88, 108], minWindow: 26 },
  { shapes: [['stone', 'high'], ['gap', 'low'], ['none', 'deck'], ['stone', 'low'], ['gap', 'high']], gap: [88, 112], minWindow: 26 },
  { shapes: [['none', 'tower'], ['gap', 'under'], ['stone', 'high'], ['none', 'deck']], gap: [92, 116], minWindow: 24 },
  { shapes: [['stone+gap', 'low'], ['none', 'tower'], ['gap', 'high'], ['gap', 'deck'], ['stone', 'under']], gap: [92, 120], minWindow: 24 },
  { shapes: [['gap+gap', 'low'], ['gap', 'tower'], ['stone+gap', 'high'], ['stone', 'deck']], gap: [96, 124], minWindow: 22 },
  { shapes: [['gap+stone', 'high'], ['stone', 'tower'], ['gap+gap', 'low'], ['gap', 'deck']], gap: [100, 132], minWindow: 22, lure: true },
];

/** Hier beginnt frühestens das erste Hindernis: Zeit zum Hinschauen. */
const LEAD = 380;
/** Flacher Boden zwischen zwei Aufgaben. */
const BREATHER = 300;
const LOW_Y = 34;
/** So weit liegt ein hoher Buchstabe mindestens über dem Boden, wenn unter ihm ein falscher hängt. */
const APART_Y = 158;
const DECK_Y = 92;

function draft(shape: Shape, difficulty: Difficulty, rng: Rng, falseLetter: () => string): Variant {
  const [obstacle, goal] = shape;
  const gaps: Gap[] = [];
  const stones: Stone[] = [];
  const platforms: Platform[] = [];
  const decoys: Decoy[] = [];
  let target: Spot;
  let x = LEAD + rng.int(0, 40);

  const highY = rng.int(128, 146);
  if (difficulty.lure) {
    decoys.push({ letter: falseLetter(), x, y: highY + 8 });
    x += BREATHER;
  }

  let lastCenter = x;
  for (const part of obstacle.split('+')) {
    if (part === 'gap') {
      const w = rng.int(...difficulty.gap);
      gaps.push({ x, w });
      lastCenter = x + (w >> 1);
      x += w + BREATHER + rng.int(0, 40);
    } else if (part === 'stone') {
      stones.push({ x });
      lastCenter = x;
      x += BREATHER + rng.int(0, 40);
    }
  }
  if (obstacle === 'none') x += 140;

  switch (goal) {
    case 'hop':
      target = { x, y: highY - 8 };
      break;
    case 'over':
      target = { x: lastCenter, y: highY };
      break;
    case 'high':
      target = { x, y: APART_Y + rng.int(0, 10) };
      decoys.push({ letter: falseLetter(), x, y: LOW_Y });
      break;
    case 'low':
      target = { x, y: LOW_Y };
      decoys.push({ letter: falseLetter(), x, y: APART_Y + rng.int(0, 10) });
      break;
    case 'deck':
    case 'under': {
      const w = rng.int(260, 320);
      const center = x + (w >> 1);
      platforms.push({ x, w, y: DECK_Y });
      const upper = { x: center, y: DECK_Y + LOW_Y };
      const lower = { x: center, y: LOW_Y };
      target = goal === 'deck' ? upper : lower;
      decoys.push({ letter: falseLetter(), ...(goal === 'deck' ? lower : upper) });
      x += w;
      break;
    }
    case 'tower': {
      const w = rng.int(460, 520);
      const y = 56;
      const spotX = x + w - 130;
      platforms.push({ x, w, y });
      target = { x: spotX, y: y + 156 };
      decoys.push({ letter: falseLetter(), x: spotX, y: y + LOW_Y });
      x += w;
      break;
    }
  }

  const contentEnd = Math.max(target.x + LETTER_HALF, x);
  const length = Math.ceil((contentEnd + FLAT_END + 60) / RUN_SPEED) * RUN_SPEED;
  return { length, gaps, stones, platforms, target, decoys, hint: false };
}

/** Buchstaben mit Anlautbild: Nur sie kommen als falsche Buchstaben vor. */
const DECOY_POOL = Array.from('ABDEFGHIJKLMNOPRSTUWZ');

export interface LevelOptions {
  readonly id: string;
  /** Bereits mit normalizeWord() bereinigt. */
  readonly word: string;
  /** 1 (leicht) bis 11. */
  readonly difficulty: number;
  readonly seed?: number;
}

/** Baut ein Level. Gleiche Angaben ergeben immer dasselbe Level. */
export function buildLevel({ id, word, difficulty, seed = hashText(word) }: LevelOptions): Level {
  const spec = DIFFICULTIES[difficulty - 1];
  if (!spec) throw new Error(`Unbekannte Schwierigkeit ${difficulty}`);
  const rng = new Rng(seed);
  const letters = [...word];
  let bag: Shape[] = [];

  const segments = letters.map((letter, index): Segment => {
    const others = letters.filter((l) => !looksSimilar(l, letter));
    const pool = DECOY_POOL.filter((l) => !looksSimilar(l, letter));
    const falseLetter = (): string => (others.length > 0 && rng.chance(50) ? rng.pick(others) : rng.pick(pool));

    // Jede Form kommt einmal dran, bevor sich eine wiederholt.
    if (bag.length === 0) bag = shuffled(spec.shapes, rng);
    const shape = bag.pop() as Shape;

    for (let attempt = 0; attempt < 200; attempt++) {
      const normal = draft(shape, spec, rng, falseLetter);
      if (solvesItself(normal) || !solveFromAnywhere(normal, spec.minWindow)) continue;
      // Der allererste Sprung des Spiels wird gezeigt.
      const hint = difficulty === 1 && index === 0;
      return { letter, normal: { ...normal, hint }, easy: EASY_VARIANT };
    }
    throw new Error(`Kein lösbares Segment für ${shape.join('/')} gefunden`);
  });

  return { format: LEVEL_FORMAT, version: LEVEL_VERSION, id, word, segments };
}

function shuffled<T>(items: readonly T[], rng: Rng): T[] {
  const list = [...items];
  for (let i = list.length - 1; i > 0; i--) {
    const j = rng.int(0, i);
    [list[i], list[j]] = [list[j] as T, list[i] as T];
  }
  return list;
}
