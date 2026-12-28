import { expect, test } from '@playwright/test';
import { NAME_LEVEL, openGame, openMap, seedSave, state, TEST_NAME, watch } from './helpers';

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

test('niedriges Handy: Die Übersicht lässt sich mit dem Finger scrollen, das letzte Level ist erreichbar', async ({ page, browserName }) => {
  await page.setViewportSize({ width: 568, height: 210 });
  await seedSave(page, { unlockAll: true, name: TEST_NAME });
  await openGame(page);
  await openMap(page);
  const last = page.locator(`[data-level="${NAME_LEVEL}"]`);
  const map = page.locator('.map');
  await map.evaluate((node) => node.scrollTo(0, 0));
  const bottom = async (): Promise<number> => (await last.boundingBox().then((box) => (box ? box.y + box.height : Infinity)));
  expect(await bottom()).toBeGreaterThan(210);

  if (browserName === 'chromium') {
    // Echte Wischgesten. Sie beginnen auf einem Level, wie bei einem Kind.
    const session = await page.context().newCDPSession(page);
    // Bei 19 Leveln reicht einmal Wischen nicht, jedes Mal muss es aber weitergehen.
    for (let swipe = 0; swipe < 8 && (await bottom()) > 210; swipe++) {
      const before = await bottom();
      await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 300, y: 180 }] });
      for (let y = 170; y >= 20; y -= 10) {
        await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 300, y }] });
      }
      await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await expect.poll(bottom).toBeLessThan(before);
    }
  } else {
    // Playwright kann im mobilen WebKit weder wischen noch das Mausrad drehen. Hier zählt, dass die Liste nachgibt.
    await map.evaluate((node) => node.scrollBy(0, node.scrollHeight));
  }
  await expect.poll(bottom).toBeLessThanOrEqual(210);
  // Kein Handgriff im Spiel hält die Wischbewegung auf.
  const blocked = await last.evaluate((node) => !node.dispatchEvent(new Event('touchmove', { bubbles: true, cancelable: true })));
  expect(blocked).toBe(false);
  await last.tap();
  await expect.poll(async () => (await state(page)).level).toBe(TEST_NAME);
});

test('außerhalb der Listen scrollt und zoomt nichts', async ({ page }) => {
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
