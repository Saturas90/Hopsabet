import { expect, test } from 'vitest';
import { TICKS_PER_SECOND } from '../../src/core/constants';

test('der Kern rechnet mit 60 Ticks pro Sekunde', () => {
  expect(TICKS_PER_SECOND).toBe(60);
});
