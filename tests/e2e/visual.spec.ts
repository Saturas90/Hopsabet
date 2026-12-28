import { expect, type Page, test } from '@playwright/test';
import { WORLD_IDS } from '../../src/core/catalog';
import { autoplay, LEVELS, openGame, openMap, seedSave, state, TEST_NAME, waitForFinish } from './helpers';

/** Bildschirmgrößen für die Sichtprüfung. WebKit prüft die iPad-Formate, Chromium alle. */
const SIZES = {
  'handy-quer': { width: 863, height: 360 },
  'handy-hoch': { width: 412, height: 839 },
  'ipad-quer': { width: 1080, height: 810 },
  'ipad-hoch': { width: 810, height: 1080 },
  'klein-quer': { width: 568, height: 320 },
  'klein-hoch': { width: 320, height: 568 },
} as const;
type SizeName = keyof typeof SIZES;

/** Sehr kleine Handys nur für Menüs und Tafeln: Das Spielfeld skaliert mit, dort ändert sich nichts. */
function sizesFor(browserName: string, name: string): SizeName[] {
  return (Object.keys(SIZES) as SizeName[]).filter(
    (size) => (browserName !== 'webkit' || size.startsWith('ipad')) && !(size.startsWith('klein') && name.includes('level')),
  );
}

/** Alle sichtbaren Knöpfe: groß genug, ganz im Bild, nirgends übereinander. */
async function checkButtons(page: Page): Promise<void> {
  const problems = await page.evaluate(() => {
    const found: string[] = [];
    const buttons = [...document.querySelectorAll<HTMLElement>('button, input, .switch')].filter(
      (node) => node.offsetParent !== null && !node.closest('.scroll') && getComputedStyle(node).pointerEvents !== 'none',
    );
    const boxes = buttons.map((node) => ({ name: node.getAttribute('aria-label') ?? node.id, box: node.getBoundingClientRect() }));
    for (const [i, { name, box }] of boxes.entries()) {
      if (box.width < 64 || box.height < 64) found.push(`${name}: nur ${box.width} × ${box.height}`);
      if (box.left < 0 || box.top < 0 || box.right > window.innerWidth || box.bottom > window.innerHeight) found.push(`${name}: ragt aus dem Bild`);
      for (const other of boxes.slice(i + 1)) {
        const o = other.box;
        if (box.left < o.right && o.left < box.right && box.top < o.bottom && o.top < box.bottom) {
          // Unter einer Tafel darf die Leiste liegen, sie ist dann verdeckt.
          const covered = document.querySelector('.overlay:not([hidden])') !== null;
          if (!covered) found.push(`${name} und ${other.name} überlappen sich`);
        }
      }
    }
    return found;
  });
  expect(problems).toEqual([]);
}

/** Alles in einer Tafel oder Übersicht liegt vollständig im Bild. */
async function checkInside(page: Page, selector: string): Promise<void> {
  const outside = await page.evaluate((sel) => {
    return [...document.querySelectorAll(sel)]
      .map((node) => node.getBoundingClientRect())
      .filter((box) => box.width > 0 && (box.left < -1 || box.top < -1 || box.right > window.innerWidth + 1 || box.bottom > window.innerHeight + 1))
      .map((box) => `${box.left}|${box.top}|${box.right}|${box.bottom}`);
  }, selector);
  expect(outside).toEqual([]);
}

/**
 * Alle Level sind groß genug, ragen seitlich nicht heraus und lassen sich in die
 * Mitte holen, wo nichts sie verdeckt. Außer auf dem iPad im Hochformat muss man dafür scrollen.
 */
async function checkPlanets(page: Page): Promise<void> {
  // Auf dem iPad sind alle drei Stufen auf einmal zu sehen, im Hochformat auch das Namenslevel.
  const { width, height } = page.viewportSize() ?? { width: 0, height: 0 };
  if (Math.min(width, height) >= 768) {
    await page.locator('.map').evaluate((node) => node.scrollTo(0, 0));
    await checkInside(page, height > width ? '.planet, .planet-word svg, .stage-sign' : '.stage:not(.name) :is(.planet, .planet-word svg, .stage-sign)');
  }
  const problems = await page.evaluate(() => {
    const found = [...document.querySelectorAll<HTMLElement>('.planet')].flatMap((planet) => {
      planet.scrollIntoView({ block: 'center' });
      const box = planet.getBoundingClientRect();
      const name = planet.getAttribute('aria-label') ?? '';
      const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
      const bad: string[] = [];
      if (box.width < 64 || box.height < 64) bad.push(`${name}: zu klein`);
      if (box.left < 0 || box.right > window.innerWidth || box.top < 0 || box.bottom > window.innerHeight) bad.push(`${name}: nicht ganz zu sehen`);
      if (!planet.contains(hit)) bad.push(`${name}: verdeckt`);
      const word = planet.querySelector('.planet-word svg')?.getBoundingClientRect();
      if (word && (word.left < 0 || word.right > window.innerWidth)) bad.push(`${name}: Wort ragt heraus`);
      return bad;
    });
    document.querySelector('.map')?.scrollTo(0, 0);
    return found;
  });
  expect(problems).toEqual([]);
}

async function shots(page: Page, project: string, browserName: string, name: string, check?: () => Promise<void>): Promise<void> {
  for (const size of sizesFor(browserName, name)) {
    await page.setViewportSize(SIZES[size]);
    await page.waitForTimeout(250);
    await page.screenshot({ path: `screenshots/${project}/${size}/${name}.png` });
    await checkButtons(page);
    await check?.();
  }
}

test('Menüs in allen Größen', async ({ page, browserName }, info) => {
  await seedSave(page, { done: ['mama', 'oma', 'lama', 'lok', 'bus', 'wind'], name: TEST_NAME });
  await openGame(page);
  const project = info.project.name;
  await shots(page, project, browserName, '01-start', async () => {
    await checkInside(page, '.logo svg, .world-scene, .world-hero svg, .world-play');
    // Der Schriftzug liegt unter keinem Knopf.
    const hidden = await page.evaluate(() => {
      const logo = document.querySelector('.logo svg')?.getBoundingClientRect();
      if (!logo) return ['Schriftzug fehlt'];
      return [...document.querySelectorAll('.start button')]
        .filter((node) => {
          const box = node.getBoundingClientRect();
          return box.left < logo.right && logo.left < box.right && box.top < logo.bottom && logo.top < box.bottom;
        })
        .map((node) => node.getAttribute('aria-label'));
    });
    expect(hidden).toEqual([]);
  });
  for (const world of WORLD_IDS) {
    await openMap(page, world);
    await shots(page, project, browserName, `02-uebersicht-${world}`, () => checkPlanets(page));
    await page.getByRole('button', { name: 'Startseite' }).click();
  }
  await page.setViewportSize(SIZES['ipad-quer']);
  const gate = await page.getByRole('button', { name: /^Elternbereich/ }).boundingBox();
  if (!gate) throw new Error('Elternknopf fehlt');
  await page.mouse.move(gate.x + 30, gate.y + 30);
  await page.mouse.down();
  await expect(page.getByRole('region', { name: 'Elternbereich' })).toBeVisible();
  await page.mouse.up();
  await shots(page, project, browserName, '30-eltern');
  // Auch im Elternbereich sind alle Tippflächen mindestens 64 px groß, und nichts ragt seitlich heraus.
  const small = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('.parents button, .parents #child-name, .parents .switch')]
      .map((node) => ({ label: node.getAttribute('aria-label') ?? node.textContent, box: node.getBoundingClientRect() }))
      .filter(({ box }) => box.width < 64 || box.height < 64 || box.right > window.innerWidth)
      .map(({ label }) => label),
  );
  expect(small).toEqual([]);
  await page.locator('.letters').scrollIntoViewIfNeeded();
  await page.evaluate(() => document.querySelector('.parents .scroll')?.scrollBy(0, 420));
  await shots(page, project, browserName, '31-eltern-laute', async () => {
    // Zu jeder Zeile ist der Buchstabe zu sehen.
    const widths = await page.locator('.letter-row .glyph svg').evaluateAll((all) => all.map((svg) => svg.getBoundingClientRect().width));
    expect(widths).toHaveLength(30);
    expect(Math.min(...widths)).toBeGreaterThanOrEqual(24);
  });
});

LEVELS.forEach(({ world, number, level }) => {
  test(`${world} ${number} (${level.word}) in allen Größen`, async ({ page, browserName }, info) => {
    await seedSave(page, { unlockAll: true, name: TEST_NAME });
    await openGame(page);
    await openMap(page, world);
    // Das Segment mit den meisten Dingen zeigt am ehesten Überlagerungen.
    const busy = level.segments.map(({ normal: n }) => n.gaps.length + n.stones.length + 2 * n.platforms.length + n.decoys.length);
    const index = busy.indexOf(Math.max(...busy));
    const target = level.segments[index]?.normal.target ?? { x: 600, y: 0 };
    await autoplay(page, 12);
    const stopAt = Math.max(120, target.x - 300);
    await page.evaluate(([segment, x]) => window.hopsabetTest?.freezeAt(segment, x), [index, stopAt] as const);
    await page.locator(`[data-level="${number}"]`).click();
    await expect.poll(async () => {
      const s = await state(page);
      return s.letterIndex === index && s.x >= stopAt;
    }, { timeout: 180_000 }).toBe(true);
    await shots(page, info.project.name, browserName, `${world}-level-${String(number).padStart(2, '0')}`, () => checkInside(page, '.tile'));
  });
});

for (const world of WORLD_IDS) {
  test(`${world}: Tafeln in allen Größen`, async ({ page, browserName }, info) => {
    const project = info.project.name;
    await openGame(page);
    await openMap(page, world);
    await autoplay(page, 12);
    await page.locator('[data-level="1"]').click();
    await page.keyboard.press('Escape');
    await shots(page, project, browserName, `40-pause-${world}`, () => checkInside(page, '.overlay:not([hidden]) .panel'));
    await page.getByRole('button', { name: 'Weiterspielen' }).click();
    for (let level = 1; level <= 3; level++) {
      await expect.poll(async () => (await state(page)).screen, { timeout: 180_000 }).toBe('finish');
      if (level === 1) {
        await waitForFinish(page);
        await page.waitForTimeout(1200);
        await shots(page, project, browserName, `41-geschafft-${world}`, () => checkInside(page, '.overlay:not([hidden]) .panel'));
      }
      await page.getByRole('button', { name: 'Nächstes Level' }).click();
    }
    await shots(page, project, browserName, `42-pause-vorschlag-${world}`, () => checkInside(page, '.overlay:not([hidden]) .panel'));
    await page.getByRole('button', { name: 'Pause machen' }).click();
    await shots(page, project, browserName, `43-schlaf-${world}`);
  });
}
