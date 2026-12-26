import type { Art } from '../art/svg';
import { scatter } from './scatter';

/** Rundliche Wolke mit flachem Bauch, w breit und etwa halb so hoch. */
export const cloud = (x: number, y: number, w: number, opacity = 1, shade = '#d7e9f7'): string =>
  `<g transform="translate(${x} ${y}) scale(${(w / 100).toFixed(3)})" opacity="${opacity}"><path d="M16 50C4 50 0 41 3 34C6 27 13 25 18 27C20 13 33 6 45 10C52 1 71 2 76 16C88 13 98 22 97 34C96 45 88 50 80 50Z" fill="#fff"/>` +
  `<path d="M16 50C4 50 0 41 3 34C10 43 22 42 30 39C42 46 58 45 68 39C80 44 92 41 97 32C97 44 88 50 80 50Z" fill="${shade}"/></g>`;

/** Wolkenhimmel, in beide Richtungen kachelbar. `spots` sind die linken oberen Ecken der Wolken. */
export function clouds(
  seed: number,
  spots: readonly (readonly [number, number])[],
  options: { readonly min: number; readonly max: number; readonly opacity: number; readonly shade?: string },
): Art {
  const { min, max, opacity, shade } = options;
  const rnd = scatter(seed);
  const body = spots.map(([x, y]) => cloud(x, y, Math.round(min + rnd() * (max - min)), opacity, shade)).join('');
  return { w: 640, h: 640, body };
}
