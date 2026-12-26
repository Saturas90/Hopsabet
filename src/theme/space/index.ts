import type { Art } from '../../art/svg';
import { scatter } from '../scatter';
import type { Theme } from '../types';
import { foot, hero, heroBlink, heroFull, heroSleeping, thrust } from './hero';

function stars(seed: number, count: number, min: number, max: number, colors: readonly string[]): Art {
  const rnd = scatter(seed);
  let body = '';
  for (let i = 0; i < count; i++) {
    const r = min + rnd() * (max - min);
    const x = r + rnd() * (512 - 2 * r);
    const y = r + rnd() * (512 - 2 * r);
    const color = colors[i % colors.length] ?? '#fff';
    body += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${color}" opacity="${(0.45 + rnd() * 0.5).toFixed(2)}"/>`;
  }
  return { w: 512, h: 512, body };
}

/** Ferne Mondhügel. Anfang und Ende haben dieselbe Höhe, damit die Kachel nahtlos ist. */
const hills: Art = {
  w: 1024,
  h: 220,
  body:
    '<path d="M0 120C90 60 170 70 250 120S420 190 520 130S700 40 800 90S960 150 1024 120V220H0Z" fill="#3b2f7d"/>' +
    '<path d="M0 170C120 130 220 150 330 180S560 200 660 165S880 140 1024 170V220H0Z" fill="#4a3b96"/>' +
    '<g fill="#33286f"><ellipse cx="180" cy="122" rx="34" ry="10"/><ellipse cx="770" cy="112" rx="40" ry="12"/><ellipse cx="620" cy="134" rx="18" ry="6"/></g>',
};

const stone: Art = {
  w: 60,
  h: 48,
  body:
    '<path d="M6 46C0 34 6 18 18 10C28 2 44 4 51 15C58 26 60 38 54 46Z" fill="#e4573d"/>' +
    '<path d="M6 46C3 40 3 32 6 25C16 40 38 42 56 34C57 39 57 43 54 46Z" fill="#b93b2b"/>' +
    '<ellipse cx="24" cy="19" rx="7" ry="5" fill="#c5442f"/><ellipse cx="42" cy="26" rx="5" ry="4" fill="#c5442f"/>' +
    '<path d="M15 17C19 12 24 9 30 9" fill="none" stroke="#ffa184" stroke-width="4" stroke-linecap="round"/>',
};

function planet(size: number, base: string, shade: string, extra: string): Art {
  const c = size / 2;
  const r = size * 0.36;
  return {
    w: size,
    h: size,
    body:
      `<circle cx="${c}" cy="${c}" r="${r}" fill="${base}"/>` +
      `<path d="M${c + r * 0.5} ${c - r * 0.866}A${r} ${r} 0 1 1 ${c - r * 0.866} ${c + r * 0.5}A${r * 1.15} ${r * 1.15} 0 0 0 ${c + r * 0.5} ${c - r * 0.866}Z" fill="${shade}"/>` +
      extra,
  };
}

const ring = (c: number, rx: number, color: string): string =>
  `<path d="M${c - rx} ${c + 14}C${c - rx * 0.6} ${c + 40} ${c + rx * 0.7} ${c + 14} ${c + rx} ${c - 22}" fill="none" stroke="${color}" stroke-width="9" stroke-linecap="round"/>`;

const planets: readonly Art[] = [
  planet(200, '#ff8fb1', '#e0678f', ring(100, 90, '#ffd9a0')),
  planet(140, '#5fd0c5', '#38a99f', '<circle cx="58" cy="58" r="10" fill="#48bcb1"/><circle cx="84" cy="80" r="7" fill="#48bcb1"/>'),
  planet(110, '#ffd166', '#eeb03f', '<circle cx="48" cy="48" r="7" fill="#f5be4e"/>'),
];

const TILE_COLORS: readonly (readonly [string, string])[] = [
  ['#ffd166', '#eeb03f'],
  ['#ff9f6e', '#e87d4b'],
  ['#ff8fb1', '#e0678f'],
  ['#c39bff', '#9f72e6'],
  ['#8fa8ff', '#6c86e4'],
  ['#66c7ff', '#3fa3e0'],
  ['#5fd0c5', '#38a99f'],
  ['#8fdc7a', '#67b954'],
  ['#d6e06a', '#b3be45'],
  ['#ffb3a0', '#e48c77'],
  ['#ffa3dc', '#df7abb'],
  ['#ffe9a8', '#ecc96a'],
];

function levelTile(n: number): Art {
  const [base, shade] = TILE_COLORS[n % TILE_COLORS.length] ?? ['#fff', '#ccc'];
  return {
    w: 100,
    h: 100,
    body:
      `<circle cx="50" cy="50" r="47" fill="${shade}"/><circle cx="47" cy="46" r="42" fill="${base}"/>` +
      `<circle cx="22" cy="66" r="6" fill="${shade}" opacity=".6"/><circle cx="76" cy="26" r="5" fill="${shade}" opacity=".6"/>`,
  };
}

const card: Art = {
  w: 250,
  h: 200,
  body:
    '<defs><linearGradient id="card-space" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c1552"/><stop offset="1" stop-color="#6a47b4"/></linearGradient></defs>' +
    '<rect width="250" height="200" fill="url(#card-space)"/>' +
    '<g fill="#fff"><circle cx="28" cy="30" r="2.500"/><circle cx="66" cy="62" r="2"/><circle cx="96" cy="22" r="2"/><circle cx="150" cy="34" r="2.500"/><circle cx="228" cy="96" r="2"/><circle cx="22" cy="104" r="2"/></g>' +
    '<circle cx="200" cy="50" r="24" fill="#ff8fb1"/><path d="M164 60C176 76 220 62 236 38" fill="none" stroke="#ffd9a0" stroke-width="6" stroke-linecap="round"/><circle cx="42" cy="76" r="11" fill="#5fd0c5"/>' +
    '<ellipse cx="125" cy="214" rx="200" ry="56" fill="#a58fe0"/><path d="M-20 178A200 56 0 0 1 270 178" fill="none" stroke="#e6dcff" stroke-width="7"/>' +
    '<ellipse cx="40" cy="186" rx="18" ry="5" fill="#8f79d0"/><ellipse cx="206" cy="190" rx="14" ry="4" fill="#8f79d0"/>',
};

/** Weltraum: Lumi, ein kleines rundes Wesen im Glashelm, hüpft über violette Monde. */
export const spaceTheme: Theme = {
  id: 'weltraum',
  colors: {
    sky: ['#140f3d', '#2b1f6b', '#5a3a9c'],
    ground: { kind: 'moon', rim: 0xe6dcff, body: 0xa58fe0, deep: 0x8069c4, crater: 0x8f79d0 },
    platform: { kind: 'hover', top: 0x9af5e6, side: 0x35b8b0, glow: 0x7af0ff },
    hole: { color: 0x120b38, alpha: 0.82, top: 26 },
    tapZone: 0xffe27a,
    bubble: { fill: '#fffdf2', ring: '#ffc83d', ink: '#1d1650' },
    confetti: [0xffd166, 0xff8fb1, 0x5fd0c5, 0x8fa8ff, 0xffffff],
    ui: {
      panel: '#241a5e',
      button: '#ffffff',
      buttonShade: '#b9aee6',
      buttonInk: '#2b1f6b',
      accent: '#ffc83d',
      accentShade: '#d9920f',
      good: '#4fd18b',
      muted: '#8d7fd0',
      text: '#ffffff',
      shade: '20 15 61',
    },
  },
  gait: 'legs',
  chimney: null,
  propeller: null,
  cheer: 'fanfare',
  floaterAlpha: 0.5,
  art: {
    hero,
    heroBlink,
    foot,
    thrust,
    heroFull,
    heroSleeping,
    stone,
    spark: { w: 12, h: 12, body: '<path d="M6 0C6.600 4 8 5.400 12 6C8 6.600 6.600 8 6 12C5.400 8 4 6.600 0 6C4 5.400 5.400 4 6 0Z" fill="#fff3c4"/>' },
    skyFar: stars(77, 70, 0.8, 1.8, ['#ffffff', '#cfd6ff']),
    skyNear: stars(4242, 22, 1.8, 3.4, ['#ffffff', '#ffe9a8', '#bfe9ff']),
    hills,
    floaters: planets,
    card,
    levelTile,
  },
};
