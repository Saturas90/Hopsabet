import { describe, expect, test } from 'vitest';
import { MIN_WINDOW_TICKS, RUN_SPEED } from '../../src/core/constants';
import { EASY_VARIANT, LevelError, parseLevel, type Variant } from '../../src/core/level';
import { type Outcome, startBody, stepBody } from '../../src/core/physics';
import { checkLevel, checkVariant, solve, solvesItself } from '../../src/core/solver';
import { LEVELS } from '../../src/levels';
import { variant } from './helpers';

const ALL = Object.values(LEVELS).flat();

/** Spielt eine Fassung mit Tipps an genau diesen Stellen, unabhängig vom Solver. */
function replay(v: Variant, taps: readonly number[]): { outcome: Outcome; collected: boolean; grounded: boolean } {
  const body = startBody();
  let outcome: Outcome = 'run';
  while (outcome === 'run') outcome = stepBody(v, body, taps.includes(body.x));
  return { outcome, collected: body.collected, grounded: body.grounded && body.y === 0 };
}

const WON = { outcome: 'end', collected: true, grounded: true };

describe('mitgelieferte Level', () => {
  test.each(ALL.map((level) => [level.word, level] as const))('%s ist aus jedem Anfangszustand sicher lösbar', (_, level) => {
    checkLevel(level);
    for (const segment of level.segments) {
      for (const v of [segment.normal, segment.easy]) {
        const solution = solve(v);
        expect(solution).not.toBeNull();
        expect(solution?.jumps.length).toBeGreaterThan(0);
        for (const jump of solution?.jumps ?? []) {
          expect(jump.ticks).toBeGreaterThanOrEqual(MIN_WINDOW_TICKS);
          expect((jump.to - jump.from) / RUN_SPEED + 1).toBe(jump.ticks);
        }
        expect(solvesItself(v)).toBe(false);
      }
    }
  });

  test('jeder einzelne Tick eines gemeldeten Fensters gewinnt wirklich (Nachspielen ohne Solver)', () => {
    let checked = 0;
    for (const level of ALL) {
      for (const { normal } of level.segments) {
        const jumps = solve(normal)?.jumps ?? [];
        const last = jumps.at(-1);
        if (!last) throw new Error('Segment ohne Sprung');
        const before = jumps.slice(0, -1).map((j) => j.tap);
        for (let x = last.from; x <= last.to; x += RUN_SPEED) {
          expect(replay(normal, [...before, x])).toEqual(WON);
          checked += 1;
        }
      }
    }
    expect(checked).toBeGreaterThan(1000);
  });
});

describe('Gegenprobe: Unlösbares wird abgelehnt', () => {
  const unsolvable: Record<string, Variant> = {
    'Loch breiter als ein Sprung': variant({ gaps: [{ x: 400, w: 300 }], target: { x: 460, y: 130 } }),
    'Buchstabe höher als jeder Sprung': variant({ target: { x: 560, y: 260 } }),
    'Plattform zu hoch für den Buchstaben darauf': variant({
      platforms: [{ x: 420, w: 260, y: 180 }],
      target: { x: 600, y: 320 },
    }),
    'zu viele Steine hintereinander': variant({
      stones: [{ x: 400 }, { x: 460 }, { x: 520 }, { x: 580 }, { x: 640 }],
      target: { x: 520, y: 130 },
    }),
    'zwei Löcher ohne genug Landefläche': variant({
      length: 1200,
      gaps: [{ x: 400, w: 180 }, { x: 610, w: 180 }],
      target: { x: 900, y: 34 },
    }),
    'Buchstabe hinter einem Stein unter dem Boden der Sprungbahn': variant({
      stones: [{ x: 500 }],
      target: { x: 500, y: 28 },
      gaps: [{ x: 520, w: 180 }],
    }),
    'falsche Buchstaben versperren jeden Weg zum richtigen': variant({
      target: { x: 640, y: 130 },
      decoys: [34, 80, 165].map((y) => ({ letter: 'O', x: 480, y })),
    }),
  };

  test.each(Object.entries(unsolvable))('%s', (_, v) => {
    expect(solve(v)).toBeNull();
    expect(() => checkVariant(v)).toThrow(LevelError);
  });

  test('gerade noch schaffbar, aber Fenster unter 18 Ticks: abgelehnt, mit kleinerem Fenster lösbar', () => {
    const tight = variant({ gaps: [{ x: 400, w: 208 }], target: { x: 504, y: 130 } });
    const loose = solve(tight, 1);
    expect(loose).not.toBeNull();
    expect(loose?.minTicks).toBeLessThan(MIN_WINDOW_TICKS);
    expect(solve(tight)).toBeNull();
  });

  test('die Grenze liegt genau bei 18 Ticks', () => {
    // Loch schrittweise verbreitern: Sobald das Fenster unter 18 fällt, muss die Ablehnung kommen.
    let accepted = 0;
    let rejected = 0;
    for (let w = 100; w <= 240; w += 2) {
      const v = variant({ gaps: [{ x: 400, w }], target: { x: 400 + w / 2, y: 130 } });
      const window = solve(v, 1)?.jumps[0]?.ticks ?? 0;
      expect(solve(v) !== null).toBe(window >= MIN_WINDOW_TICKS);
      if (window >= MIN_WINDOW_TICKS) accepted += 1;
      else rejected += 1;
    }
    expect(accepted).toBeGreaterThan(5);
    expect(rejected).toBeGreaterThan(5);
  });

  test('ein Level mit einem unlösbaren Segment fällt als Ganzes durch', () => {
    const level = ALL[0];
    if (!level) throw new Error('keine Level');
    const [first, ...rest] = level.segments;
    if (!first) throw new Error('keine Segmente');
    const broken = { ...level, segments: [...rest, { ...first, normal: variant({ target: { x: 560, y: 260 } }) }] };
    expect(() => checkLevel(broken)).toThrow(LevelError);
  });
});

describe('Levelformat', () => {
  const good = (): Record<string, unknown> => ({
    format: 'hopsabet-level',
    version: 1,
    id: 'test',
    word: 'A',
    segments: [{ letter: 'A', normal: { length: 1000, target: { x: 560, y: 130 } } }],
  });

  test('liest ein minimales Level und ergänzt die leichte Fassung', () => {
    const level = parseLevel(good());
    expect(level.segments[0]?.easy).toEqual(EASY_VARIANT);
    checkLevel(level);
  });

  const normal = (extra: object): object => ({
    segments: [{ letter: 'A', normal: { length: 1000, target: { x: 560, y: 130 }, ...extra } }],
  });
  test.each<[string, object]>([
    ['falsches Format', { format: 'x' }],
    ['falsche Version', { version: 2 }],
    ['Wort passt nicht zu den Segmenten', { word: 'AB' }],
    ['Kleinbuchstabe', { word: 'a' }],
    ['Länge nicht durch 4 teilbar', normal({ length: 1001 })],
    ['Kommazahl', normal({ target: { x: 560.5, y: 130 } })],
    ['Loch im flachen Anfang', normal({ gaps: [{ x: 200, w: 100 }] })],
    ['Loch im flachen Ende', normal({ gaps: [{ x: 700, w: 100 }] })],
    ['Buchstabe im flachen Ende', normal({ target: { x: 800, y: 130 } })],
    ['Stein über einem Loch', normal({ gaps: [{ x: 400, w: 100 }], stones: [{ x: 420 }] })],
    ['falscher Buchstabe ist der richtige', normal({ decoys: [{ letter: 'A', x: 560, y: 34 }] })],
    ['falscher Buchstabe auf gleicher Höhe', normal({ decoys: [{ letter: 'O', x: 560, y: 130 }] })],
  ])('lehnt ab: %s', (_, change) => {
    expect(() => parseLevel({ ...good(), ...change })).toThrow(LevelError);
  });

  test.each([null, 1, 'x', [], {}])('stürzt bei Unsinn nicht ab: %j', (value) => {
    expect(() => parseLevel(value)).toThrow(LevelError);
  });
});
