import { expect, type Page, test } from '@playwright/test';
import { autoplay, openGame, openMap, seedSave, state, waitForFinish } from './helpers';

const gate = (page: Page) => page.getByRole('button', { name: 'Elternbereich: drei Sekunden halten' });
const area = (page: Page) => page.getByRole('region', { name: 'Elternbereich' });

async function hold(page: Page, ms: number): Promise<void> {
  const box = await gate(page).boundingBox();
  if (!box) throw new Error('Elternknopf fehlt');
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(ms);
  await page.mouse.up();
}

async function openParents(page: Page): Promise<void> {
  await hold(page, 3300);
  await expect(area(page)).toBeVisible();
}

test('öffnet erst nach drei Sekunden Halten', async ({ page }) => {
  await openGame(page);
  await gate(page).click();
  await hold(page, 2000);
  await page.waitForTimeout(1500);
  await expect(area(page)).toBeHidden();
  await openParents(page);
  await page.getByRole('button', { name: 'Schließen' }).click();
  await expect(area(page)).toBeHidden();
});

test('Name eingeben schaltet Level 12 frei, bleibt lokal und lässt sich spielen', async ({ page }) => {
  await seedSave(page, { unlockAll: true });
  await openGame(page);
  await openMap(page);
  await expect(page.locator('[data-level="12"]')).toHaveClass(/locked/);
  await page.getByRole('button', { name: 'Startseite' }).click();

  await openParents(page);
  await page.getByLabel('Name des Kindes').fill('jörß 7!');
  await expect(page.locator('.name-preview svg')).toHaveCount(4);
  await page.getByRole('button', { name: 'Schließen' }).click();

  await page.reload();
  await openMap(page);
  await expect(page.locator('[data-level="12"]')).not.toHaveClass(/locked/);
  await autoplay(page, 12);
  await page.locator('[data-level="12"]').click();
  await waitForFinish(page);
  expect((await state(page)).level).toBe('JÖRß');
  expect(await page.evaluate(() => window.localStorage.getItem('hopsabet'))).toContain('JÖRß');
});

test('Fortschritt zurücksetzen fragt nach', async ({ page }) => {
  await seedSave(page, { done: ['mama', 'oma'], name: 'KIM' });
  await openGame(page);
  await openParents(page);
  await page.getByRole('button', { name: 'Fortschritt zurücksetzen' }).click();
  expect(await page.evaluate(() => window.localStorage.getItem('hopsabet'))).toContain('oma');
  await page.getByRole('button', { name: /Wirklich zurücksetzen/ }).click();
  const saved = JSON.parse((await page.evaluate(() => window.localStorage.getItem('hopsabet'))) ?? '{}') as { done: string[]; name: string };
  expect(saved.done).toEqual([]);
  expect(saved.name).toBe('KIM');
});

test('eigene Aufnahme hat Vorrang, übersteht das Neuladen und lässt sich löschen', async ({ page, browserName }) => {
  if (browserName === 'webkit') {
    // WebKit kennt in Playwright kein künstliches Mikrofon. Ein Summton aus WebAudio ersetzt es.
    await page.addInitScript(() => {
      navigator.mediaDevices.getUserMedia = async () => {
        const context = new AudioContext();
        await context.resume();
        const tone = context.createOscillator();
        const out = context.createMediaStreamDestination();
        tone.connect(out);
        tone.start();
        return out.stream;
      };
    });
  }
  await openGame(page);
  await openParents(page);
  const row = page.locator('[data-letter="M"]');
  const record = row.getByRole('button', { name: 'M aufnehmen' });
  await expect(row.getByRole('button', { name: 'Aufnahme für M löschen' })).toBeDisabled();

  await record.click();
  await expect(record).toHaveAttribute('aria-pressed', 'true');
  await page.waitForTimeout(900);
  await record.click();
  await expect(area(page).getByRole('status')).toHaveText('Aufnahme für M gespeichert.');
  await expect.poll(async () => (await state(page)).spoken.at(-1)).toEqual({ source: 'recording', text: 'M' });

  await page.reload();
  await page.waitForFunction(() => window.hopsabetTest !== undefined);
  await autoplay(page, 12);
  await openMap(page);
  await page.locator('[data-level="1"]').click();
  await waitForFinish(page);
  const { spoken } = await state(page);
  expect(spoken.filter((s) => s.text === 'M' && s.source === 'recording').length).toBeGreaterThan(0);
  expect(spoken.some((s) => s.text === 'Maus')).toBe(false);
  expect(spoken.some((s) => s.text === 'Affe' && s.source === 'speech')).toBe(true);

  await page.reload();
  await page.waitForFunction(() => window.hopsabetTest !== undefined);
  await openParents(page);
  await row.getByRole('button', { name: 'Aufnahme für M löschen' }).click();
  await expect(row.getByRole('button', { name: 'Aufnahme für M löschen' })).toBeDisabled();
  await row.getByRole('button', { name: 'M anhören' }).click();
  await expect.poll(async () => (await state(page)).spoken.at(-1)).toEqual({ source: 'speech', text: 'Maus' });
});

test('ein verbotenes Mikrofon wird erklärt', async ({ page }) => {
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('nein', 'NotAllowedError'));
  });
  await openGame(page);
  await openParents(page);
  await page.locator('[data-letter="A"]').getByRole('button', { name: 'A aufnehmen' }).click();
  await expect(area(page).getByRole('status')).toContainText('Mikrofon ist nicht erlaubt');
});
