import { expect, test } from '@playwright/test';
import { autoplay, LEVELS, openGame, openMap, plannedJumps, seedSave, state, TEST_NAME, waitForFinish, watch } from './helpers';

test.describe('alle zwölf Level, gespielt mit den Eingaben des Solvers', () => {
  LEVELS.forEach((level, i) => {
    test(`Level ${i + 1}: ${level.word}`, async ({ page }) => {
      const seen = watch(page);
      await seedSave(page, { unlockAll: true, name: TEST_NAME });
      await openGame(page);
      await openMap(page);
      // Im Zeitraffer: Gerechnet wird jeder einzelne Tick, nur gezeichnet wird seltener.
      await autoplay(page, 12);
      await page.locator(`[data-level="${i + 1}"]`).click();
      await waitForFinish(page);

      const end = await state(page);
      expect(end.level).toBe(level.word);
      expect(end.collected).toBe(level.segments.length);
      expect(end.phase).toBe('done');
      // Genau die geplanten Tipps und kein einziger Fehlversuch.
      expect(end.jumps).toBe(plannedJumps(level));
      expect(end.ticks).toBeLessThan(level.segments.reduce((sum, s) => sum + s.normal.length / 4, 0) + 200);
      await expect(page.locator('.finish-word')).toHaveAttribute('aria-label', level.word);
      expect(seen).toEqual({ errors: [], foreign: [] });
    });
  });
});
