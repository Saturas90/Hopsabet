import type { Art } from '../../art/svg';
import { scatter } from '../scatter';
import type { Theme } from '../types';
import { foot, hero, heroBlink, heroFull, heroSleeping, thrust } from './engine';

/** Rundliche Wolke mit flachem Bauch, w breit und etwa halb so hoch. */
const cloud = (x: number, y: number, w: number, opacity = 1): string =>
  `<g transform="translate(${x} ${y}) scale(${(w / 100).toFixed(3)})" opacity="${opacity}"><path d="M16 50C4 50 0 41 3 34C6 27 13 25 18 27C20 13 33 6 45 10C52 1 71 2 76 16C88 13 98 22 97 34C96 45 88 50 80 50Z" fill="#fff"/>` +
  '<path d="M16 50C4 50 0 41 3 34C10 43 22 42 30 39C42 46 58 45 68 39C80 44 92 41 97 32C97 44 88 50 80 50Z" fill="#d7e9f7"/></g>';

function clouds(seed: number, spots: readonly (readonly [number, number])[], min: number, max: number, opacity: number): Art {
  const rnd = scatter(seed);
  const body = spots.map(([x, y]) => cloud(x, y, Math.round(min + rnd() * (max - min)), opacity)).join('');
  return { w: 640, h: 640, body };
}

const tree = (x: number, y: number, s: number, color: string, shade: string): string =>
  `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-3" y="-14" width="6" height="16" fill="#7a5236"/><circle cx="0" cy="-28" r="17" fill="${color}"/><path d="M-16 -23A17 17 0 0 0 17 -26C10 -16 -6 -14 -16 -23Z" fill="${shade}"/></g>`;

const fir = (x: number, y: number, s: number): string =>
  `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-3" y="-8" width="6" height="10" fill="#7a5236"/><path d="M0 -56L15 -30H8L20 -6H-20L-8 -30H-15Z" fill="#3f9463"/><path d="M0 -56L15 -30H8L20 -6H4Z" fill="#347f54"/></g>`;

const house = (x: number, y: number, s: number, wall: string, roof: string): string =>
  `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-15" y="-22" width="30" height="24" fill="${wall}"/><path d="M-20 -21L0 -40L20 -21Z" fill="${roof}"/><rect x="-10" y="-15" width="7" height="8" fill="#7fb4d6"/><rect x="3" y="-15" width="7" height="17" fill="#8a5434"/></g>`;

/** Steinbrücke mit Bögen, oben fährt ein ferner Zug. */
const viaduct = ((): string => {
  const arches = [0, 1, 2, 3, 4].map((i) => `M${330 + i * 44} 190V150A16 16 0 0 1 ${362 + i * 44} 150V190Z`).join('');
  const wagon = (x: number, color: string): string =>
    `<rect x="${x}" y="98" width="32" height="15" rx="3" fill="${color}"/><path d="M${x + 5} 103H${x + 27}" stroke="#eaf6ff" stroke-width="4" stroke-dasharray="5 3.500"/><circle cx="${x + 8}" cy="114" r="3" fill="#3b4560"/><circle cx="${x + 24}" cy="114" r="3" fill="#3b4560"/>`;
  return (
    `<path d="M300 116H572V190H300Z${arches}" fill="#c9b8a4" fill-rule="evenodd"/><rect x="296" y="114" width="280" height="8" rx="3" fill="#b3a08b"/>` +
    wagon(372, '#e07a5f') +
    wagon(407, '#e07a5f') +
    wagon(442, '#e07a5f') +
    '<path d="M477 98H500L508 106V113H477Z" fill="#c4553b"/><rect x="495" y="101" width="7" height="6" fill="#eaf6ff"/><circle cx="485" cy="114" r="3" fill="#3b4560"/><circle cx="500" cy="114" r="3" fill="#3b4560"/>'
  );
})();

/**
 * Grüne Hügel. Anfang und Ende haben dieselbe Höhe, damit die Kachel nahtlos ist. Unten bleibt
 * ein Streifen frei, sonst schimmert das Grün als Linie über den oberen Rand der Kachel.
 */
const hills: Art = {
  w: 1024,
  h: 220,
  body:
    '<path d="M0 112C80 66 170 60 260 108S420 150 520 128S700 38 800 74S950 142 1024 112V216H0Z" fill="#a9d6a0"/>' +
    viaduct +
    '<path d="M0 158C110 118 210 132 320 168S560 196 660 156S880 126 1024 158V216H0Z" fill="#7fc079"/>' +
    house(168, 138, 0.85, '#fff0d2', '#d9654a') +
    house(206, 141, 0.7, '#ffe0c2', '#b9574a') +
    tree(70, 144, 0.8, '#5fae62', '#4c9853') +
    tree(116, 136, 0.65, '#6bb96a', '#4c9853') +
    fir(262, 158, 0.75) +
    fir(286, 165, 0.6) +
    tree(690, 156, 0.9, '#5fae62', '#4c9853') +
    fir(742, 146, 0.85) +
    fir(772, 143, 0.65) +
    tree(890, 146, 0.75, '#6bb96a', '#4c9853') +
    '<path d="M0 194C140 172 260 184 380 198S640 208 760 192S930 180 1024 194V216H0Z" fill="#69ad66"/>',
};

/** Kiste auf dem Gleis. */
const stone: Art = {
  w: 60,
  h: 48,
  body:
    '<rect x="7" y="2" width="46" height="44" rx="4" fill="#d98a3d"/><path d="M12 7H48V41H12Z" fill="#f0a957"/><path d="M12 18.500H48M12 29.500H48" stroke="#c77a30" stroke-width="2.500"/>' +
    '<path d="M14 39L46 9" stroke="#d98a3d" stroke-width="8"/><rect x="7" y="2" width="46" height="44" rx="4" fill="none" stroke="#7a4420" stroke-width="4"/>' +
    '<g fill="#7a4420"><circle cx="13" cy="8" r="1.800"/><circle cx="47" cy="8" r="1.800"/><circle cx="13" cy="40" r="1.800"/><circle cx="47" cy="40" r="1.800"/></g>',
};

const sun: Art = {
  w: 200,
  h: 200,
  body: '<circle cx="100" cy="100" r="78" fill="#fff3b0" opacity=".35"/><circle cx="100" cy="100" r="58" fill="#ffe58a" opacity=".6"/><circle cx="100" cy="100" r="42" fill="#ffd94f"/>',
};

const balloon: Art = {
  w: 110,
  h: 150,
  body:
    '<path d="M55 8C84 8 100 30 98 54C96 76 74 92 66 106H44C36 92 14 76 12 54C10 30 26 8 55 8Z" fill="#ff8fa3"/><path d="M55 8C70 20 76 34 75 54C74 76 66 92 62 106H48C44 92 36 76 35 54C34 34 40 20 55 8Z" fill="#fff4e0"/>' +
    '<path d="M55 8C84 8 100 30 98 54C96 76 74 92 66 106H62C66 92 88 74 87 48C86 28 74 14 55 8Z" fill="#e2708a"/><path d="M45 106L48 124M65 106L62 124" stroke="#8a6a4a" stroke-width="2"/><rect x="45" y="122" width="20" height="16" rx="4" fill="#b9814d"/><path d="M45 128H65" stroke="#8a5d33" stroke-width="2.500"/>',
};

const bigCloud: Art = { w: 190, h: 110, body: cloud(5, 6, 180) };

const TILE_COLORS: readonly (readonly [string, string])[] = [
  ['#ffd166', '#eeb03f'],
  ['#ffb08a', '#ee8b60'],
  ['#9fd8ff', '#6db7ea'],
  ['#ffe9a8', '#ecc96a'],
  ['#a8e09a', '#7cc46c'],
  ['#d9c2ff', '#b795ea'],
  ['#ffc2d4', '#ec93ae'],
  ['#9fe3dc', '#68c3ba'],
  ['#ffcf9a', '#eca765'],
  ['#c9d2ff', '#9ba9ec'],
  ['#dbe58c', '#bac75b'],
  ['#fff0c4', '#e8cd86'],
];

/** Ein Rad mit bunter Scheibe. */
function levelTile(n: number): Art {
  const [base, shade] = TILE_COLORS[n % TILE_COLORS.length] ?? ['#fff', '#ccc'];
  const bolts = Array.from({ length: 12 }, (_, i) => {
    const angle = (i * Math.PI) / 6 + 0.26;
    return `<circle cx="${(50 + 44 * Math.cos(angle)).toFixed(1)}" cy="${(50 + 44 * Math.sin(angle)).toFixed(1)}" r="1.900" fill="#c3cedd"/>`;
  }).join('');
  return {
    w: 100,
    h: 100,
    body: `<circle cx="50" cy="50" r="49" fill="#46536e"/>${bolts}<circle cx="50" cy="50" r="39.500" fill="${shade}"/><circle cx="49" cy="48" r="37" fill="${base}"/>`,
  };
}

const card: Art = {
  w: 250,
  h: 200,
  body:
    '<defs><linearGradient id="card-trains" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5db4ec"/><stop offset="1" stop-color="#d9f1fb"/></linearGradient></defs>' +
    `<rect width="250" height="200" fill="url(#card-trains)"/><circle cx="208" cy="42" r="22" fill="#ffd94f"/>${cloud(18, 16, 70)}${cloud(150, 58, 46)}` +
    '<path d="M0 128C50 96 90 104 130 124S210 134 250 112V200H0Z" fill="#a9d6a0"/><path d="M0 150C60 130 120 146 170 152S230 146 250 142V200H0Z" fill="#7fc079"/>' +
    fir(26, 152, 0.8) +
    tree(222, 150, 0.9, '#5fae62', '#4c9853') +
    '<rect y="164" width="250" height="36" fill="#a89a8c"/><g fill="#7a4e2d">' +
    [0, 1, 2, 3, 4, 5, 6].map((i) => `<rect x="${8 + i * 36}" y="168" width="20" height="9" rx="2"/>`).join('') +
    '</g><rect y="161" width="250" height="7" fill="#e6edf5"/><rect y="165.500" width="250" height="3" fill="#8494a8"/>',
};

/** Züge: Pfiff, eine kleine Dampflok, hüpft über Gleislücken und auf Waggons. */
export const trainTheme: Theme = {
  id: 'zuege',
  colors: {
    sky: ['#4aa6e6', '#8fd0f4', '#e2f5fc'],
    ground: {
      kind: 'track',
      rail: 0xe9f0f7,
      railShade: 0x7f90a6,
      sleeper: 0x7a4e2d,
      ballast: 0xa89a8c,
      pebbles: [0xc2b6a9, 0x8d8074],
      earth: 0x8a6242,
      earthSpot: 0x9c7350,
    },
    platform: {
      kind: 'wagon',
      bodies: [
        [0x2f8f9d, 0x24727f],
        [0xc9543f, 0xa84131],
        [0x3f6fc0, 0x3059a0],
      ],
      roof: 0xfff1cf,
      frame: 0x34305c,
      wheel: 0x2a2146,
      hub: 0xb9c6d6,
    },
    hole: { color: 0x3a2b3f, alpha: 1, top: 14 },
    tapZone: 0xffa800,
    bubble: { fill: '#fffdf2', ring: '#ff9a1f', ink: '#1d1650' },
    confetti: [0xffd166, 0xff8fb1, 0x5fd0c5, 0x9a5cf0, 0xffffff],
    ui: {
      panel: '#1f4f80',
      button: '#ffffff',
      buttonShade: '#a5c3dc',
      buttonInk: '#1b4470',
      accent: '#ffc83d',
      accentShade: '#d9920f',
      good: '#4fd18b',
      muted: '#7fa9cc',
      text: '#143a61',
      shade: '18 52 88',
    },
  },
  gait: 'wheels',
  chimney: { x: 20, y: 104 },
  cheer: 'whistle',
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
      body: '<path d="M9 1.500C9.800 6.500 11.500 8.200 16.500 9C11.500 9.800 9.800 11.500 9 16.500C8.200 11.500 6.500 9.800 1.500 9C6.500 8.200 8.200 6.500 9 1.500Z" fill="#fff" stroke="#f07800" stroke-width="2" stroke-linejoin="round"/>',
    },
    skyFar: clouds(11, [[40, 90], [330, 40], [500, 250], [180, 330], [420, 470], [20, 560]], 44, 70, 0.6),
    skyNear: clouds(23, [[210, 150], [470, 380], [60, 440]], 96, 130, 0.85),
    hills,
    floaters: [sun, balloon, bigCloud],
    card,
    levelTile,
  },
};
