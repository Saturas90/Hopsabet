import type { Art } from '../../art/svg';

/** Surri: kleines, rundes, türkises Propellerflugzeug mit gelben Flügeln. Blickt nach rechts. */
const INK = '#2a2146';

const tail =
  '<path d="M28 58L6 30C2 24 5 17 12 17H20C24 17 27 19 29 23L46 48Z" fill="#ffc83d"/><path d="M28 58L6 30C4 27 4 24 5 21L38 52Z" fill="#e39a1c"/>' +
  '<path d="M14 24H20" stroke="#ffe9a8" stroke-width="4" stroke-linecap="round"/>';

const canopy =
  '<path d="M42 40C42 24 50 15 62 15S80 24 81 40Z" fill="#d8f3ff"/><path d="M42 40C42 24 50 15 62 15S80 24 81 40" fill="none" stroke="#0f8f8a" stroke-width="4"/>' +
  '<path d="M51 33C52 27 55 23 60 21" fill="none" stroke="#fff" stroke-width="4.500" stroke-linecap="round"/>';

const fuselage =
  '<path d="M6 52C6 46 12 44 20 43C32 41 42 34 58 34H72C90 34 98 46 98 61S88 88 70 88H58C34 88 8 72 6 52Z" fill="#19b8aa"/>' +
  '<path d="M7 57C20 70 44 74 66 74C82 74 94 70 98 60C98 76 88 88 70 88H58C36 88 11 74 7 57Z" fill="#fff1d6"/>' +
  '<path d="M9 62C22 78 44 84 64 84C78 84 90 80 95 72C91 82 82 88 70 88H58C38 88 17 77 9 62Z" fill="#ead3ab"/>' +
  '<path d="M26 49C34 47 40 43 48 41" fill="none" stroke="#8aeadf" stroke-width="5" stroke-linecap="round"/>';

/** Der Flügel zeigt zum Betrachter und verdeckt weder Augen noch Mund. */
const wing =
  '<path d="M33 59H52C57 59 59 62 57 66L49 83C47 87 44 89 40 89H17C12 89 10 84 13 80L25 64C27 61 30 59 33 59Z" fill="#ffc83d"/><path d="M18.500 73H53.700L49 83C47 87 44 89 40 89H17C12 89 10 84 13 80Z" fill="#e39a1c"/>' +
  '<path d="M34 65.500H46" stroke="#ffe9a8" stroke-width="4" stroke-linecap="round"/>';

const nose =
  '<path d="M90 42C96 42 101 50 101 61S96 80 90 80C94 74 95 68 95 61S94 48 90 42Z" fill="#ff6f61"/><path d="M98 51C106 52 111 56 111 61S106 70 98 71C100 65 100 57 98 51Z" fill="#ff6f61"/><path d="M99 64C104 65 108 64 111 61C111 66 106 70 98 71C99 69 99 66 99 64Z" fill="#d94f48"/>';

const cheeks = '<ellipse cx="62" cy="71" rx="4.500" ry="3.200" fill="#ff7a8f" opacity=".85"/><ellipse cx="91" cy="70" rx="3.200" ry="3.200" fill="#ff7a8f" opacity=".85"/>';
const smile = `<path d="M69 69C72 78 83 78 86 69Z" fill="${INK}"/><path d="M73 74.200C75.500 77 79.500 77 82 74.200C79.500 72.300 75.500 72.300 73 74.200Z" fill="#ff8d80"/>`;

const openEyes =
  '<ellipse cx="68" cy="55" rx="8.500" ry="10" fill="#fff"/><ellipse cx="87" cy="55" rx="7.500" ry="10" fill="#fff"/>' +
  `<circle cx="71" cy="56" r="5" fill="${INK}"/><circle cx="89" cy="56" r="4.800" fill="${INK}"/>` +
  '<circle cx="73" cy="53.500" r="1.900" fill="#fff"/><circle cx="91" cy="53.500" r="1.900" fill="#fff"/>';

const closedEyes = `<path d="M60 56C64 61 72 61 76 56M81 56C84 61 90 61 93 56" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`;

const figure = (eyes: string, mouth = smile): string => tail + canopy + fuselage + wing + eyes + cheeks + mouth + nose;

/** Rechts bleibt Platz für die Nase, damit die Mitte des Rumpfs über den Rädern sitzt. */
export const hero: Art = { w: 112, h: 98, body: figure(openEyes) };
export const heroBlink: Art = { w: 112, h: 98, body: figure(closedEyes) };

/** Zwei Blätter vor einer durchsichtigen Scheibe, Mitte in der Mitte. */
const blades =
  '<ellipse cx="10" cy="22" rx="4.500" ry="21" fill="#7a4a2a"/><ellipse cx="10" cy="62" rx="4.500" ry="21" fill="#7a4a2a"/><path d="M6.500 9C7.300 4 8.500 1 10 1S12.700 4 13.500 9ZM6.500 75C7.300 80 8.500 83 10 83S12.700 80 13.500 75Z" fill="#ffc83d"/>';

export const propeller: Art = { w: 20, h: 84, body: blades };

const wheel = `<circle cx="12" cy="12" r="11.500" fill="${INK}"/><circle cx="12" cy="12" r="6" fill="#dfe6f2"/><path d="M12 7V17M7 12H17" stroke="${INK}" stroke-width="2"/>`;

export const foot: Art = { w: 24, h: 24, body: wheel };

/** Luftstoß nach unten. */
export const thrust: Art = {
  w: 28,
  h: 44,
  body: '<g fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"><path d="M14 4V38"/><path d="M4 10V28" opacity=".8"/><path d="M24 10V28" opacity=".8"/></g>',
};

const gear = (y: number): string =>
  `<path d="M34 ${y - 8}V${y + 10}M74 ${y - 8}V${y + 10}" stroke="#46536e" stroke-width="6" stroke-linecap="round"/><g transform="translate(22 ${y})">${wheel}</g><g transform="translate(62 ${y})">${wheel}</g>`;

/** Vor der Nase, in Menüs steht der Propeller schräg. */
const parked = `<g transform="translate(98 19)"><ellipse cx="10" cy="42" rx="8" ry="41" fill="#fff" opacity=".35"/>${blades}</g>`;

export const heroFull: Art = { w: 118, h: 114, body: `<g transform="translate(1 2)">${gear(86)}${parked}${figure(openEyes)}</g>` };

export const heroSleeping: Art = {
  w: 160,
  h: 114,
  body:
    `<g transform="translate(0 2)">${gear(86)}<g transform="translate(98 19)">${blades}</g>${figure(closedEyes, `<circle cx="78" cy="73" r="4" fill="${INK}"/>`)}</g>` +
    '<g fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M122 38H134L122 52H134"/><path d="M138 14H154L138 32H154"/></g>',
};
