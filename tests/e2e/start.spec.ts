import { expect, test } from '@playwright/test';
import { openGame, openMap, watch } from './helpers';

test('lädt ohne Fehler, ohne fremde Server und ohne Test-Zugang', async ({ page }) => {
  const seen = watch(page);
  await openGame(page, '');
  await expect(page).toHaveTitle('Hopsabet');
  await expect(page.getByRole('button', { name: 'Spielen: Weltraum' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Spielen: Züge' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Spielen: Flugzeuge' })).toBeVisible();
  await expect(page.locator('#game canvas')).toHaveCount(1);
  await openMap(page);
  expect(await page.evaluate(() => window.hopsabetTest)).toBeUndefined();
  expect(seen).toEqual({ errors: [], foreign: [] });
});

test('der Test-Zugang braucht genau ?test=1', async ({ page }) => {
  for (const query of ['?test=0', '?test', '?test=11', '#test=1']) {
    await openGame(page, query);
    await page.waitForTimeout(200);
    expect(await page.evaluate(() => 'hopsabetTest' in window)).toBe(false);
  }
});

test('die Seite lässt sich installieren', async ({ page, request }) => {
  await openGame(page, '');
  const manifest = await page.locator('link[rel=manifest]').evaluate((link: HTMLLinkElement) => link.href);
  const data = (await (await request.get(manifest)).json()) as { name: string; display: string; icons: { src: string; purpose?: string }[] };
  expect(data.name).toBe('Hopsabet');
  expect(data.display).toBe('standalone');
  expect(data.icons.some((icon) => icon.purpose === 'maskable')).toBe(true);
  const apple = await page.locator('link[rel=apple-touch-icon]').evaluate((link: HTMLLinkElement) => link.href);
  for (const url of [apple, ...data.icons.map((icon) => new URL(icon.src, manifest).href)]) {
    const response = await request.get(url);
    expect(response.ok()).toBe(true);
    expect(response.headers()['content-type']).toContain('image/png');
  }
});

test('nichts scrollt und nichts zoomt', async ({ page }) => {
  await openGame(page, '');
  await page.mouse.move(300, 200);
  await page.evaluate(() => window.scrollTo(0, 500));
  expect(await page.evaluate(() => [window.scrollX, window.scrollY, document.documentElement.scrollHeight - window.innerHeight])).toEqual([0, 0, 0]);
  expect(await page.evaluate(() => getComputedStyle(document.body).touchAction)).toBe('none');
  const prevented = await page.evaluate(() => {
    const event = new Event('gesturestart', { cancelable: true, bubbles: true });
    document.body.dispatchEvent(event);
    return event.defaultPrevented;
  });
  expect(prevented).toBe(true);
});
