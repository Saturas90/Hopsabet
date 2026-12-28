import { expect, type Page, test } from '@playwright/test';
import { autoplay, LEVELS, openGame, openMap, seedSave, state, TEST_NAME, waitForFinish, watch } from './helpers';

async function startLevel(page: Page, number: number): Promise<void> {
  await openMap(page);
  await page.locator(`[data-level="${number}"]`).click();
  await page.waitForFunction(() => (window.hopsabetTest?.state().ticks ?? 0) > 0);
}

/** Wartet, bis die Figur mitten im Zeitfenster des nächsten Sprungs läuft (mit gut 0,5 s Rest für die Eingabe). */
async function untilJumpWindow(page: Page, letterIndex: number): Promise<void> {
  await page.waitForFunction((index) => {
    const s = window.hopsabetTest?.state();
    if (!s?.window || s.letterIndex !== index) return false;
    // Das Fenster gilt ab jetzt: Beginnt es genau hier, würde ein Tipp sofort zählen.
    return s.window.from === s.x && s.window.to - s.x <= 200;
  }, letterIndex);
}

test('echter Fingertipp und echte Leertaste sammeln Buchstaben', async ({ page }) => {
  await openGame(page);
  await startLevel(page, 1);
  await untilJumpWindow(page, 0);
  await page.touchscreen.tap(400, 250);
  await expect.poll(async () => (await state(page)).collected).toBe(1);
  await untilJumpWindow(page, 1);
  await page.keyboard.press('Space');
  await expect.poll(async () => (await state(page)).collected).toBe(2);
  await expect(page.locator('.tile.got')).toHaveCount(2);
  await expect(page.locator('.tile.next')).toHaveCount(1);
});

test('ohne Tippen: nach zwei Fehlversuchen leichter und mit Hand, nie zu Ende', async ({ page }) => {
  await seedSave(page, { unlockAll: true });
  await openGame(page);
  // Level 2 enthält ein Loch, der Sturz gehört also dazu.
  await page.evaluate(() => window.hopsabetTest?.setSpeed(4));
  await startLevel(page, 2);
  await expect.poll(async () => (await state(page)).fails, { timeout: 180_000 }).toBeGreaterThanOrEqual(3);
  const s = await state(page);
  expect(s).toMatchObject({ screen: 'play', easy: true, collected: 0, letterIndex: 0 });
  // Und von hier aus geht es immer noch weiter.
  await autoplay(page, 12);
  await waitForFinish(page);
});

test('Pause: Knopf, Escape und App-Wechsel halten das Spiel an', async ({ page }) => {
  await openGame(page);
  await startLevel(page, 1);

  const frozen = async (): Promise<void> => {
    await expect(page.getByRole('region', { name: 'Pause', exact: true })).toBeVisible();
    const before = (await state(page)).ticks;
    await page.waitForTimeout(400);
    expect((await state(page)).ticks).toBe(before);
  };
  const resume = async (): Promise<void> => {
    const before = (await state(page)).ticks;
    await page.getByRole('button', { name: 'Weiterspielen' }).click();
    await expect.poll(async () => (await state(page)).ticks).toBeGreaterThan(before);
  };

  await page.getByRole('button', { name: 'Pause' }).click();
  await frozen();
  await resume();

  // Die Leertaste springt danach wieder und löst nicht den zuletzt gedrückten Knopf aus.
  await page.keyboard.press('Space');
  expect((await state(page)).screen).toBe('play');

  await page.keyboard.press('Escape');
  await frozen();
  await resume();

  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await frozen();
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => false });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await frozen();
  await resume();
});

test('Fortschritt: der Reihe nach frei, nach drei Leveln Pause, nach dem Neuladen noch da', async ({ page }) => {
  await openGame(page);
  await openMap(page);
  await expect(page.locator('.planet.locked')).toHaveCount(16);

  // Ein gesperrtes Level startet nicht.
  await page.locator('[data-level="5"]').click();
  expect((await state(page)).screen).toBe('map');

  await autoplay(page, 12);
  await page.locator('[data-level="1"]').click();
  for (let level = 1; level <= 3; level++) {
    await expect.poll(async () => (await state(page)).screen, { timeout: 180_000 }).toBe('finish');
    await page.getByRole('button', { name: 'Nächstes Level' }).click();
    if (level < 3) await expect.poll(async () => (await state(page)).screen).toBe('play');
  }
  await expect(page.getByRole('region', { name: 'Pause machen?' })).toBeVisible();
  await page.getByRole('button', { name: 'Pause machen' }).click();
  await expect(page.locator('.sleep')).toBeVisible();
  await page.locator('.sleep').getByRole('button', { name: 'Weiterspielen' }).click();
  await expect.poll(async () => (await state(page)).level).toBe('UFO');

  await page.reload();
  await openMap(page);
  await expect(page.locator('.planet.done')).toHaveCount(3);
  await expect(page.locator('.planet.locked')).toHaveCount(13);
  await expect(page.locator('.planet.current')).toHaveAttribute('data-level', '4');
});

test('drei Stufen mit Schild: Jede fängt offen an, das nächste Level bleibt in der gespielten Stufe', async ({ page }) => {
  await seedSave(page, { name: TEST_NAME });
  await openGame(page);
  await autoplay(page, 12);
  await openMap(page);
  for (const [name, levels] of [['Einfach', 6], ['Mittel', 6], ['Schwer', 6], ['Name', 1]] as const) {
    const stage = page.getByRole('region', { name, exact: true });
    await expect(stage.getByRole('heading', { name })).toBeVisible();
    await expect(stage.locator('.planet')).toHaveCount(levels);
    await expect(stage.locator('.planet').first()).not.toHaveClass(/locked/);
    await expect(stage.locator('.planet.locked')).toHaveCount(levels - 1);
  }
  await expect(page.locator('.planet.current')).toHaveAttribute('data-level', '1');

  await page.locator('[data-level="7"]').click();
  await waitForFinish(page);
  expect(await state(page)).toMatchObject({ level: 'LILA' });
  await page.locator('.finish').getByRole('button', { name: 'Level wählen' }).click();
  await expect(page.locator('.planet.current')).toHaveAttribute('data-level', '8');
  await expect(page.locator('.planet.current')).toBeInViewport();
});

test('jede Welt hat ihren eigenen Fortschritt, er übersteht das Neuladen', async ({ page }) => {
  await seedSave(page, { done: ['mama', 'oma'] });
  await openGame(page);
  await autoplay(page, 12);
  // In der Zug-Welt ist noch alles neu: Offen ist nur das erste Level jeder Stufe.
  await openMap(page, 'zuege');
  await expect(page.locator('.planet.locked')).toHaveCount(16);
  await expect(page.locator('.planet.current')).toHaveAttribute('data-level', '1');
  await page.locator('[data-level="1"]').click();
  await waitForFinish(page);
  expect(await state(page)).toMatchObject({ world: 'zuege', level: 'LOK' });
  await page.getByRole('button', { name: 'Nächstes Level' }).click();
  await expect.poll(async () => (await state(page)).level).toBe('ZUG');
  // Die Flugzeug-Welt bleibt davon unberührt und zählt für sich.
  await page.keyboard.press('Escape');
  await page.locator('.overlay:not([hidden])').getByRole('button', { name: 'Level wählen' }).click();
  await page.getByRole('button', { name: 'Startseite' }).click();
  await openMap(page, 'flugzeuge');
  await expect(page.locator('.planet.locked')).toHaveCount(16);
  await page.locator('[data-level="1"]').click();
  await waitForFinish(page);
  expect(await state(page)).toMatchObject({ world: 'flugzeuge', level: 'BUS' });

  await page.reload();
  await openMap(page, 'zuege');
  await expect(page.locator('.planet.done')).toHaveCount(1);
  await expect(page.locator('.planet.current')).toHaveAttribute('data-level', '2');
  await page.getByRole('button', { name: 'Startseite' }).click();
  await openMap(page, 'flugzeuge');
  await expect(page.locator('.planet.done')).toHaveCount(1);
  await expect(page.locator('.planet.current')).toHaveAttribute('data-level', '2');
  await page.getByRole('button', { name: 'Startseite' }).click();
  await openMap(page, 'weltraum');
  await expect(page.locator('.planet.done')).toHaveCount(2);
  await expect(page.locator('.planet.current')).toHaveAttribute('data-level', '3');
});

test('schneller Wechsel zwischen den Welten zeigt immer die zuletzt gewählte', async ({ page }) => {
  const seen = watch(page);
  await openGame(page);
  await autoplay(page, 12);
  // Ohne Warten, während die Zeichnungen der Zug-Welt noch laden.
  await page.evaluate(() => {
    const press = (selector: string): void => document.querySelector<HTMLElement>(selector)?.click();
    press('[data-world="zuege"]');
    press('[data-level="1"]');
    press('.hud-pause');
    press('.overlay:not([hidden]) [aria-label="Level wählen"]');
    press('.map [aria-label="Startseite"]');
    press('[data-world="weltraum"]');
    press('[data-level="1"]');
  });
  await waitForFinish(page);
  expect(await state(page)).toMatchObject({ world: 'weltraum', level: 'MAMA', collected: 4 });
  await page.locator('.finish').getByRole('button', { name: 'Level wählen' }).click();
  await page.getByRole('button', { name: 'Startseite' }).click();
  await openMap(page, 'zuege');
  await page.locator('[data-level="1"]').click();
  await waitForFinish(page);
  expect(await state(page)).toMatchObject({ world: 'zuege', level: 'LOK', collected: 3 });
  expect(seen).toEqual({ errors: [], foreign: [] });
});

test('jede Ansage „Laut wie Wort“ kommt einmal vor dem Buchstaben, beim Einsammeln nur der Erfolgston', async ({ page }) => {
  await openGame(page);
  await autoplay(page, 12);
  await startLevel(page, 1);
  await waitForFinish(page);
  const { spoken } = await state(page);
  const texts = spoken.map((s) => s.text);
  expect(texts).toHaveLength(5);
  texts.slice(0, 4).forEach((text, i) => expect(text).toMatch(i % 2 === 0 ? /^M wie M/ : /^A wie A/));
  expect(texts[4]).toBe('Mama');
  // Kommt ein Buchstabe zweimal vor, wechselt das Wort. Das gesuchte Wort selbst verrät die Ansage nicht.
  expect(texts[2]).not.toBe(texts[0]);
  expect(texts[3]).not.toBe(texts[1]);
  expect(texts).not.toContain('M wie Mama');
  expect(spoken.every((s) => s.source === 'clip')).toBe(true);
});

test('das Bild oben passt zur Ansage und wiederholt sie beim Antippen', async ({ page }) => {
  await openGame(page);
  await startLevel(page, 1);
  await expect.poll(async () => (await state(page)).spoken.length).toBe(1);
  const said = (await state(page)).spoken[0]?.text;
  const picture = page.getByRole('button', { name: 'Anhören' });
  await expect(picture).toHaveAttribute('data-word', said?.replace('M wie ', '') ?? '');
  await picture.click();
  await expect.poll(async () => (await state(page)).spoken.map((s) => s.text)).toEqual([said, said]);
});

test('falscher Buchstabe: Signal, und das Spiel geht weiter', async ({ page }) => {
  const seen = watch(page);
  await seedSave(page, { unlockAll: true });
  await openGame(page);
  await page.evaluate(() => window.hopsabetTest?.setSpeed(6));
  // Hier hängt der falsche Buchstabe gleich im ersten Segment unten: Wer nicht springt, läuft hinein.
  const index = LEVELS.filter((l) => l.world === 'weltraum').findIndex(({ level: { segments: [first] } }) => {
    if (!first) return false;
    const { gaps, stones, decoys, target } = first.normal;
    return gaps.length + stones.length === 0 && decoys.some((d) => d.y < 60 && d.x <= target.x);
  });
  expect(index).toBeGreaterThan(2);
  await startLevel(page, index + 1);
  await expect.poll(async () => (await state(page)).wrong, { timeout: 90_000 }).toBeGreaterThan(0);
  await autoplay(page, 12);
  await waitForFinish(page);
  // Ein neuer Versuch sucht denselben Buchstaben mit demselben Wort.
  const [first, again] = (await state(page)).spoken;
  expect(again).toEqual(first);
  expect(seen.errors).toEqual([]);
});

test('spielbar ohne Ton, ohne Stimme und ohne Speicher', async ({ page }) => {
  await page.addInitScript(() => {
    for (const name of ['AudioContext', 'webkitAudioContext', 'speechSynthesis', 'SpeechSynthesisUtterance', 'indexedDB', 'MediaRecorder']) {
      Object.defineProperty(window, name, { configurable: true, get: () => undefined });
    }
    Object.defineProperty(window, 'localStorage', {
      get: () => {
        throw new DOMException('gesperrt', 'SecurityError');
      },
    });
  });
  const seen = watch(page);
  await openGame(page);
  await autoplay(page, 12);
  await startLevel(page, 1);
  await waitForFinish(page);
  expect(seen.errors).toEqual([]);
});
