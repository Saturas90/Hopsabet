import { createReadStream, existsSync, readdirSync, statSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';
import { autoplay, openMap, state, waitForFinish } from './helpers';

const DIST = fileURLToPath(new URL('../../dist/', import.meta.url));
const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webmanifest': 'application/manifest+json',
};

/** Eigener Server für diesen Test, damit er wirklich abgeschaltet werden kann. */
async function serveDist(): Promise<{ url: string; bytes: () => number; stop: () => Promise<void> }> {
  let bytes = 0;
  const server: Server = createServer((request, response) => {
    const path = normalize(new URL(request.url ?? '/', 'http://x').pathname.replace(/^\/Hopsabet\//, '/'));
    const file = join(DIST, path === '/' ? 'index.html' : path);
    if (!file.startsWith(DIST) || !existsSync(file) || !statSync(file).isFile()) {
      response.writeHead(404).end();
      return;
    }
    bytes += statSync(file).size;
    response.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
    createReadStream(file).pipe(response);
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address() as AddressInfo;
  return {
    url: `http://127.0.0.1:${port}/Hopsabet/?test=1`,
    bytes: () => bytes,
    stop: () =>
      new Promise((resolve) => {
        server.close(() => resolve());
        server.closeAllConnections();
      }),
  };
}

test('nach dem ersten Laden startet und läuft das Spiel ohne Server', async ({ page }) => {
  const server = await serveDist();
  await page.goto(server.url);
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  // Alles zusammen, was über die Leitung ging: Seite plus Vorrat des Service Workers.
  expect(server.bytes()).toBeLessThan(5 * 1024 * 1024);
  await server.stop();
  await expect(page.request.get(server.url)).rejects.toThrow();

  await page.reload();
  await page.waitForFunction(() => window.hopsabetTest !== undefined);
  await autoplay(page, 12);
  for (const [world, word] of [
    ['weltraum', 'MAMA'],
    ['zuege', 'LOK'],
  ] as const) {
    await openMap(page, world);
    await page.locator('[data-level="1"]').click();
    await waitForFinish(page);
    expect(await state(page)).toMatchObject({ world, level: word, collected: word.length });
    await page.locator('.finish').getByRole('button', { name: 'Level wählen' }).click();
    await page.getByRole('button', { name: 'Startseite' }).click();
  }
});

test('der ganze Build ist kleiner als 5 MB', () => {
  const size = (dir: string): number =>
    readdirSync(dir, { withFileTypes: true }).reduce(
      (sum, entry) => sum + (entry.isDirectory() ? size(join(dir, entry.name)) : statSync(join(dir, entry.name)).size),
      0,
    );
  expect(size(DIST)).toBeLessThan(5 * 1024 * 1024);
});
