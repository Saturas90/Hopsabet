import type { Art } from '../../art/svg';

/** Pfiff: kleine, runde, lila Dampflok mit gelbem Schornstein. Blickt nach rechts. */
const INK = '#2a2146';

const chimney =
  '<path d="M61 40L63 19H77L79 40Z" fill="#ffc83d"/><path d="M72 19H77L79 40H72Z" fill="#e39a1c"/><rect x="57" y="8" width="26" height="12" rx="5" fill="#ffd96b"/><path d="M57 14H83A5 5 0 0 1 78 20H62A5 5 0 0 1 57 14Z" fill="#e39a1c"/>';

const boiler =
  '<path d="M34 38H66A25 25 0 0 1 66 88H34Z" fill="#9a5cf0"/><path d="M34 76H86A25 25 0 0 1 66 88H34Z" fill="#7a3fd0"/>' +
  '<path d="M42 44H60" stroke="#cda9ff" stroke-width="5" stroke-linecap="round"/>';

const cab =
  '<path d="M6 34H40V88H6Z" fill="#7a3fd0"/><path d="M6 34H40V80H6Z" fill="#8a4ce2"/>' +
  '<path d="M0 32C0 23 8 19 22 19S46 23 46 32C46 35 44 36 42 36H4C2 36 0 35 0 32Z" fill="#ff7a4d"/><path d="M8 27C13 24 20 23.500 28 24" fill="none" stroke="#ffb79c" stroke-width="4" stroke-linecap="round"/>' +
  '<rect x="11" y="42" width="21" height="22" rx="6" fill="#d8f3ff" stroke="#ffc83d" stroke-width="3.500"/><path d="M16 56L25 46" stroke="#fff" stroke-width="4" stroke-linecap="round"/>';

const frame =
  '<rect x="2" y="84" width="90" height="12" rx="5" fill="#34305c"/><path d="M80 82H92L96 96H78Z" fill="#ffc83d"/><path d="M90 84H92L96 96H88Z" fill="#e39a1c"/>';

const cheeks = '<ellipse cx="50" cy="70" rx="4.500" ry="3.200" fill="#ff7aa8" opacity=".85"/><ellipse cx="85" cy="69" rx="3.500" ry="3.200" fill="#ff7aa8" opacity=".85"/>';
const smile = `<path d="M59 69C62 78 74 78 77 69Z" fill="${INK}"/><path d="M63.500 74.200C66 77 70.500 77 73 74.200C70 72.300 66.500 72.300 63.500 74.200Z" fill="#ff8d80"/>`;

const openEyes =
  '<ellipse cx="57" cy="56" rx="8.500" ry="10" fill="#fff"/><ellipse cx="78" cy="56" rx="8" ry="10" fill="#fff"/>' +
  `<circle cx="60" cy="57" r="5" fill="${INK}"/><circle cx="80.500" cy="57" r="5" fill="${INK}"/>` +
  '<circle cx="62" cy="54.500" r="1.900" fill="#fff"/><circle cx="82.500" cy="54.500" r="1.900" fill="#fff"/>';

const closedEyes = `<path d="M49 57C53 62 61 62 65 57M71 57C74 62 82 62 86 57" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`;

const figure = (eyes: string, mouth = smile): string => chimney + boiler + cab + eyes + cheeks + mouth + frame;

export const hero: Art = { w: 96, h: 98, body: figure(openEyes) };
export const heroBlink: Art = { w: 96, h: 98, body: figure(closedEyes) };

/** Speichenrad mit Bolzen für die Kuppelstange. Der Mittelpunkt liegt in der Mitte. */
const wheel =
  `<circle cx="16" cy="16" r="15" fill="${INK}"/><circle cx="16" cy="16" r="11.500" fill="#ff7a4d"/>` +
  `<path d="M16 5V27M5 16H27M8.200 8.200L23.800 23.800M23.800 8.200L8.200 23.800" stroke="${INK}" stroke-width="2.200"/><circle cx="16" cy="16" r="5" fill="#ffc83d"/>`;

export const foot: Art = { w: 32, h: 32, body: wheel };

/** Dampfstoß nach unten. */
export const thrust: Art = {
  w: 28,
  h: 44,
  body:
    '<g fill="#fff" stroke="#b9d3e6" stroke-width="1.500"><circle cx="9" cy="32" r="7"/><circle cx="19" cy="35" r="6"/><circle cx="14" cy="22" r="9"/><circle cx="8" cy="12" r="6.500"/><circle cx="20" cy="12" r="6.500"/></g><circle cx="14" cy="16" r="8" fill="#fff"/>',
};

const wheels = (y: number): string =>
  `<g transform="translate(8 ${y}) scale(1.080)">${wheel}</g><g transform="translate(50 ${y}) scale(1.080)">${wheel}</g>` +
  `<rect x="20" y="${y + 20}" width="52" height="7" rx="3.500" fill="#dfe6f2" stroke="${INK}" stroke-width="1.800"/>`;

const puffs = '<g fill="#fff"><circle cx="66" cy="0" r="6"/><circle cx="54" cy="-7" r="8"/><circle cx="38" cy="-9" r="5.500"/></g>';

export const heroFull: Art = { w: 100, h: 134, body: `<g transform="translate(1 20)">${puffs}${figure(openEyes)}${wheels(78)}</g>` };

export const heroSleeping: Art = {
  w: 150,
  h: 118,
  body:
    figure(closedEyes, `<circle cx="68" cy="73" r="4" fill="${INK}"/>`) +
    wheels(78) +
    '<g fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M98 34H110L98 48H110"/><path d="M118 12H134L118 30H134"/></g>',
};
