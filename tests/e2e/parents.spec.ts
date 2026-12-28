import { expect, type Page, test } from '@playwright/test';
import { WORLD_IDS } from '../../src/core/catalog';
import { autoplay, NAME_LEVEL, openGame, openMap, seedSave, state, waitForFinish } from './helpers';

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

test('Name eingeben schaltet in jeder Welt das Namenslevel frei, bleibt lokal und lässt sich spielen', async ({ page }) => {
  await seedSave(page, { unlockAll: true });
  await openGame(page);
  for (const world of WORLD_IDS) {
    await openMap(page, world);
    await expect(page.locator(`[data-level="${NAME_LEVEL}"]`)).toHaveClass(/locked/);
    await page.getByRole('button', { name: 'Startseite' }).click();
  }

  await openParents(page);
  await page.getByLabel('Name des Kindes').fill('jörß 7!');
  await expect(page.locator('.name-preview svg')).toHaveCount(4);
  await page.getByRole('button', { name: 'Schließen' }).click();

  await page.reload();
  await autoplay(page, 12);
  for (const [i, world] of WORLD_IDS.entries()) {
    await openMap(page, world);
    await expect(page.locator(`[data-level="${NAME_LEVEL}"]`)).not.toHaveClass(/locked/);
    await page.locator(`[data-level="${NAME_LEVEL}"]`).click();
    await waitForFinish(page);
    expect(await state(page)).toMatchObject({ world, level: 'JÖRß' });
    await page.locator('.finish').getByRole('button', { name: 'Level wählen' }).click();
    // Nach jedem dritten Level schlägt die Figur eine Pause vor.
    if ((i + 1) % 3 === 0) await page.getByRole('region', { name: 'Pause machen?' }).getByRole('button', { name: 'Weiterspielen' }).click();
    await page.getByRole('button', { name: 'Startseite' }).click();
  }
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

/**
 * Das WebKit von Playwright hat unter Linux weder künstliches Mikrofon noch MediaRecorder.
 * Beides wird dort nachgebildet: ein Summton aus WebAudio und ein Aufnahmegerät, das wie
 * Safari nur MP4 annimmt und eine echte, abspielbare Tondatei (WAV) liefert.
 * Alles dahinter ist das echte Spiel: Formatwahl, Speichern, Laden, Entschlüsseln, Abspielen.
 */
async function simulateMicrophone(page: Page): Promise<void> {
  await page.addInitScript(() => {
    // Am Prototyp, weil WebKit das Objekt navigator.mediaDevices zwischendurch neu anlegen kann.
    MediaDevices.prototype.getUserMedia = () => {
      const context = new AudioContext();
      // Ohne Tonausgabe, wie in der CI, meldet resume() nie Vollzug. Darauf zu warten hält den Test auf.
      void context.resume();
      const tone = context.createOscillator();
      const out = context.createMediaStreamDestination();
      tone.connect(out);
      tone.start();
      return Promise.resolve(out.stream);
    };
  });
  await page.addInitScript(() => {
    if (typeof MediaRecorder !== 'undefined') return;
    const wav = (seconds: number): ArrayBuffer => {
      const rate = 8000;
      const samples = Math.floor(rate * seconds);
      const view = new DataView(new ArrayBuffer(44 + samples * 2));
      const text = (at: number, value: string): void => [...value].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
      text(0, 'RIFF');
      view.setUint32(4, 36 + samples * 2, true);
      text(8, 'WAVEfmt ');
      view.setUint32(16, 16, true);
      view.setUint16(20, 1, true);
      view.setUint16(22, 1, true);
      view.setUint32(24, rate, true);
      view.setUint32(28, rate * 2, true);
      view.setUint16(32, 2, true);
      view.setUint16(34, 16, true);
      text(36, 'data');
      view.setUint32(40, samples * 2, true);
      for (let i = 0; i < samples; i++) view.setInt16(44 + i * 2, Math.sin(i / 4) * 9000, true);
      return view.buffer;
    };
    class SimulatedRecorder {
      static isTypeSupported = (type: string): boolean => type.startsWith('audio/mp4');
      state = 'inactive';
      ondataavailable: ((event: { data: Blob }) => void) | null = null;
      onstop: (() => void) | null = null;
      onerror: (() => void) | null = null;
      readonly mimeType: string;
      private startedAt = 0;
      constructor(stream: MediaStream, options: { mimeType?: string } = {}) {
        if (stream.getAudioTracks().length === 0) throw new Error('Kein Ton im Datenstrom');
        if (!options.mimeType || !SimulatedRecorder.isTypeSupported(options.mimeType)) throw new DOMException('Format', 'NotSupportedError');
        this.mimeType = options.mimeType;
      }
      start(): void {
        this.state = 'recording';
        this.startedAt = performance.now();
      }
      stop(): void {
        this.state = 'inactive';
        const data = new Blob([wav((performance.now() - this.startedAt) / 1000)], { type: this.mimeType });
        window.setTimeout(() => {
          this.ondataavailable?.({ data });
          this.onstop?.();
        }, 0);
      }
    }
    Object.defineProperty(window, 'MediaRecorder', { value: SimulatedRecorder, configurable: true });
  });
}

test('eigene Aufnahme hat Vorrang, übersteht das Neuladen und lässt sich löschen', async ({ page, browserName }) => {
  if (browserName === 'webkit') await simulateMicrophone(page);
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
  expect(spoken.some((s) => s.text.startsWith('M wie'))).toBe(false);
  expect(spoken.some((s) => s.text.startsWith('A wie A') && s.source === 'clip')).toBe(true);

  await page.reload();
  await page.waitForFunction(() => window.hopsabetTest !== undefined);
  await openParents(page);
  await row.getByRole('button', { name: 'Aufnahme für M löschen' }).click();
  await expect(row.getByRole('button', { name: 'Aufnahme für M löschen' })).toBeDisabled();
  await row.getByRole('button', { name: 'M anhören' }).click();
  await expect.poll(async () => (await state(page)).spoken.at(-1)).toEqual({ source: 'clip', text: 'M wie Maus' });
});

test('ein Gerät ohne Aufnahmefunktion bekommt eine Erklärung', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'MediaRecorder', { value: undefined, configurable: true });
  });
  await openGame(page);
  await openParents(page);
  const record = page.locator('[data-letter="A"]').getByRole('button', { name: 'A aufnehmen' });
  await record.click();
  await expect(area(page).getByRole('status')).toContainText('Dieses Gerät kann hier nicht aufnehmen');
  await expect(record).toHaveAttribute('aria-pressed', 'false');
});

for (const name of ['NotFoundError', 'OverconstrainedError']) {
  test(`ein fehlendes Mikrofon wird erklärt (${name})`, async ({ page, browserName }) => {
    if (browserName === 'webkit') await simulateMicrophone(page);
    await page.addInitScript((errorName) => {
      MediaDevices.prototype.getUserMedia = () => Promise.reject(new DOMException('nein', errorName));
    }, name);
    await openGame(page);
    await openParents(page);
    await page.locator('[data-letter="A"]').getByRole('button', { name: 'A aufnehmen' }).click();
    await expect(area(page).getByRole('status')).toHaveText('Es wurde kein Mikrofon gefunden.');
  });
}

test('ein verbotenes Mikrofon wird erklärt', async ({ page, browserName }) => {
  if (browserName === 'webkit') await simulateMicrophone(page);
  await page.addInitScript(() => {
    MediaDevices.prototype.getUserMedia = () => Promise.reject(new DOMException('nein', 'NotAllowedError'));
  });
  await openGame(page);
  await openParents(page);
  await page.locator('[data-letter="A"]').getByRole('button', { name: 'A aufnehmen' }).click();
  await expect(area(page).getByRole('status')).toContainText('Mikrofon ist nicht erlaubt');
});
