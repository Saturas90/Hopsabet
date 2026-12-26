import type { Art } from '../../art/svg';

/** Lumi: rund, orange, mit Glashelm, Antenne und kleinem Rucksack. Blickt nach rechts. */
const antenna =
  '<path d="M46 24C46 16 48 12 52 9" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>' +
  '<circle cx="54" cy="8" r="7" fill="#ffd84d"/><circle cx="52" cy="6" r="2.4" fill="#fff8d6"/>';

const pack =
  '<rect x="4" y="50" width="24" height="34" rx="10" fill="#4c7dff"/><rect x="4" y="50" width="10" height="34" rx="5" fill="#355fd6"/>';

const torso =
  '<path d="M50 24C74 24 88 42 88 62C88 84 72 96 50 96S12 84 12 62C12 42 26 24 50 24Z" fill="#ff9838"/>' +
  '<path d="M12 62C12 84 28 96 50 96S88 84 88 62C88 60 88 58 87.600 56C82 78 66 86 48 86C30 86 17 77 12.400 56C12.100 58 12 60 12 62Z" fill="#e87516"/>' +
  '<ellipse cx="54" cy="82" rx="18" ry="10" fill="#ffd9a3"/>';

const arm = '<path d="M30 74C26 80 26 86 30 90" fill="none" stroke="#ff9838" stroke-width="10" stroke-linecap="round"/>';

const helmet =
  '<circle cx="54" cy="50" r="33" fill="#c9f1ff" opacity=".16"/>' +
  '<circle cx="54" cy="50" r="33" fill="none" stroke="#f2fbff" stroke-width="4"/>' +
  '<path d="M30 40C33 32 38 27 46 24" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".9"/>';

const cheeks = '<ellipse cx="38" cy="62" rx="5" ry="3.500" fill="#ff6f61" opacity=".7"/><ellipse cx="79" cy="61" rx="4" ry="3.500" fill="#ff6f61" opacity=".7"/>';
const smile = '<path d="M50 63C54 71 66 71 70 63Z" fill="#7a2413"/><path d="M55 67.500C58 70 63 70 65.500 67.500C62 65.500 58 65.500 55 67.500Z" fill="#ff8d80"/>';

const openEyes =
  '<ellipse cx="48" cy="49" rx="8.500" ry="10" fill="#fff"/><ellipse cx="70" cy="49" rx="8" ry="10" fill="#fff"/>' +
  '<circle cx="51" cy="50" r="5" fill="#1d1650"/><circle cx="72.500" cy="50" r="5" fill="#1d1650"/>' +
  '<circle cx="53" cy="47.500" r="1.900" fill="#fff"/><circle cx="74.500" cy="47.500" r="1.900" fill="#fff"/>';

const closedEyes =
  '<path d="M40 50C44 55 52 55 56 50M63 50C66 55 74 55 78 50" fill="none" stroke="#1d1650" stroke-width="4" stroke-linecap="round"/>';

const figure = (eyes: string): string => pack + antenna + torso + eyes + cheeks + smile + helmet + arm;

export const hero: Art = { w: 96, h: 98, body: figure(openEyes) };
export const heroBlink: Art = { w: 96, h: 98, body: figure(closedEyes) };

const bootShape =
  '<path d="M4 4H20V12C28 12 32 16 32 22H4Z" fill="#fff"/><path d="M2 19H33V24C33 26 31 27 29 27H5C3 27 2 26 2 24Z" fill="#4c7dff"/>';

export const foot: Art = { w: 36, h: 28, body: bootShape };

export const thrust: Art = {
  w: 28,
  h: 44,
  body:
    '<path d="M14 44C4 32 2 20 6 6H22C26 20 24 32 14 44Z" fill="#ff7a2e"/><path d="M14 34C8 26 7 17 9 6H19C21 17 20 26 14 34Z" fill="#ffe27a"/>',
};

export const heroFull: Art = {
  w: 100,
  h: 118,
  body: `<g transform="translate(16 88)">${bootShape}</g><g transform="translate(52 88)">${bootShape}</g>${figure(openEyes)}`,
};

export const heroSleeping: Art = {
  w: 150,
  h: 118,
  body:
    `<g transform="translate(16 88)">${bootShape}</g><g transform="translate(52 88)">${bootShape}</g>` +
    pack + antenna + torso + closedEyes + cheeks +
    '<circle cx="60" cy="66" r="4" fill="#7a2413"/>' + helmet + arm +
    '<g fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M96 34H108L96 48H108"/><path d="M116 12H132L116 30H132" /></g>',
};
