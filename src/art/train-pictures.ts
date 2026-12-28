import { curve, INK, pic } from './pic';
import type { Art } from './svg';

/** Bilder zu den Wörtern der Zug-Welt. Jedes Ding soll auch in Daumengröße eindeutig sein. */

const spoked = (x: number, y: number, r: number, color: string): string =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/><circle cx="${x}" cy="${y}" r="${r * 0.72}" fill="${color}"/>` +
  curve(`M${x} ${y - r * 0.7}V${y + r * 0.7}M${x - r * 0.7} ${y}H${x + r * 0.7}`, INK, r * 0.16) +
  `<circle cx="${x}" cy="${y}" r="${r * 0.26}" fill="#ffd96b"/>`;

/** Dampflok von der Seite, Räder bei y = 84. Auch die Zugmaschine im GÜTERZUG. */
const steamEngine =
  '<g fill="#fff"><circle cx="70" cy="13" r="6"/><circle cx="58" cy="8" r="8"/><circle cx="43" cy="9" r="6"/></g>' +
  '<path d="M68 42L66 24H82L80 42Z" fill="#2f3354"/><rect x="63" y="20" width="22" height="7" rx="3" fill="#454a72"/>' +
  '<path d="M47 44A8 8 0 0 1 61 44Z" fill="#ffc83d"/><rect x="34" y="42" width="54" height="30" rx="8" fill="#2f9e6b"/><path d="M34 60H88V64A8 8 0 0 1 80 72H34Z" fill="#237a52"/><path d="M50 42V72M64 42V72" stroke="#ffc83d" stroke-width="3.500"/><rect x="80" y="40" width="12" height="34" rx="5" fill="#2f3354"/><circle cx="92" cy="50" r="5" fill="#ffe27a"/>' +
  '<path d="M8 30H38V74H8Z" fill="#e4573d"/><path d="M8 62H38V74H8Z" fill="#c43f2a"/><rect x="3" y="22" width="40" height="10" rx="5" fill="#2f3354"/><rect x="14" y="38" width="17" height="16" rx="3" fill="#cdeeff" stroke="#fff" stroke-width="2.500"/>' +
  '<rect x="4" y="72" width="88" height="8" rx="3" fill="#2f3354"/><path d="M86 74H94L98 90H84Z" fill="#e4573d"/>' +
  spoked(20, 84, 12, '#ff7a4d') +
  spoked(47, 84, 12, '#ff7a4d') +
  spoked(72, 84, 12, '#ff7a4d') +
  '<path d="M20 87H72" stroke="#dfe6f2" stroke-width="4" stroke-linecap="round"/>';

const lok = pic(steamEngine);

/** Schneller Personenzug von vorn. */
const zug = pic(
  '<path d="M36 80L18 99M64 80L82 99" stroke="#6b7690" stroke-width="5" stroke-linecap="round"/><path d="M29 90H71M22 97H78" stroke="#8a5434" stroke-width="5" stroke-linecap="round"/>' +
    '<path d="M50 3C70 3 78 14 80 34L83 66C84 78 76 85 66 85H34C24 85 16 78 17 66L20 34C22 14 30 3 50 3Z" fill="#fff" stroke="#c3cde0" stroke-width="2.500"/>' +
    '<path d="M18 58L17 66C16 78 24 85 34 85H66C76 85 84 78 83 66L82 58C62 64 38 64 18 58Z" fill="#e4362f"/><path d="M50 12C64 12 70 20 72 34L73 44C58 49 42 49 27 44L28 34C30 20 36 12 50 12Z" fill="#26365c"/><path d="M36 20C32 25 31 31 30.500 39" fill="none" stroke="#7fa7de" stroke-width="5" stroke-linecap="round"/>' +
    '<ellipse cx="30" cy="70" rx="7" ry="5" fill="#fff3a8"/><ellipse cx="70" cy="70" rx="7" ry="5" fill="#fff3a8"/><rect x="42" y="74" width="16" height="6" rx="3" fill="#8f1f1b"/>',
);

/** Großes Speichenrad auf der Schiene. */
const rad = pic(
  '<path d="M2 96H98" stroke="#7f90a6" stroke-width="7" stroke-linecap="round"/><circle cx="50" cy="48" r="45" fill="#46536e"/><circle cx="50" cy="48" r="36" fill="#ffe3d6"/>' +
    curve(
      Array.from({ length: 8 }, (_, i) => {
        const a = (i * Math.PI) / 4;
        return `M50 48L${(50 + 36 * Math.cos(a)).toFixed(1)} ${(48 + 36 * Math.sin(a)).toFixed(1)}`;
      }).join(''),
      '#e4573d',
      8,
    ) +
    '<circle cx="50" cy="48" r="36" fill="none" stroke="#e4573d" stroke-width="7"/><circle cx="50" cy="48" r="13" fill="#e4573d"/><circle cx="50" cy="48" r="6.500" fill="#ffd96b"/><path d="M15 34C19 23 27 14 38 9" fill="none" stroke="#8d9bb8" stroke-width="5" stroke-linecap="round"/>',
);

/** Ballhupe mit Schallwellen. */
const hupe = pic(
  '<ellipse cx="17" cy="62" rx="16" ry="18" fill="#3a3f5c"/><path d="M8 54C10 49 14 47 18 47" fill="none" stroke="#7d86ad" stroke-width="4" stroke-linecap="round"/><rect x="30" y="55" width="12" height="14" rx="3" fill="#c98a12"/>' +
    '<path d="M40 57C54 57 62 48 70 34V90C62 76 54 67 40 67Z" fill="#ffc83d"/><path d="M40 63C54 63 62 72 70 84V90C62 76 54 67 40 67Z" fill="#e0a01e"/><ellipse cx="70" cy="62" rx="8" ry="28" fill="#e0a01e"/><ellipse cx="71" cy="62" rx="4.500" ry="21" fill="#9c6a0b"/>' +
    curve('M84 50C88 58 88 66 84 74M92 40C99 54 99 70 92 84', '#e4573d', 5),
);

const kran = pic(
  '<path d="M30 92L35 22H47L52 92Z" fill="none" stroke="#f2a71b" stroke-width="5" stroke-linejoin="round"/><path d="M34 40L48 56L32 72L50 88M48 40L34 56L50 72L32 88" fill="none" stroke="#f2a71b" stroke-width="3.500" stroke-linecap="round"/>' +
    '<path d="M4 20H94" stroke="#f2a71b" stroke-width="8" stroke-linecap="round"/><path d="M41 5L10 18M41 5L84 18" stroke="#d98a10" stroke-width="3.500" stroke-linecap="round"/><path d="M41 4V20" stroke="#f2a71b" stroke-width="6" stroke-linecap="round"/>' +
    '<rect x="4" y="22" width="16" height="15" rx="2" fill="#6b7690"/><rect x="34" y="22" width="17" height="17" rx="3" fill="#e4573d"/><rect x="42" y="26" width="8" height="8" rx="1.500" fill="#cdeeff"/><rect x="20" y="89" width="42" height="9" rx="3" fill="#6b7690"/>' +
    `${curve('M79 23V48', INK, 3)}${curve('M79 48L66 58M79 48L92 58', INK, 2.5)}<rect x="62" y="57" width="34" height="24" rx="3" fill="#3b82f6"/><path d="M70 61V77M79 61V77M88 61V77" stroke="#9cc4ff" stroke-width="3"/>`,
);

const ampel = pic(
  '<rect x="45" y="78" width="10" height="21" fill="#6b7690"/><path d="M27 20L12 14V26L27 34ZM27 45L12 39V51L27 59ZM73 20L88 14V26L73 34ZM73 45L88 39V51L73 59Z" fill="#46536e"/>' +
    '<rect x="26" y="2" width="48" height="80" rx="13" fill="#2f3354"/><rect x="26" y="2" width="48" height="80" rx="13" fill="none" stroke="#59618c" stroke-width="3"/>' +
    '<circle cx="50" cy="18" r="10.500" fill="#ff4a3d"/><circle cx="50" cy="42" r="10.500" fill="#ffc83d"/><circle cx="50" cy="66" r="10.500" fill="#3fd07a"/><g fill="#fff" opacity=".7"><circle cx="46" cy="14" r="3"/><circle cx="46" cy="38" r="3"/><circle cx="46" cy="62" r="3"/></g>',
);

const bogie = (x: number): string =>
  `<rect x="${x}" y="74" width="28" height="7" rx="3" fill="#2f3354"/><circle cx="${x + 7}" cy="83" r="8" fill="#2a2146"/><circle cx="${x + 21}" cy="83" r="8" fill="#2a2146"/><circle cx="${x + 7}" cy="83" r="3.500" fill="#b9c6d6"/><circle cx="${x + 21}" cy="83" r="3.500" fill="#b9c6d6"/>`;

/** Ein einzelner Personenwagen. */
const wagen = pic(
  '<path d="M-1 76H101" stroke="#2f3354" stroke-width="5"/><path d="M4 34C4 26 10 22 18 22H82C90 22 96 26 96 34V76H4Z" fill="#3b7fe0"/><path d="M4 62H96V76H4Z" fill="#2a62b8"/><path d="M2 32C4 23 11 19 19 19H81C89 19 96 23 98 32Z" fill="#dfe6f2"/><path d="M4 60H96" stroke="#ffd96b" stroke-width="4"/>' +
    '<g fill="#fff6cf" stroke="#fff" stroke-width="2.500"><rect x="11" y="38" width="15" height="15" rx="3"/><rect x="31" y="38" width="15" height="15" rx="3"/><rect x="51" y="38" width="15" height="15" rx="3"/></g><rect x="73" y="37" width="15" height="37" rx="3" fill="#ffd96b"/><rect x="76.500" y="41" width="8" height="12" rx="1.500" fill="#cdeeff"/>' +
    bogie(9) +
    bogie(63),
);

/** Berg mit Tunnel, ein Gleis führt hinein. */
const tunnel = pic(
  '<path d="M2 92C4 44 22 8 52 8S96 46 98 92Z" fill="#63b35f"/><path d="M52 8C82 8 96 46 98 92H76C78 52 70 24 52 8Z" fill="#4c9853"/><path d="M34 18L38 24L43 18L48 25L54 17L60 24L66 17C58 9 44 8 34 18Z" fill="#fff"/>' +
    '<path d="M20 92V66A30 30 0 0 1 80 66V92Z" fill="#c3b5a4"/><path d="M20 78H29M22 62L31 66M31 48L37 56M50 37V46M69 48L63 56M78 62L69 66M71 78H80" stroke="#96887a" stroke-width="3" stroke-linecap="round"/><path d="M29 92V68A21 21 0 0 1 71 68V92Z" fill="#231a3a"/>' +
    '<path d="M46 66L30 98M54 66L70 98" stroke="#dfe6f2" stroke-width="4.500" stroke-linecap="round"/><path d="M43 76H57M39 85H61M34 95H66" stroke="#a8683c" stroke-width="4.500" stroke-linecap="round"/><circle cx="50" cy="62" r="5" fill="#ffe27a"/>',
);

const koffer = pic(
  '<path d="M36 26V16A6 6 0 0 1 42 10H58A6 6 0 0 1 64 16V26" fill="none" stroke="#6b3f22" stroke-width="7"/><rect x="5" y="24" width="90" height="64" rx="10" fill="#c97b3d"/><path d="M5 68H95V78A10 10 0 0 1 85 88H15A10 10 0 0 1 5 78Z" fill="#a96130"/>' +
    '<path d="M24 24V88M76 24V88" stroke="#6b3f22" stroke-width="9"/><g fill="#ffd96b"><rect x="18" y="47" width="12" height="13" rx="2.500"/><rect x="70" y="47" width="12" height="13" rx="2.500"/></g><g fill="#6b3f22"><path d="M5 34A10 10 0 0 1 15 24H20L5 39ZM95 34A10 10 0 0 0 85 24H80L95 39ZM5 78A10 10 0 0 0 15 88H20L5 73ZM95 78A10 10 0 0 1 85 88H80L95 73Z"/></g>' +
    '<g transform="rotate(-10 50 56)"><circle cx="50" cy="56" r="13" fill="#5fc4ff"/><path d="M38 60C44 52 48 64 54 57C58 53 61 56 62.500 59A13 13 0 0 1 38 61Z" fill="#fff"/></g>',
);

/** Eisenbahnlaterne mit Griff und Flamme. */
const laterne = pic(
  `${curve('M20 40L10 34M17 55H5M20 70L10 76M80 40L90 34M83 55H95M80 70L90 76', '#ffb31f', 5)}<path d="M30 28C30 4 70 4 70 28" fill="none" stroke="#46536e" stroke-width="5" stroke-linecap="round"/><path d="M37 22H63L68 32H32Z" fill="#46536e"/><rect x="42" y="13" width="16" height="10" rx="3" fill="#5f6d8c"/>` +
    '<path d="M34 34H66C74 44 74 66 66 76H34C26 66 26 44 34 34Z" fill="#fff8d8" stroke="#46536e" stroke-width="3.500"/><path d="M50 40C58 50 61 56 61 62A11 11 0 0 1 39 62C39 56 43 52 45 48C47 50 48 50 50 40Z" fill="#ff9a2e"/><path d="M50 54C54 59 56 62 56 65A6 6 0 0 1 44 65C44 62 47 60 50 54Z" fill="#fff0a0"/>' +
    '<path d="M35 34C30 46 30 64 35 76M65 34C70 46 70 64 65 76" fill="none" stroke="#46536e" stroke-width="3"/><path d="M28 76H72V92A5 5 0 0 1 67 97H33A5 5 0 0 1 28 92Z" fill="#e4573d"/><path d="M28 86H72V92A5 5 0 0 1 67 97H33A5 5 0 0 1 28 92Z" fill="#c43f2a"/>',
);

const cargoBase = `<path d="M0 74H102" stroke="${INK}" stroke-width="7"/><rect x="2" y="68" width="96" height="10" rx="3" fill="#2f3354"/>${spoked(24, 84, 13, '#b9c6d6')}${spoked(76, 84, 13, '#b9c6d6')}`;

const coal =
  `<path d="M8 40C16 18 28 28 36 16C48 4 58 22 66 16C80 12 88 26 92 40Z" fill="${INK}"/><circle cx="34" cy="28" r="5" fill="#5f5a7a"/><circle cx="62" cy="28" r="5" fill="#5f5a7a"/>` +
  '<path d="M2 36H98L92 70H8Z" fill="#3b7fe0"/><path d="M28 40V68M50 40V68M72 40V68" stroke="#2a62b8" stroke-width="5"/>';

const log = (x: number, y: number): string =>
  `<circle cx="${x}" cy="${y}" r="13" fill="#e3b27c" stroke="#8a5434" stroke-width="4"/><circle cx="${x}" cy="${y}" r="5" fill="none" stroke="#b9824e" stroke-width="3"/>`;

const logs = `${log(24, 55)}${log(50, 55)}${log(76, 55)}${log(37, 32)}${log(63, 32)}<path d="M6 28V70M94 28V70" stroke="#e4573d" stroke-width="7" stroke-linecap="round"/>`;

/** Lok mit Baumstämmen und Kohle. */
const gueterzug = pic(
  '<path d="M3 72H97" stroke="#7f90a6" stroke-width="4" stroke-linecap="round"/>' +
    `<g transform="translate(1 42) scale(.29)">${coal}${cargoBase}</g><g transform="translate(30 42) scale(.29)">${logs}${cargoBase}</g>` +
    `<g transform="translate(57 28.500) scale(.43)">${steamEngine}</g>`,
);

/** Frachtkiste aus Holz. */
const kiste = pic(
  '<rect x="6" y="14" width="88" height="80" rx="5" fill="#d99a55"/><path d="M6 34H94M6 54H94M6 74H94" stroke="#a96b30" stroke-width="3"/><path d="M20 80L80 28" stroke="#a96b30" stroke-width="17"/><path d="M20 80L80 28" stroke="#eab574" stroke-width="12"/>' +
    '<path d="M12 20H88V88H12Z" fill="none" stroke="#a96b30" stroke-width="15" stroke-linejoin="round"/><path d="M12 20H88V88H12Z" fill="none" stroke="#eab574" stroke-width="11" stroke-linejoin="round"/>' +
    '<g fill="#6b3f22"><circle cx="12" cy="20" r="2.600"/><circle cx="88" cy="20" r="2.600"/><circle cx="12" cy="88" r="2.600"/><circle cx="88" cy="88" r="2.600"/><circle cx="50" cy="20" r="2.600"/><circle cx="50" cy="88" r="2.600"/><circle cx="12" cy="54" r="2.600"/><circle cx="88" cy="54" r="2.600"/></g>',
);

const lump = (x: number, y: number, s: number): string =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-20 4L-13 -13L4 -18L19 -8L20 9L6 18L-12 16Z" fill="#3b3658"/><path d="M-13 -13L4 -18L19 -8L3 -3Z" fill="#6f6992"/><path d="M-20 4L-13 -13L3 -3L-3 17L-12 16Z" fill="#4f4970"/></g>`;

/** Kohlehaufen mit Schaufel. */
const kohle = pic(
  '<path d="M86 6L62 56" stroke="#c97b3d" stroke-width="7" stroke-linecap="round"/><path d="M78 4L95 12" stroke="#e4573d" stroke-width="8" stroke-linecap="round"/><path d="M52 48L74 58L66 82L40 74Z" fill="#b9c6d6"/>' +
    `<ellipse cx="50" cy="93" rx="48" ry="6" fill="${INK}" opacity=".25"/>${lump(38, 40, 0.8)}${lump(25, 58, 0.95)}${lump(54, 60, 1)}${lump(16, 80, 0.92)}${lump(47, 80, 1.05)}${lump(79, 79, 1)}`,
);

/** Fahrkarte mit Lok, an einer Ecke gelocht. */
const karte = pic(
  '<g transform="rotate(-10 50 50)"><path d="M2 26H98V42A8 8 0 0 0 98 58V76H2V58A8 8 0 0 0 2 42Z" fill="#ffe08a" stroke="#d99a1c" stroke-width="3" stroke-linejoin="round"/><path d="M72 30V73" stroke="#d99a1c" stroke-width="3" stroke-dasharray="4 5"/>' +
    `<g transform="translate(12 29) scale(.46)">${steamEngine}</g><circle cx="85" cy="40" r="5" fill="#46536e"/><path d="M79 54H91M79 62H91M79 69H87" stroke="#b9791a" stroke-width="3.500" stroke-linecap="round"/></g>`,
);

/** Schaffnermütze. */
const muetze = pic(
  '<path d="M4 38C4 20 26 10 50 10S96 20 96 38C96 47 86 52 78 54H22C14 52 4 47 4 38Z" fill="#33508f"/><path d="M96 38C96 47 86 52 78 54H22C40 48 72 44 86 22C92 26 96 32 96 38Z" fill="#26365c"/><path d="M18 30C24 23 32 19 42 18" fill="none" stroke="#7f9ddb" stroke-width="5" stroke-linecap="round"/>' +
    '<path d="M20 50H80V70H20Z" fill="#e4362f"/><path d="M20 66H80" stroke="#ffc83d" stroke-width="4"/><path d="M14 70C34 62 66 62 86 70C92 78 84 88 76 87C62 80 38 80 24 87C16 88 8 78 14 70Z" fill="#1d2440"/><path d="M26 76C40 71 60 71 74 76" fill="none" stroke="#5f6d9c" stroke-width="4" stroke-linecap="round"/>' +
    '<circle cx="50" cy="45" r="13" fill="#ffc83d"/><circle cx="50" cy="45" r="8.500" fill="#e39a1c"/><path d="M50 38.500L52 43L57 43.500L53 46.500L54.500 51L50 48.500L45.500 51L47 46.500L43 43.500L48 43Z" fill="#fff6cf"/>',
);

/** Flügelsignal auf „Fahrt“, dazu das grüne Licht. */
const signal = pic(
  '<path d="M66 8V94" stroke="#46536e" stroke-width="8" stroke-linecap="round"/><path d="M52 95H82" stroke="#6b7690" stroke-width="8" stroke-linecap="round"/><path d="M58 60H74M58 72H74M58 84H74" stroke="#8b98b8" stroke-width="3.500"/>' +
    '<g transform="translate(0 6) rotate(20 66 24)"><rect x="8" y="16" width="62" height="16" rx="3" fill="#e4362f"/><rect x="14" y="21" width="46" height="6" rx="2" fill="#fff"/><circle cx="13" cy="24" r="12" fill="#e4362f"/><circle cx="13" cy="24" r="6" fill="#fff"/></g><circle cx="66" cy="30" r="6" fill="#ffc83d"/>' +
    `<rect x="68" y="38" width="20" height="24" rx="6" fill="#2f3354"/><circle cx="78" cy="50" r="7" fill="#3fd07a"/><circle cx="76" cy="47.500" r="2" fill="#fff"/>${curve('M92 42L97 38M93 51H98M92 59L97 63', '#3fd07a', 3.5)}`,
);

/** Bahnhofsgebäude mit Uhr, davor das Gleis. */
const bahnhof = pic(
  '<rect x="4" y="44" width="92" height="38" fill="#f2c48a"/><path d="M0 46L10 30H90L100 46Z" fill="#c43f2a"/><rect x="31" y="22" width="38" height="60" fill="#ffdcae"/><path d="M26 25L50 4L74 25Z" fill="#e4573d" stroke="#c43f2a" stroke-width="2.500" stroke-linejoin="round"/>' +
    `<circle cx="50" cy="35" r="11" fill="#fff" stroke="#46536e" stroke-width="3.500"/>${curve('M50 28.500V35L54.500 38', INK, 3)}<path d="M40 82V64A10 10 0 0 1 60 64V82Z" fill="#8a5434"/><path d="M50 55V82" stroke="#6b3f22" stroke-width="2.500"/>` +
    '<g fill="#8fd3ff" stroke="#fff" stroke-width="2.500"><rect x="9" y="54" width="8" height="16"/><rect x="21" y="54" width="8" height="16"/><rect x="71" y="54" width="8" height="16"/><rect x="83" y="54" width="8" height="16"/></g>' +
    '<rect y="81" width="100" height="6" fill="#b9c6d6"/><path d="M8 90V98M24 90V98M40 90V98M56 90V98M72 90V98M88 90V98" stroke="#8a5434" stroke-width="6"/><path d="M0 92H100" stroke="#6b7690" stroke-width="4"/>',
);

export const TRAIN_WORD_PICTURES = {
  lok,
  zug,
  rad,
  hupe,
  kran,
  ampel,
  wagen,
  tunnel,
  koffer,
  laterne,
  gueterzug,
  kiste,
  kohle,
  karte,
  muetze,
  signal,
  bahnhof,
} satisfies Readonly<Record<string, Art>>;
