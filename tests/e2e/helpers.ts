import { readdirSync, readFileSync } from 'node:fs';
import { expect, type Page } from '@playwright/test';
import { buildNameLevel, WORLD_IDS, type WorldId } from '../../src/core/catalog';
import { type Level, parseLevel } from '../../src/core/level';
import { solve } from '../../src/core/solver';
import type { TestState } from '../../src/test-access';

/** Erfundener Name für das Namenslevel, mit Umlaut und ß. */
export const TEST_NAME = 'JÖßI';

/** Platz des Namenslevels: hinter den drei Stufen mit je sechs Leveln. */
export const NAME_LEVEL = 19;

const dir = new URL('../../src/levels/', import.meta.url);

function levelsOf(world: WorldId): readonly Level[] {
  const files = readdirSync(new URL(`${world}/`, dir)).filter((f) => f.endsWith('.json')).sort();
  return [
    ...files.map((f) => parseLevel(JSON.parse(readFileSync(new URL(`${world}/${f}`, dir), 'utf8')))),
    buildNameLevel(world, TEST_NAME),
  ];
}

/** Alle Level aller Welten mit ihrem Platz in der Übersicht. */
export const LEVELS: readonly { readonly world: WorldId; readonly number: number; readonly level: Level }[] = WORLD_IDS.flatMap((world) =>
  levelsOf(world).map((level, i) => ({ world, number: i + 1, level })),
);

/** So viele Tipps braucht der Solver für das ganze Level. */
export function plannedJumps(level: Level): number {
  return level.segments.reduce((sum, s) => sum + (solve(s.normal)?.jumps.length ?? 0), 0);
}

export interface SavedState {
  done?: string[];
  name?: string;
  unlockAll?: boolean;
  muted?: boolean;
}

/** Legt einen Spielstand an, aber nur beim ersten Laden: Neuladen soll den echten Stand zeigen. */
export async function seedSave(page: Page, saved: SavedState): Promise<void> {
  await page.addInitScript((text) => {
    if (window.localStorage.getItem('hopsabet') === null) window.localStorage.setItem('hopsabet', text);
  }, JSON.stringify(saved));
}

/** Sammelt Fehler der Seite und Aufrufe fremder Server. Am Testende muss beides leer sein. */
export function watch(page: Page): { errors: string[]; foreign: string[] } {
  const seen = { errors: [] as string[], foreign: [] as string[] };
  page.on('pageerror', (e) => seen.errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') seen.errors.push(m.text());
  });
  page.on('request', (r) => {
    const url = new URL(r.url());
    if (!['127.0.0.1', ''].includes(url.hostname)) seen.foreign.push(r.url());
  });
  return seen;
}

export async function openGame(page: Page, query = '?test=1'): Promise<void> {
  await page.goto(`./${query}`);
  await expect(page.locator('body')).toHaveClass(/ready/);
  if (query === '?test=1') await page.waitForFunction(() => window.hopsabetTest !== undefined);
}

export function state(page: Page): Promise<TestState> {
  return page.evaluate(() => {
    if (!window.hopsabetTest) throw new Error('kein Test-Zugang');
    return window.hopsabetTest.state();
  });
}

/** Tippt auf dem Startbild die Karte einer Welt an. */
export async function openMap(page: Page, world: WorldId = 'weltraum'): Promise<void> {
  await page.locator(`[data-world="${world}"]`).click();
  await expect(page.locator('.map')).toBeVisible();
}

export async function autoplay(page: Page, speed: number): Promise<void> {
  // Der Test-Zugang lädt nach der Seite. Direkt nach einem Neuladen ist er manchmal noch nicht da.
  await page.waitForFunction(() => window.hopsabetTest !== undefined);
  await page.evaluate((factor) => {
    window.hopsabetTest?.autoplay(true);
    window.hopsabetTest?.setSpeed(factor);
  }, speed);
}

export async function waitForFinish(page: Page): Promise<void> {
  await expect(page.locator('.finish')).toBeVisible({ timeout: 300_000 });
}
