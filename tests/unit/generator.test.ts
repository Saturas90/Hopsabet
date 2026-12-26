import { describe, expect, test } from 'vitest';
import { levelId, WORDS } from '../../src/core/catalog';
import { buildLevel } from '../../src/core/generator';
import { looksSimilar } from '../../src/core/letters';
import { parseLevel } from '../../src/core/level';
import { checkLevel } from '../../src/core/solver';
import { LEVELS } from '../../src/levels';

describe('mitgelieferte Level', () => {
  test('sind genau die elf Wörter in der richtigen Reihenfolge', () => {
    expect(LEVELS.map((l) => l.word)).toEqual([...WORDS]);
    expect(LEVELS.map((l) => l.id)).toEqual(WORDS.map(levelId));
  });

  test('Level 1 bis 3 haben keine falschen Buchstaben, ab Level 4 hat jedes Segment welche auf anderer Höhe', () => {
    LEVELS.forEach((level, i) => {
      for (const { normal, letter } of level.segments) {
        if (i < 3) {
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
    for (const { easy } of LEVELS.flatMap((l) => l.segments)) {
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
