import type { Art } from '../../art/svg';
import { cloud, clouds } from '../clouds';
import type { Theme } from '../types';
import { foot, hero, heroBlink, heroFull, heroSleeping, propeller, thrust } from './plane';

/** Ton der Wolkenbäuche im Morgenlicht. */
const CLOUD_SHADE = '#e3dcfb';

const mountain = (x: number, y: number, s: number): string =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-120 120L-30 14C-14 -4 4 -4 18 14L120 120Z" fill="#9c9be0"/><path d="M4 0C10 2 14 8 18 14L120 120H30C36 80 26 40 4 0Z" fill="#8987d3"/>` +
  '<path d="M-52 40L-30 14C-14 -4 4 -4 18 14L44 41L26 36L12 48L-6 34L-24 48L-34 36Z" fill="#fff"/><path d="M4 0C10 2 14 8 18 14L44 41L26 36L16 44C16 26 12 12 4 0Z" fill="#e3e1fb"/></g>';

/** Kontrollturm mit Glaskanzel. */
const tower = (x: number, y: number, s: number): string =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-9 0L-6 -62H6L9 0Z" fill="#fff4e4"/><path d="M1 0V-62H6L9 0Z" fill="#e6d3c6"/><path d="M-20 -84H20L14 -62H-14Z" fill="#4a7de0"/><path d="M-17 -80H17L14.500 -70H-14.500Z" fill="#bfe6ff"/><path d="M-6 -80V-70M6 -80V-70" stroke="#4a7de0" stroke-width="2.500"/>` +
  '<rect x="-22" y="-90" width="44" height="7" rx="3" fill="#ff7a68"/><path d="M0 -90V-104" stroke="#46536e" stroke-width="3" stroke-linecap="round"/><circle cx="0" cy="-105" r="3.500" fill="#ff7a68"/></g>';

/** Halle mit rundem Dach, daraus schaut ein Flugzeug. */
const hangar = (x: number, y: number, s: number): string =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-56 0V-22C-56 -48 -30 -58 0 -58S56 -48 56 -22V0Z" fill="#ff9d7a"/><path d="M-44 0V-20C-44 -38 -24 -46 0 -46S44 -38 44 -20V0Z" fill="#5b5894"/>` +
  '<path d="M-30 -14H30" stroke="#dfe3f7" stroke-width="5" stroke-linecap="round"/><path d="M0 -34V-20" stroke="#ff7a68" stroke-width="5" stroke-linecap="round"/><circle cx="0" cy="-14" r="10" fill="#fff"/><path d="M-6 -17H6" stroke="#4a7de0" stroke-width="4" stroke-linecap="round"/><path d="M-5 -4V0M5 -4V0" stroke="#2f2c5c" stroke-width="4"/></g>';

/** Flughafengebäude mit Fensterband. */
const terminal = (x: number, y: number, s: number): string =>
  `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-80" y="-30" width="160" height="32" fill="#fff4e4"/><path d="M-88 -30C-50 -50 40 -50 88 -34V-28H-88Z" fill="#4a7de0"/><path d="M-70 -14H70" stroke="#8cc9f5" stroke-width="13" stroke-dasharray="17 5"/></g>`;

/** Abgestelltes Passagierflugzeug. */
const airliner = (x: number, y: number, s: number): string =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-46 -16L-58 -42H-44L-28 -18Z" fill="#ff7a68"/><path d="M-52 -18C-46 -22 -38 -23 -30 -23H34C46 -23 54 -17 54 -12S46 -4 36 -4H-26C-38 -4 -48 -10 -52 -18Z" fill="#fff"/><path d="M-51 -16C-44 -11 -34 -9 -24 -9H53C50 -5 44 -4 36 -4H-26C-38 -4 -47 -9 -51 -16Z" fill="#d9d8f2"/>` +
  '<path d="M-24 -16H30" stroke="#4a7de0" stroke-width="4" stroke-dasharray="4 5"/><path d="M-4 -10H14L-8 0H-18Z" fill="#ff7a68"/><path d="M-14 -4V0M34 -4V0" stroke="#46536e" stroke-width="4"/></g>';

/**
 * Berge und davor der Flughafen. Anfang und Ende haben dieselbe Höhe, damit die Kachel nahtlos ist.
 * Unten bleibt ein Streifen frei, sonst schimmert die Wiese als Linie über den oberen Rand der Kachel.
 */
const hills: Art = {
  w: 1024,
  h: 220,
  body:
    '<path d="M0 118C60 104 120 108 190 118S340 130 430 116S640 104 730 116S930 132 1024 118V216H0Z" fill="#b3b2ee"/>' +
    mountain(150, 58, 0.86) +
    mountain(262, 88, 0.6) +
    mountain(560, 74, 0.72) +
    mountain(812, 50, 0.94) +
    mountain(924, 92, 0.56) +
    '<path d="M0 158C120 142 240 146 360 156S620 166 740 154S920 172 1024 158V216H0Z" fill="#8fd3b4"/>' +
    tower(300, 158, 0.82) +
    terminal(404, 162, 0.8) +
    hangar(664, 164, 0.72) +
    airliner(118, 158, 0.86) +
    '<path d="M0 182C160 166 300 172 440 184S700 192 820 180S960 188 1024 182V216H0Z" fill="#74c39d"/>',
};

/** Leitkegel auf der Startbahn. */
const stone: Art = {
  w: 60,
  h: 48,
  body:
    '<rect x="5" y="38" width="50" height="9" rx="4" fill="#d94a1e"/><path d="M24 5C25 1 35 1 36 5L47 40H13Z" fill="#ff7a2e"/><path d="M33 1.800C34.500 2.500 35.600 3.500 36 5L47 40H37Z" fill="#dd5a1a"/>' +
    '<path d="M20.500 16H39.500L42.600 26H17.400Z" fill="#fff"/><path d="M34.500 16H39.500L42.600 26H36Z" fill="#dfe3f0"/><path d="M13.700 38L14.900 34H45.100L46.300 38Z" fill="#fff"/><path d="M37.500 34H45.100L46.300 38H38Z" fill="#dfe3f0"/>',
};

const zeppelin: Art = {
  w: 200,
  h: 110,
  body:
    '<path d="M30 48L6 22C4 18 6 14 11 14H30L52 36ZM30 52L6 78C4 82 6 86 11 86H30L52 64Z" fill="#ff7a68"/><rect x="82" y="82" width="52" height="18" rx="8" fill="#5b5894"/><path d="M92 91H126" stroke="#ffe9a8" stroke-width="6" stroke-dasharray="7 5"/>' +
    '<path d="M22 50C40 22 78 12 116 12C160 12 194 30 194 50S160 88 116 88C78 88 40 78 22 50Z" fill="#fff"/><path d="M22 50C58 62 150 66 194 50C194 70 160 88 116 88C78 88 40 78 22 50Z" fill="#dcd7f7"/><path d="M60 22C52 40 52 60 60 78L72 82C62 62 62 38 72 18ZM150 17C162 36 162 64 150 83L162 78C172 60 172 40 162 22Z" fill="#ffc83d"/>',
};

const kite: Art = {
  w: 110,
  h: 160,
  body:
    '<path d="M55 6L96 50L55 100L14 50Z" fill="#ffc83d"/><path d="M55 6L96 50H55Z" fill="#ff7a68"/><path d="M14 50H55V100Z" fill="#4a7de0"/><path d="M55 6V100M14 50H96" stroke="#fff" stroke-width="3"/>' +
    '<path d="M55 100C70 112 40 124 54 136S66 150 60 156" fill="none" stroke="#5b5894" stroke-width="3" stroke-linecap="round"/><path d="M58 112L70 104V120ZM58 112L46 104V120ZM53 134L65 126V142ZM53 134L41 126V142Z" fill="#ff8fb1"/>',
};

const bigCloud: Art = { w: 190, h: 110, body: cloud(5, 6, 180, 1, CLOUD_SHADE) };

const TILE_COLORS: readonly (readonly [string, string])[] = [
  ['#9fd4ff', '#6fb2ea'],
  ['#ffd98a', '#eeb950'],
  ['#c7c4ff', '#a09be8'],
  ['#ffc4b8', '#ef9a8a'],
  ['#a5e6cd', '#72c8a6'],
  ['#ffe9a8', '#ecc96a'],
  ['#ffc9e0', '#ec9cc0'],
  ['#b5dcff', '#86b7ea'],
  ['#d3ec9f', '#abcf68'],
  ['#ffd0a0', '#eca769'],
  ['#a8e8ea', '#6cc6ca'],
  ['#fff0c4', '#e8cd86'],
];

/** Rundes Kabinenfenster, dahinter bunter Himmel mit einer kleinen Wolke. */
function levelTile(n: number): Art {
  const [base, shade] = TILE_COLORS[n % TILE_COLORS.length] ?? ['#fff', '#ccc'];
  return {
    w: 100,
    h: 100,
    body:
      '<circle cx="50" cy="50" r="49" fill="#b4b9dc"/><circle cx="49" cy="48.500" r="46.500" fill="#fff"/><circle cx="50" cy="50" r="40" fill="#cfd3ec"/>' +
      `<circle cx="50" cy="50" r="38" fill="${shade}"/><circle cx="50" cy="52" r="36" fill="${base}"/><path d="M17 70C22 62 30 64 33 68C38 60 50 62 52 69C58 64 66 65 69 70C74 66 80 67 82.500 70.500A38 38 0 0 1 17 70Z" fill="#fff" opacity=".75"/>`,
  };
}

const card: Art = {
  w: 250,
  h: 200,
  body:
    '<defs><linearGradient id="card-planes" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8d9df2"/><stop offset=".45" stop-color="#cdc8fb"/><stop offset=".8" stop-color="#ffdcc6"/></linearGradient></defs>' +
    `<rect width="250" height="200" fill="url(#card-planes)"/>${cloud(12, 14, 76, 1, CLOUD_SHADE)}${cloud(120, 8, 50, 0.9, CLOUD_SHADE)}` +
    `${mountain(66, 88, 0.66)}${mountain(196, 96, 0.6)}<path d="M0 146C60 132 120 136 170 144S230 142 250 138V200H0Z" fill="#8fd3b4"/>${tower(212, 150, 0.98)}` +
    '<rect y="160" width="250" height="40" fill="#626a91"/><rect y="160" width="250" height="5" fill="#a5add0"/><g fill="#fff"><rect x="12" y="176" width="40" height="7" rx="2"/><rect x="80" y="176" width="40" height="7" rx="2"/><rect x="148" y="176" width="40" height="7" rx="2"/><rect x="216" y="176" width="40" height="7" rx="2"/></g>',
};

/** Flugzeuge: Surri, ein kleines Propellerflugzeug, hüpft über die Startbahn und auf Wolken. */
export const planeTheme: Theme = {
  id: 'flugzeuge',
  colors: {
    sky: ['#8d9df2', '#c6c3fb', '#ffe0cc'],
    ground: { kind: 'runway', edge: 0xa5add0, asphalt: 0x626a91, mark: 0xffffff, gravel: 0xc9c0d6, earth: 0x9a86a8, earthSpot: 0xab98b8 },
    platform: { kind: 'cloud', top: 0xffffff, side: 0xd5cff7, outline: 0x6f6bc4 },
    hole: { color: 0x3a6fc4, alpha: 1, top: 14 },
    tapZone: 0xffc83d,
    bubble: { fill: '#fffdf2', ring: '#ff6f61', ink: '#1d1650' },
    confetti: [0xffd166, 0xff7a68, 0x19b8aa, 0x4a7de0, 0xffffff],
    ui: {
      panel: '#45439a',
      button: '#ffffff',
      buttonShade: '#b1b2e3',
      buttonInk: '#37357f',
      accent: '#ffc83d',
      accentShade: '#d9920f',
      good: '#4fd18b',
      muted: '#a3a2dc',
      text: '#2b2a68',
      shade: '49 47 118',
    },
  },
  gait: 'gear',
  chimney: null,
  propeller: { art: propeller, x: 50, y: 46 },
  cheer: 'gong',
  floaterAlpha: 0.9,
  art: {
    hero,
    heroBlink,
    foot,
    thrust,
    heroFull,
    heroSleeping,
    stone,
    spark: {
      w: 18,
      h: 18,
      body: '<path d="M9 1.500C9.800 6.500 11.500 8.200 16.500 9C11.500 9.800 9.800 11.500 9 16.500C8.200 11.500 6.500 9.800 1.500 9C6.500 8.200 8.200 6.500 9 1.500Z" fill="#fff" stroke="#e0457b" stroke-width="2" stroke-linejoin="round"/>',
    },
    skyFar: clouds(31, [[60, 60], [380, 110], [540, 300], [210, 260], [90, 430], [400, 540]], { min: 40, max: 64, opacity: 0.55, shade: CLOUD_SHADE }),
    skyNear: clouds(57, [[300, 60], [20, 270], [440, 400]], { min: 90, max: 124, opacity: 0.7, shade: CLOUD_SHADE }),
    hills,
    floaters: [zeppelin, kite, bigCloud],
    card,
    levelTile,
  },
};
