/** Zeichnet die App-Symbole aus der Figur. Aufruf: npm run icons */
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { spaceTheme } from '../src/theme/space';

const dir = new URL('../public/icons/', import.meta.url);
mkdirSync(dir, { recursive: true });

const { heroFull } = spaceTheme.art;
const [top, middle, bottom] = spaceTheme.colors.sky;

/** `inset` = Anteil Rand um die Figur. Maskierbare Symbole brauchen mehr, weil Android sie rund zuschneidet. */
function icon(inset: number, round: number): string {
  const size = 512 * (1 - 2 * inset);
  const scale = size / heroFull.h;
  const x = (512 - heroFull.w * scale) / 2;
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">' +
    `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset=".6" stop-color="${middle}"/><stop offset="1" stop-color="${bottom}"/></linearGradient>` +
    `<clipPath id="c"><rect width="512" height="512" rx="${round}"/></clipPath></defs><g clip-path="url(#c)"><rect width="512" height="512" fill="url(#g)"/>` +
    '<g fill="#fff"><circle cx="70" cy="92" r="5"/><circle cx="430" cy="66" r="6"/><circle cx="462" cy="210" r="4"/><circle cx="46" cy="262" r="4"/><circle cx="140" cy="44" r="4"/></g>' +
    '<ellipse cx="256" cy="520" rx="330" ry="96" fill="#a58fe0"/><path d="M-20 474A330 96 0 0 1 532 474" fill="none" stroke="#e6dcff" stroke-width="12"/>' +
    `<g transform="translate(${x} ${512 * inset - 6}) scale(${scale})">${heroFull.body}</g></g></svg>`
  );
}

writeFileSync(new URL('icon.svg', dir), icon(0.12, 112));

const browser = await chromium.launch();
const page = await browser.newPage();
const draw = async (file: string, size: number, svg: string): Promise<void> => {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<style>body{margin:0}svg{display:block;width:100vw;height:100vh}</style>${svg}`);
  writeFileSync(new URL(file, dir), await page.screenshot({ omitBackground: true }));
};
await draw('icon-192.png', 192, icon(0.12, 112));
await draw('icon-512.png', 512, icon(0.12, 112));
await draw('maskable-512.png', 512, icon(0.2, 0));
await draw('apple-touch-icon.png', 180, icon(0.14, 0));
await browser.close();
