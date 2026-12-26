/** Öffnet die veröffentlichte Adresse in einem echten Browser und prüft, dass Level 1 startet. */
import { chromium } from '@playwright/test';

const url = process.argv[2];
if (!url) throw new Error('Aufruf: tsx scripts/smoke.ts <adresse>');

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const response = await page.goto(url, { waitUntil: 'load' });
  if (!response?.ok()) throw new Error(`HTTP ${response?.status() ?? 'keine Antwort'} für ${url}`);
  await page.getByRole('button', { name: 'Spielen', exact: true }).click();
  await page.locator('[data-level="1"]').click();
  await page.locator('#game canvas').waitFor({ state: 'visible' });
  await page.getByRole('button', { name: 'Pause' }).waitFor({ state: 'visible' });
  if (errors.length > 0) throw new Error(`Fehler im Browser: ${errors.join(' | ')}`);
  console.log(`OK: ${url} lädt das Spiel, Level 1 startet.`);
} finally {
  await browser.close();
}
