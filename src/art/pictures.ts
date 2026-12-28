import { MORE_ANLAUT_PICTURES as more } from './anlaut-pictures';
import { curve, eye, face, INK, pic } from './pic';
import { PLANE_WORD_PICTURES as plane } from './plane-pictures';
import { SPACE_WORD_PICTURES as space } from './space-pictures';
import type { Art } from './svg';
import { TRAIN_WORD_PICTURES as train } from './train-pictures';

/**
 * Anlautbilder: Das Wort beginnt mit genau dem Laut des Buchstabens.
 * C, Q, V, X, Y und ß haben keinen eindeutigen Anlaut und bleiben ohne Bild.
 */
export interface Anlaut {
  /** Wird gesprochen, nie der Buchstabenname. */
  readonly word: string;
  readonly art: Art;
}

const affe = pic(
  '<circle cx="15" cy="48" r="13" fill="#8a5434"/><circle cx="85" cy="48" r="13" fill="#8a5434"/><circle cx="15" cy="48" r="7" fill="#f2c49b"/><circle cx="85" cy="48" r="7" fill="#f2c49b"/>' +
    '<circle cx="50" cy="48" r="36" fill="#8a5434"/><path d="M50 26C40 16 24 26 26 44C27 54 33 58 33 58C27 74 38 86 50 86S73 74 67 58C67 58 73 54 74 44C76 26 60 16 50 26Z" fill="#f2c49b"/>' +
    `${eye(39, 45, 5)}${eye(61, 45, 5)}<ellipse cx="46" cy="60" rx="2" ry="2.800" fill="${INK}"/><ellipse cx="54" cy="60" rx="2" ry="2.800" fill="${INK}"/>${curve('M37 69C43 78 57 78 63 69')}`,
);

const ball = pic(
  '<circle cx="50" cy="50" r="42" fill="#fff"/><path d="M50 8A42 42 0 0 1 86 29C70 32 58 40 50 50C46 36 46 20 50 8Z" fill="#ef4b4b"/>' +
    '<path d="M86 71A42 42 0 0 1 50 92C42 78 44 62 50 50C64 52 77 60 86 71Z" fill="#3b82f6"/><path d="M14 71A42 42 0 0 1 14 29C28 32 42 38 50 50C36 52 23 60 14 71Z" fill="#ffc83d"/>' +
    '<circle cx="50" cy="50" r="42" fill="none" stroke="#2a2146" stroke-width="3" opacity=".25"/><circle cx="50" cy="50" r="7" fill="#fff" stroke="#e5e1f5" stroke-width="2"/><path d="M22 34C25 27 30 22 36 19" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"/>',
);

const dino = pic(
  '<path d="M6 74C16 74 22 68 26 58C31 44 42 40 52 42V26C52 14 60 8 72 8H82C92 8 96 15 96 22C96 31 90 35 80 35H74V60C74 72 68 80 58 82V92H46V84H38V92H26V80C18 82 10 80 6 74Z" fill="#4fbf67"/>' +
    '<path d="M54 48C62 50 66 56 65 66C64 74 58 78 50 78C56 70 57 58 54 48Z" fill="#b9ecb0"/><path d="M50 20L41 25L50 31L40 37L46 42L33 43L36 50L26 52L28 60" fill="#f59f3a"/>' +
    `${eye(72, 18, 4.5)}${curve('M80 28H92', INK, 3)}${curve('M74 48L82 50L80 55', '#4fbf67', 6)}`,
);

const esel = pic(
  '<path d="M32 36C20 26 18 8 26 3C36 4 44 20 44 32Z" fill="#8f97a8"/><path d="M68 36C80 26 82 8 74 3C64 4 56 20 56 32Z" fill="#8f97a8"/><path d="M34 31C27 24 25 13 28 9C34 13 39 22 39 30Z" fill="#f3b6bd"/><path d="M66 31C73 24 75 13 72 9C66 13 61 22 61 30Z" fill="#f3b6bd"/>' +
    '<path d="M50 24C66 24 74 34 73 48C72 60 70 66 70 74C70 88 62 96 50 96S30 88 30 74C30 66 28 60 27 48C26 34 34 24 50 24Z" fill="#a3abbb"/>' +
    '<path d="M50 62C64 62 72 68 72 78C72 90 62 97 50 97S28 90 28 78C28 68 36 62 50 62Z" fill="#f4efe9"/><path d="M42 27C42 18 46 13 50 12C54 13 58 18 58 27C58 34 54 38 50 40C46 38 42 34 42 27Z" fill="#4a4660"/>' +
    `${eye(38, 50, 5)}${eye(62, 50, 5)}<ellipse cx="42" cy="75" rx="3" ry="4" fill="${INK}"/><ellipse cx="58" cy="75" rx="3" ry="4" fill="${INK}"/>${curve('M40 86C46 91 54 91 60 86')}`,
);

const fisch = pic(
  '<path d="M66 50L94 26C90 42 90 58 94 74Z" fill="#ff8a3d"/><path d="M6 50C16 28 36 20 52 24C64 27 72 38 76 50C72 62 64 73 52 76C36 80 16 72 6 50Z" fill="#ffa64d"/>' +
    '<path d="M36 24C42 12 54 12 60 16L56 26Z" fill="#ff8a3d"/><path d="M40 77C46 88 54 88 58 84L54 75Z" fill="#ff8a3d"/>' +
    `${curve('M34 34C42 44 42 56 34 66', '#e2731f', 4)}${curve('M50 40C54 46 54 54 50 60M62 42C65 47 65 53 62 58', '#ffd19a', 4)}<circle cx="23" cy="44" r="7" fill="#fff"/>${eye(22, 44, 4.5)}${curve('M9 54C13 57 17 57 20 55')}`,
);

const gabel = pic(
  '<g transform="rotate(32 50 50)"><path d="M34 6V28C34 38 40 43 45 44V90A5 5 0 0 0 55 90V44C60 43 66 38 66 28V6" fill="none" stroke="#7c86a3" stroke-width="0"/>' +
    '<path d="M31 8A3.500 3.500 0 0 1 38 8V28H42V8A3.500 3.500 0 0 1 49 8V28H51V8A3.500 3.500 0 0 1 58 8V28H62V8A3.500 3.500 0 0 1 69 8V30C69 41 62 47 56 49V92A6 6 0 0 1 44 92V49C38 47 31 41 31 30Z" fill="#c9d1e4" stroke="#8b95b3" stroke-width="2.500"/><path d="M48 54V90" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>',
);

const haus = pic(
  '<rect x="16" y="44" width="68" height="48" rx="3" fill="#ffe0a6"/><rect x="66" y="14" width="11" height="24" fill="#c65b41"/><path d="M50 8L96 48H4Z" fill="#e4573d" stroke="#c43f2a" stroke-width="3" stroke-linejoin="round"/>' +
    '<path d="M41 92V68A9 9 0 0 1 59 68V92Z" fill="#8a5434"/><circle cx="55" cy="78" r="2" fill="#ffd166"/>' +
    '<g fill="#8fd3ff" stroke="#fff" stroke-width="3"><rect x="22" y="56" width="14" height="14"/><rect x="64" y="56" width="14" height="14"/><circle cx="50" cy="33" r="6"/></g>',
);

const igel = pic(
  '<path d="M20 78L8 70L18 66L6 56L19 54L10 42L24 43L18 29L32 34L32 19L44 28L49 14L58 27L68 17L71 31L82 27L80 42C80 60 76 78 62 80Z" fill="#6e4a35"/>' +
    '<path d="M28 80C24 62 36 46 54 46C66 46 72 54 76 60C84 62 92 66 95 71C94 77 84 82 72 82H32Z" fill="#eec39a"/><circle cx="94" cy="70" r="5" fill="#2a2146"/>' +
    `${eye(72, 62, 4.5)}${curve('M80 76C84 77 87 76 89 74', INK, 3)}<circle cx="55" cy="56" r="7" fill="#dba679"/><ellipse cx="40" cy="84" rx="8" ry="4" fill="#dba679"/><ellipse cx="66" cy="84" rx="8" ry="4" fill="#dba679"/>`,
);

const jojo = pic(
  `${curve('M60 4C60 4 74 6 70 14C67 20 56 18 58 10', '#e9e4ff', 3)}${curve('M59 14V46', '#e9e4ff', 3)}` +
    '<ellipse cx="56" cy="64" rx="31" ry="32" fill="#b3263a"/><ellipse cx="44" cy="64" rx="31" ry="32" fill="#ef4b5f"/><ellipse cx="44" cy="64" rx="20" ry="21" fill="#ffc83d"/><path d="M44 50L48 59L58 60L50 67L53 77L44 71L35 77L38 67L30 60L40 59Z" fill="#fff"/>' +
    curve('M20 52C23 44 28 40 33 38', '#ff9aa8', 4),
);

const katze = pic(
  '<path d="M14 10L42 26H58L86 10V52C86 76 70 90 50 90S14 76 14 52Z" fill="#f59f3a"/><path d="M21 21L34 29L22 38ZM79 21L66 29L78 38Z" fill="#ffc9c9"/>' +
    `${curve('M50 27V38M40 29L42 38M60 29L58 38', '#c97518', 5)}<ellipse cx="50" cy="69" rx="19" ry="14" fill="#fff3e2"/>${eye(35, 52, 6)}${eye(65, 52, 6)}<path d="M45 62H55L50 68Z" fill="#e4576e"/>` +
    `${curve('M50 68C50 75 42 76 39 72M50 68C50 75 58 76 61 72', INK, 3)}${curve('M28 64L6 60M28 71L7 74M72 64L94 60M72 71L93 74', '#fff', 2.5)}`,
);

const lampe = pic(
  '<path d="M16 56L34 10H66L84 56Z" fill="#fff0b8" opacity=".0"/><path d="M34 8H66L86 54H14Z" fill="#ffc83d"/><path d="M34 8H44L32 54H14Z" fill="#ffe08a"/><path d="M22 58L10 76H90L78 58Z" fill="#fff6cf" opacity=".55"/>' +
    '<rect x="45" y="54" width="10" height="30" fill="#6c86e4"/><path d="M26 94C26 86 36 82 50 82S74 86 74 94Z" fill="#4c63c4"/><circle cx="50" cy="57" r="6" fill="#fff"/>',
);

const maus = pic(
  '<path d="M70 82C88 84 96 74 92 62" fill="none" stroke="#f3a5b5" stroke-width="5" stroke-linecap="round"/><circle cx="24" cy="28" r="20" fill="#9aa3b8"/><circle cx="76" cy="28" r="20" fill="#9aa3b8"/><circle cx="24" cy="28" r="12" fill="#f7bcc8"/><circle cx="76" cy="28" r="12" fill="#f7bcc8"/>' +
    '<path d="M50 24C72 24 82 42 80 58C78 76 64 92 50 92S22 76 20 58C18 42 28 24 50 24Z" fill="#b4bccd"/>' +
    `${eye(38, 52, 5.5)}${eye(62, 52, 5.5)}<ellipse cx="50" cy="69" rx="7" ry="5.500" fill="#ef6f8b"/>${curve('M50 75V80M42 82C46 85 54 85 58 82', INK, 3)}${curve('M34 70L12 66M34 76L13 80M66 70L88 66M66 76L87 80', '#fff', 2.5)}`,
);

const nest = pic(
  '<ellipse cx="34" cy="40" rx="14" ry="19" fill="#a9dcf5"/><ellipse cx="66" cy="40" rx="14" ry="19" fill="#a9dcf5"/><ellipse cx="50" cy="36" rx="15" ry="21" fill="#c8ebfa"/><g fill="#6fb6d6"><circle cx="46" cy="28" r="2"/><circle cx="55" cy="36" r="2"/><circle cx="31" cy="36" r="2"/><circle cx="69" cy="34" r="2"/></g>' +
    '<path d="M6 48C14 56 32 60 50 60S86 56 94 48C94 74 76 90 50 90S6 74 6 48Z" fill="#8a5a34"/>' +
    `${curve('M10 56C30 70 60 72 90 56M14 68C36 80 66 80 86 66M26 80C42 86 60 86 74 80M4 46L20 58M96 46L82 58M36 62L30 76M60 63L68 78', '#c08a4e', 4)}${curve('M20 62L34 74M52 66L46 84M76 64L62 80', '#5f3b20', 3)}`,
);

const ohr = pic(
  '<path d="M30 60C20 40 24 10 52 8C78 6 88 28 80 48C74 62 66 64 64 76C62 90 48 98 38 90C30 84 34 72 30 60Z" fill="#f6bd93"/>' +
    `${curve('M38 46C34 28 42 18 54 18C68 18 74 30 69 42C64 52 58 52 57 62', '#d18c5f', 6)}${curve('M46 48C44 38 48 31 54 32C60 33 60 42 54 46C48 52 54 58 46 64', '#d18c5f', 5)}`,
);

const pinguin = pic(
  '<path d="M18 50C10 58 6 70 9 78C16 76 22 70 25 62ZM82 50C90 58 94 70 91 78C84 76 78 70 75 62Z" fill="#2b2b4f"/><path d="M50 5C72 5 80 24 80 50C80 78 70 92 50 92S20 78 20 50C20 24 28 5 50 5Z" fill="#33345e"/>' +
    '<path d="M50 32C42 18 27 24 30 40C31 48 28 52 28 62C28 78 38 88 50 88S72 78 72 62C72 52 69 48 70 40C73 24 58 18 50 32Z" fill="#fff"/>' +
    `${eye(40, 37, 4.5)}${eye(60, 37, 4.5)}<path d="M41 45H59L50 56Z" fill="#ffab2e"/><ellipse cx="36" cy="93" rx="12" ry="5" fill="#ffab2e"/><ellipse cx="64" cy="93" rx="12" ry="5" fill="#ffab2e"/>`,
);

const rakete = pic(
  '<g transform="rotate(28 50 50)"><path d="M40 80C38 90 44 94 50 102C56 94 62 90 60 80Z" fill="#ffab2e"/><path d="M45 80C44 86 47 89 50 94C53 89 56 86 55 80Z" fill="#fff0a8"/><path d="M32 52L16 72V84L34 76ZM68 52L84 72V84L66 76Z" fill="#e4573d"/>' +
    '<path d="M50 -2C68 12 72 36 68 58L64 80H36L32 58C28 36 32 12 50 -2Z" fill="#f4f6ff"/><path d="M50 -2C59 5 64 14 67 25H33C36 14 41 5 50 -2Z" fill="#e4573d"/><path d="M50 -2C68 12 72 36 68 58L64 80H56C62 50 62 20 50 -2Z" fill="#c9cfe8" opacity=".6"/>' +
    '<circle cx="50" cy="42" r="11" fill="#5fc4ff" stroke="#6c7aa8" stroke-width="5"/></g>',
);

const sonne = pic(
  `${curve('M50 4V16M50 84V96M4 50H16M84 50H96M17 17L26 26M74 74L83 83M17 83L26 74M74 26L83 17', '#ffb31f', 7)}<circle cx="50" cy="50" r="28" fill="#ffd23d"/><circle cx="50" cy="50" r="28" fill="none" stroke="#ffb31f" stroke-width="3"/>` +
    `${eye(41, 46, 4)}${eye(59, 46, 4)}${curve('M39 57C44 64 56 64 61 57')}<circle cx="33" cy="55" r="4" fill="#ff9a5c" opacity=".7"/><circle cx="67" cy="55" r="4" fill="#ff9a5c" opacity=".7"/>`,
);

const tasse = pic(
  `${curve('M34 26C28 20 38 14 32 6M50 26C44 20 54 14 48 6M66 26C60 20 70 14 64 6', '#dfe7ff', 4)}<path d="M72 46H80C92 46 92 70 78 70H70" fill="none" stroke="#2f7fd6" stroke-width="8"/>` +
    '<path d="M16 34H76V62C76 76 66 84 54 84H38C26 84 16 76 16 62Z" fill="#4a9df0"/><ellipse cx="46" cy="35" rx="30" ry="7" fill="#7a4a2a"/><ellipse cx="46" cy="35" rx="30" ry="7" fill="none" stroke="#8cc4ff" stroke-width="4"/><ellipse cx="46" cy="90" rx="42" ry="7" fill="#dfe7ff"/><ellipse cx="46" cy="87" rx="24" ry="3" fill="#b8c4ea"/>' +
    '<circle cx="34" cy="60" r="5" fill="#fff"/><circle cx="56" cy="60" r="5" fill="#fff"/><circle cx="45" cy="71" r="5" fill="#fff"/>',
);

const uhr = pic(
  '<circle cx="50" cy="50" r="44" fill="#4c63c4"/><circle cx="50" cy="50" r="35" fill="#fff"/>' +
    `${curve('M50 20V26M50 74V80M20 50H26M74 50H80', INK, 5)}${curve('M35 24L37 28M65 24L63 28M24 35L28 37M24 65L28 63M76 35L72 37M76 65L72 63M35 76L37 72M65 76L63 72', '#a8a3c4', 3)}${curve('M50 50V31', INK, 6)}${curve('M50 50L64 58', '#e4573d', 6)}<circle cx="50" cy="50" r="5" fill="#2a2146"/>`,
);

const wolke = pic(
  '<path d="M26 78C12 78 4 68 6 57C8 47 16 42 24 43C26 28 38 20 51 22C61 23 69 30 72 39C84 37 95 46 94 59C93 71 84 78 73 78Z" fill="#fff" stroke="#8fb4ea" stroke-width="6"/><path d="M26 78C12 78 4 68 6 57C10 66 20 69 30 67C40 73 58 73 66 67C78 70 90 66 94 56C95 70 85 78 73 78Z" fill="#c3d5f5"/>',
);

const zahn = pic(
  '<path d="M30 8C39 8 43 14 50 14S61 8 70 8C84 8 91 20 89 36C87 50 80 56 78 70C76 84 74 94 67 94C58 94 60 66 50 66S42 94 33 94C26 94 24 84 22 70C20 56 13 50 11 36C9 20 16 8 30 8Z" fill="#fff" stroke="#c6d3ee" stroke-width="4"/>' +
    `${curve('M23 32C24 24 28 20 34 19', '#dfe8fb', 6)}${eye(39, 40, 4.5)}${eye(61, 40, 4.5)}${curve('M41 50C46 56 54 56 59 50')}`,
);

const apfel = (x: number, y: number, s: number, color: string, shade: string): string =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 -20C-6 -26 -26 -26 -26 -4C-26 16 -12 26 0 21C12 26 26 16 26 -4C26 -26 6 -26 0 -20Z" fill="${color}"/><path d="M26 -4C26 16 12 26 0 21C-4 23 -8 23 -12 21C8 20 18 4 16 -21C22 -18 26 -13 26 -4Z" fill="${shade}"/>` +
  `<path d="M0 -20C0 -27 2 -31 6 -34" stroke="#6e4a35" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M3 -26C10 -36 20 -34 22 -32C18 -24 10 -22 3 -26Z" fill="#5fbf55"/><path d="M-18 -8C-17 -14 -14 -17 -10 -18" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".8"/></g>`;

const aepfel = pic(
  apfel(50, 36, 0.92, '#ffd23d', '#eeb01f') + apfel(27, 68, 0.98, '#ef4b4b', '#c93434') + apfel(73, 69, 0.98, '#8fd14f', '#6cb033'),
);

const oel = pic(
  '<rect x="40" y="4" width="20" height="12" rx="4" fill="#8a5434"/><path d="M41 16H59V30C59 36 74 40 74 54V88A8 8 0 0 1 66 96H34A8 8 0 0 1 26 88V54C26 40 41 36 41 30Z" fill="#fff3c4" stroke="#d9c98a" stroke-width="3"/>' +
    '<path d="M29 50C36 46 44 54 52 50S66 48 71 50V86A7 7 0 0 1 64 93H36A7 7 0 0 1 29 86Z" fill="#f5c21b"/><path d="M50 56C58 66 61 70 61 76A11 11 0 0 1 39 76C39 70 42 66 50 56Z" fill="#fff7d6"/><path d="M50 63C55 70 57 73 57 76.500A7 7 0 0 1 43 76.500C43 73 45 70 50 63Z" fill="#e8a90c"/>' +
    curve('M34 58V74', '#fff', 4),
);

const ueberraschung = pic(
  '<rect x="14" y="46" width="72" height="48" rx="5" fill="#a86cf0"/><rect x="42" y="46" width="16" height="48" fill="#ffd23d"/><g transform="rotate(-14 50 38)"><rect x="8" y="26" width="84" height="16" rx="5" fill="#c08eff"/><rect x="42" y="26" width="16" height="16" fill="#ffe27a"/>' +
    '<path d="M50 26C40 8 24 10 26 20C27 26 40 27 50 26C60 27 73 26 74 20C76 10 60 8 50 26Z" fill="none" stroke="#ffd23d" stroke-width="6"/></g>' +
    '<g fill="#ffe27a"><path d="M10 6L13 13L20 14L15 19L16 26L10 22L4 26L5 19L0 14L7 13Z"/><path d="M88 54L90 58L95 59L91 62L92 67L88 65L84 67L85 62L81 59L86 58Z" opacity="0"/></g><circle cx="90" cy="10" r="4" fill="#5fd0c5"/><circle cx="30" cy="4" r="3" fill="#ff8fb1"/>',
);

const glasses = '<g fill="none" stroke="#5b4b9a" stroke-width="3"><circle cx="39" cy="49" r="9"/><circle cx="61" cy="49" r="9"/><path d="M48 48H52"/></g>';

const mama = face({
  skin: '#f6c9a4',
  shirt: '#ef5f86',
  back: '<path d="M50 10C78 10 86 32 84 54C83 70 88 78 80 82C72 84 28 84 20 82C12 78 17 70 16 54C14 32 22 10 50 10Z" fill="#7a4326"/>',
  front: '<path d="M24 46C22 26 36 18 50 18S78 26 76 46C70 40 62 34 58 28C50 38 34 40 24 46Z" fill="#7a4326"/>',
  extra: '',
});

const papa = face({
  skin: '#eebd94',
  shirt: '#3b82f6',
  back: '',
  front:
    '<path d="M22 44C18 18 36 10 52 12C72 12 82 24 78 44C74 38 72 32 68 30C54 34 38 32 32 28C28 32 26 38 22 44Z" fill="#3d2a20"/><path d="M23 52C24 74 38 80 50 80S76 74 77 52C72 60 66 58 50 58S28 60 23 52Z" fill="#3d2a20"/><path d="M38 61H62C62 70 56 73 50 73S38 70 38 61Z" fill="#eebd94"/>',
  extra: '',
});

const oma = face({
  skin: '#f6cfb0',
  shirt: '#a86cf0',
  back: '<circle cx="50" cy="12" r="11" fill="#d3d3e6"/><circle cx="50" cy="44" r="33" fill="#e6e6f2"/>',
  front: '<path d="M22 46C20 26 36 17 50 17S80 26 78 46C74 36 64 30 50 29C36 30 26 36 22 46Z" fill="#e6e6f2"/>',
  extra: `${glasses}<circle cx="23" cy="58" r="3" fill="#ffd166"/><circle cx="77" cy="58" r="3" fill="#ffd166"/>`,
});

const opa = face({
  skin: '#efc4a0',
  shirt: '#4fa36a',
  back: '',
  front:
    '<circle cx="24" cy="42" r="8" fill="#e6e6f2"/><circle cx="76" cy="42" r="8" fill="#e6e6f2"/>' +
    '<path d="M32 40C35 36 41 36 44 39M56 39C59 36 65 36 68 40" stroke="#e6e6f2" stroke-width="5" stroke-linecap="round" fill="none"/>',
  extra: `${glasses}<path d="M50 59C44 55 34 58 31 66C38 70 46 68 50 64C54 68 62 70 69 66C66 58 56 55 50 59Z" fill="#fff"/>`,
});

const lama = pic(
  '<path d="M34 24C28 14 30 4 34 2C40 6 42 14 42 22ZM58 22C58 14 60 6 66 2C70 4 72 14 66 24Z" fill="#e8d3b3"/><path d="M50 16C64 14 72 24 70 34C78 38 76 48 72 52C80 58 80 68 76 74C82 82 80 92 76 98H24C20 92 18 82 24 74C20 68 20 58 28 52C24 48 22 38 30 34C28 24 36 14 50 16Z" fill="#fff6e6"/>' +
    '<path d="M50 28C62 28 67 36 66 46C66 58 60 66 50 66S34 58 34 46C33 36 38 28 50 28Z" fill="#e8d3b3"/><circle cx="42" cy="20" r="8" fill="#fff6e6"/><circle cx="52" cy="17" r="9" fill="#fff6e6"/><circle cx="61" cy="21" r="7" fill="#fff6e6"/>' +
    `${eye(41, 42, 4)}${eye(59, 42, 4)}<ellipse cx="50" cy="54" rx="9" ry="7" fill="#fff6e6"/><path d="M47 51H53L50 54Z" fill="#8a5434"/>${curve('M44 58C47 61 53 61 56 58', INK, 3)}<path d="M28 78C40 84 60 84 72 78" fill="none" stroke="#ef4b5f" stroke-width="7" stroke-linecap="round"/><circle cx="50" cy="86" r="5" fill="#ffc83d"/>`,
);

const lila = pic(
  '<path d="M50 6C60 6 60 18 68 20C78 22 88 14 93 24C98 34 84 40 84 48C84 58 98 62 94 73C90 84 78 76 69 80C62 84 62 96 50 96S40 84 32 80C22 76 12 84 7 74C2 62 16 58 16 48C16 40 4 34 8 24C13 14 24 22 33 20C41 18 40 6 50 6Z" fill="#a24de8"/>' +
    '<path d="M28 34C32 28 38 26 44 26" stroke="#dcb3ff" stroke-width="7" stroke-linecap="round" fill="none"/><circle cx="88" cy="90" r="6" fill="#a24de8"/><circle cx="10" cy="92" r="4" fill="#a24de8"/>',
);

const salami = pic(
  '<g transform="rotate(-24 50 50)"><rect x="-2" y="30" width="80" height="38" rx="19" fill="#b8433f"/><path d="M4 40C20 34 50 34 66 38" stroke="#e08a80" stroke-width="5" stroke-linecap="round" fill="none"/>' +
    `</g><g transform="translate(66 60)"><circle r="30" fill="#8f2f30"/><circle r="26" fill="#d9605a"/><g fill="#ffe3da"><circle cx="-10" cy="-10" r="4.500"/><circle cx="8" cy="-13" r="3.500"/><circle cx="14" cy="2" r="4.500"/><circle cx="-2" cy="2" r="3.500"/><circle cx="-14" cy="6" r="3.500"/><circle cx="4" cy="14" r="4.500"/><circle cx="-8" cy="17" r="3"/></g></g>`,
);

const tomate = pic(
  '<path d="M50 24C78 16 94 34 92 56C90 80 72 94 50 94S10 80 8 56C6 34 22 16 50 24Z" fill="#ef3f35"/><path d="M92 56C90 80 72 94 50 94C40 94 31 91 24 86C54 90 78 70 80 30C89 36 93 46 92 56Z" fill="#c92c25"/>' +
    '<path d="M50 28L36 38L38 26L22 24L38 18L34 8L48 14L52 2L58 14L70 10L64 20L78 26L62 27L64 38Z" fill="#4fae45"/><path d="M20 48C21 42 24 38 28 36" stroke="#ff9d92" stroke-width="6" stroke-linecap="round" fill="none"/>',
);

const nase = pic(
  '<path d="M44 6C46 30 38 42 26 56C16 66 18 82 32 84C38 85 40 90 50 90S62 85 68 84C82 82 84 66 74 56C62 42 56 30 58 6Z" fill="#f6bd93"/><path d="M58 6C56 30 62 42 74 56C84 66 82 82 68 84C78 72 66 62 60 50C54 38 52 24 52 6Z" fill="#e5a274"/>' +
    `<ellipse cx="39" cy="78" rx="6.500" ry="4.500" fill="#a85f3d"/><ellipse cx="61" cy="78" rx="6.500" ry="4.500" fill="#a85f3d"/>${curve('M24 66C22 72 25 78 30 80M76 66C78 72 75 78 70 80', '#d18c5f', 4)}${curve('M46 14C46 28 43 36 38 43', '#ffdcc0', 5)}`,
);

const rose = pic(
  `${curve('M50 52C50 70 48 84 46 98', '#3f9c4b', 6)}<path d="M49 80C38 66 22 68 18 72C24 84 38 88 49 80ZM50 72C60 58 76 60 80 64C76 76 62 80 50 72Z" fill="#4fb85c"/>` +
    '<path d="M50 4C70 2 84 16 82 34C80 52 66 60 50 60S20 52 18 34C16 16 30 2 50 4Z" fill="#e02f55"/><path d="M18 30C28 26 34 44 50 46C66 44 72 26 82 30C84 50 68 62 50 62S16 50 18 30Z" fill="#f4547a"/>' +
    '<path d="M34 22C36 12 62 10 66 22C68 32 60 38 50 38S32 32 34 22Z" fill="#c01f45"/><path d="M42 24C44 18 56 18 58 24C59 30 54 32 50 30C48 29 49 26 52 26" fill="none" stroke="#ff9db5" stroke-width="4" stroke-linecap="round"/>',
);

/**
 * Zu jedem Buchstaben mehrere Wörter, im Spiel wechseln sie sich ab. Das erste
 * steht auch im Elternbereich. Jedes braucht eine Ansage, siehe scripts/voice.
 */
export const ANLAUTE: Readonly<Partial<Record<string, readonly [Anlaut, ...Anlaut[]]>>> = {
  A: [
    { word: 'Affe', art: affe },
    { word: 'Ampel', art: train.ampel },
    { word: 'Ameise', art: more.ameise },
    { word: 'Ananas', art: more.ananas },
  ],
  B: [
    { word: 'Ball', art: ball },
    { word: 'Bus', art: plane.bus },
    { word: 'Banane', art: more.banane },
    { word: 'Baum', art: more.baum },
  ],
  D: [
    { word: 'Dino', art: dino },
    { word: 'Dose', art: more.dose },
    { word: 'Delfin', art: more.delfin },
  ],
  E: [
    { word: 'Esel', art: esel },
    { word: 'Elefant', art: more.elefant },
    { word: 'Erdbeere', art: more.erdbeere },
    { word: 'Erde', art: more.erde },
  ],
  F: [
    { word: 'Fisch', art: fisch },
    { word: 'Fahne', art: more.fahne },
    { word: 'Feuer', art: more.feuer },
    { word: 'Fuchs', art: more.fuchs },
  ],
  G: [
    { word: 'Gabel', art: gabel },
    { word: 'Gurke', art: more.gurke },
    { word: 'Geist', art: more.geist },
    { word: 'Gitarre', art: more.gitarre },
  ],
  H: [
    { word: 'Haus', art: haus },
    { word: 'Hase', art: more.hase },
    { word: 'Hut', art: more.hut },
    { word: 'Helm', art: plane.helm },
    { word: 'Hupe', art: train.hupe },
  ],
  I: [
    { word: 'Igel', art: igel },
    { word: 'Iglu', art: more.iglu },
    { word: 'Idee', art: more.idee },
  ],
  J: [
    { word: 'Jojo', art: jojo },
    { word: 'Jacke', art: more.jacke },
    { word: 'Junge', art: more.junge },
  ],
  K: [
    { word: 'Katze', art: katze },
    { word: 'Koffer', art: train.koffer },
    { word: 'Kuchen', art: more.kuchen },
  ],
  L: [
    { word: 'Lampe', art: lampe },
    { word: 'Löwe', art: more.loewe },
    { word: 'Lama', art: lama },
    { word: 'Laterne', art: train.laterne },
  ],
  M: [
    { word: 'Maus', art: maus },
    { word: 'Mond', art: more.mond },
    { word: 'Mama', art: mama },
    { word: 'Möwe', art: plane.moewe },
    { word: 'Motor', art: plane.motor },
  ],
  N: [
    { word: 'Nest', art: nest },
    { word: 'Nase', art: nase },
    { word: 'Nadel', art: more.nadel },
  ],
  O: [
    { word: 'Ohr', art: ohr },
    { word: 'Oma', art: oma },
    { word: 'Opa', art: opa },
    { word: 'Ofen', art: more.ofen },
  ],
  P: [
    { word: 'Pinguin', art: pinguin },
    { word: 'Papa', art: papa },
    { word: 'Pilot', art: plane.pilot },
    { word: 'Pilz', art: more.pilz },
  ],
  R: [
    { word: 'Rakete', art: rakete },
    { word: 'Rad', art: train.rad },
    { word: 'Rose', art: rose },
    { word: 'Regenbogen', art: more.regenbogen },
  ],
  S: [
    { word: 'Sonne', art: sonne },
    { word: 'Salami', art: salami },
    { word: 'Sofa', art: more.sofa },
    { word: 'Säge', art: more.saege },
  ],
  T: [
    { word: 'Tasse', art: tasse },
    { word: 'Tomate', art: tomate },
    { word: 'Tunnel', art: train.tunnel },
    { word: 'Tisch', art: more.tisch },
  ],
  U: [
    { word: 'Uhr', art: uhr },
    { word: 'Uhu', art: more.uhu },
    { word: 'Ufo', art: more.ufo },
  ],
  W: [
    { word: 'Wolke', art: wolke },
    { word: 'Wagen', art: train.wagen },
    { word: 'Wind', art: plane.wind },
    { word: 'Wal', art: more.wal },
  ],
  Z: [
    { word: 'Zahn', art: zahn },
    { word: 'Zug', art: train.zug },
    { word: 'Zitrone', art: more.zitrone },
    { word: 'Zelt', art: more.zelt },
  ],
  Ä: [
    { word: 'Äpfel', art: aepfel },
    { word: 'Äste', art: more.aeste },
  ],
  Ö: [
    { word: 'Öl', art: oel },
    { word: 'Öfen', art: more.oefen },
  ],
  Ü: [
    { word: 'Überraschung', art: ueberraschung },
    { word: 'Überholen', art: more.ueberholen },
  ],
};

/** Bild zum ganzen Wort eines Levels, nach Levelkennung. */
export const WORD_PICTURES: Readonly<Partial<Record<string, Art>>> = {
  mama,
  oma,
  lama,
  lila,
  papa,
  opa,
  salami,
  esel,
  tomate,
  nase,
  rose,
  ufo: more.ufo,
  mond: more.mond,
  sonne,
  rakete,
  ...space,
  uhr,
  ...train,
  wolke,
  ...plane,
};
