import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { parseLevel } from '../../src/core/level';
import { checkLevel } from '../../src/core/solver';

test('das Beispiel in docs/LEVELFORMAT.md ist ein gültiges, lösbares Level', () => {
  const text = readFileSync(new URL('../../docs/LEVELFORMAT.md', import.meta.url), 'utf8');
  const example = /```json\n([\s\S]*?)```/.exec(text)?.[1];
  const level = parseLevel(JSON.parse(example ?? ''));
  checkLevel(level);
  expect(level.word).toBe('OMA');
});
