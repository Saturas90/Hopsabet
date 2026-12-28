import { describe, expect, test } from 'vitest';
import { difficultyAt, levelId, LEVELS_PER_STAGE, STAGES, WORDS, WORLD_IDS } from '../../src/core/catalog';
import { buildLevel } from '../../src/core/generator';
import { looksSimilar } from '../../src/core/letters';
import { parseLevel } from '../../src/core/level';
import { checkLevel } from '../../src/core/solver';
import { LEVELS } from '../../src/levels';

describe('mitgelieferte Level', () => {
  test.each(WORLD_IDS)('%s: genau die 18 Wörter in der richtigen Reihenfolge', (world) => {
    expect(WORDS[world]).toHaveLength(18);
    expect(LEVELS[world].map((l) => l.word)).toEqual([...WORDS[world]]);
    expect(LEVELS[world].map((l) => l.id)).toEqual(WORDS[world].map(levelId));
  });

  test('drei Stufen mit je sechs Leveln, die nie leichter werden', () => {
    expect(STAGES.map((stage) => stage.difficulties.length)).toEqual([LEVELS_PER_STAGE, LEVELS_PER_STAGE, LEVELS_PER_STAGE]);
    const all = Array.from({ length: 18 }, (_, i) => difficultyAt(i));
    expect(all).toEqual([...all].sort((a, b) => a - b));
    expect(() => difficultyAt(18)).toThrow();
  });

  test('die Kennungen kommen ohne Umlaute aus', () => {
    expect(levelId('GÜTERZUG')).toBe('gueterzug');
    expect(levelId('STRAßE')).toBe('strasse');
  });

  test.each(WORLD_IDS)('%s: In „Einfach“ gibt es keine falschen Buchstaben, ab „Mittel“ hat jedes Segment welche auf anderer Höhe', (world) => {
    LEVELS[world].forEach((level, i) => {
      for (const { normal, letter } of level.segments) {
        if (i < LEVELS_PER_STAGE) {
          expect(normal.decoys).toEqual([]);
          continue;
        }
        expect(normal.decoys.length).toBeGreaterThan(0);
        for (const decoy of normal.decoys) {
          expect(decoy.y).not.toBe(normal.target.y);
          expect(looksSimilar(decoy.letter, letter)).toBe(false);
        }
      }
    });
  });

  test('die leichte Fassung hat keine Hindernisse und zeigt den Tipp-Hinweis', () => {
    for (const { easy } of WORLD_IDS.flatMap((world) => LEVELS[world]).flatMap((l) => l.segments)) {
      expect(easy.hint).toBe(true);
      expect([...easy.gaps, ...easy.stones, ...easy.platforms, ...easy.decoys]).toEqual([]);
    }
  });
});

describe('Generator', () => {
  test('gleicher Seed, gleiches Level; anderer Seed, anderes Level', () => {
    const make = (seed: number): unknown => buildLevel({ id: 'x', word: 'TOMATE', difficulty: 9, seed });
    expect(make(5)).toEqual(make(5));
    expect(make(5)).not.toEqual(make(6));
  });

  test('jede Schwierigkeit liefert mit vielen Seeds nur gültige, lösbare Level', () => {
    for (let difficulty = 1; difficulty <= 11; difficulty++) {
      for (let seed = 1; seed <= 5; seed++) {
        const level = buildLevel({ id: 'x', word: 'SALAMI', difficulty, seed });
        checkLevel(parseLevel(JSON.parse(JSON.stringify(level))));
      }
    }
  });
});
