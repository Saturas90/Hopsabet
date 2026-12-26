/** Öffnet die veröffentlichte Adresse in einem echten Browser und prüft, dass in jeder Welt Level 1 startet. */
import { chromium } from '@playwright/test';
import { WORLD_IDS } from '../src/core/catalog';

const url = process.argv[2];
if (!url) throw new Error('Aufruf: tsx scripts/smoke.ts <adresse>');

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const response = await page.goto(url, { waitUntil: 'load' });
  if (!response?.ok()) throw new Error(`HTTP ${response?.status() ?? 'keine Antwort'} für ${url}`);
  for (const world of WORLD_IDS) {
    await page.locator(`[data-world="${world}"]`).click();
    await page.locator('[data-level="1"]').click();
    await page.locator('#game canvas').waitFor({ state: 'visible' });
    await page.getByRole('button', { name: 'Pause' }).click();
    await page.getByRole('button', { name: 'Level wählen' }).click();
    await page.getByRole('button', { name: 'Startseite' }).click();
  }
  if (errors.length > 0) throw new Error(`Fehler im Browser: ${errors.join(' | ')}`);
  console.log(`OK: ${url} lädt das Spiel, Level 1 startet in jeder Welt.`);
} finally {
  await browser.close();
}
