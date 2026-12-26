import { describe, expect, test } from 'vitest';
import { perfectBot } from '../../src/core/bots';
import { buildNameLevel, WORLD_IDS } from '../../src/core/catalog';
import { isLetter, MAX_WORD_LENGTH, normalizeWord } from '../../src/core/letters';
import { parseLevel } from '../../src/core/level';
import { checkLevel } from '../../src/core/solver';
import { play } from './helpers';
import { NAMES } from './names';

describe('Namen', () => {
  test('es sind 200 verschiedene, auch mit Umlauten, ß und nur einem Buchstaben', () => {
    expect(new Set(NAMES).size).toBe(200);
    const words = NAMES.map(normalizeWord);
    expect(words.some((w) => w.length === 1)).toBe(true);
    for (const char of 'ÄÖÜß') expect(words.some((w) => w.includes(char))).toBe(true);
  });

  test.each(NAMES)('%s ergibt in jeder Welt ein Level, das der perfekte Bot schafft', (name) => {
    const word = normalizeWord(name);
    expect(word.length).toBeGreaterThan(0);
    for (const world of WORLD_IDS) {
      const level = buildNameLevel(world, word);
      checkLevel(parseLevel(JSON.parse(JSON.stringify(level))));
      const { run, events } = play(level, perfectBot(), 100_000);
      expect(run.phase).toBe('done');
      expect(events.filter((e) => e.type === 'collect').map((e) => e.letter).join('')).toBe(word);
    }
  });

  test('derselbe Name ergibt in jeder Welt ein anderes Level', () => {
    const levels = WORLD_IDS.map((world) => JSON.stringify(buildNameLevel(world, 'MUSTERKIND').segments));
    expect(new Set(levels).size).toBe(WORLD_IDS.length);
  });

  test.each([
    ['mia', 'MIA'],
    ['Jörg', 'JÖRG'],
    ['Jo\u0308rg', 'JÖRG'],
    ['Weiß', 'WEIß'],
    ['WEIẞ', 'WEIß'],
    ['René', 'RENE'],
    ['Anna-Lena', 'ANNALENA'],
    ['  Bo 2 ', 'BO'],
    ['', ''],
    ['123 !?', ''],
    ['😀', ''],
    ['Ａnna', 'NNA'],
    ['ﬁn', 'FIN'],
  ])('%j wird zu %j', (input, word) => {
    expect(normalizeWord(input)).toBe(word);
  });

  test('sehr lange Namen werden gekürzt und bleiben spielbar', () => {
    const word = normalizeWord('Wolfeschlegelsteinhausenbergerdorff');
    expect(word).toHaveLength(MAX_WORD_LENGTH);
    expect([...word].every(isLetter)).toBe(true);
    for (const world of WORLD_IDS) checkLevel(buildNameLevel(world, word));
  });
});
