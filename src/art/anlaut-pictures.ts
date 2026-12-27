import { curve, eye, face, INK, pic } from './pic';
import type { Art } from './svg';

/** Bilder zu den weiteren Anlautwörtern. Die ersten stehen in pictures.ts, Wörter aus den Leveln behalten ihr Levelbild. */

const star = (x: number, y: number, s: number, fill: string): string =>
  `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -10L3 -3L10 0L3 3L0 10L-3 3L-10 0L-3 -3Z" fill="${fill}"/>`;

const cheeks = (y: number, left: number, right: number): string =>
  `<g fill="#ff8f7a" opacity=".55"><circle cx="${left}" cy="${y}" r="4.500"/><circle cx="${right}" cy="${y}" r="4.500"/></g>`;

const ameise = pic(
  `${curve('M48 60L36 76L26 90M54 62L54 78L48 92M60 60L70 76L80 90', '#5a2a1c', 4.5)}${curve('M22 34C18 22 12 16 6 16M32 32C32 20 36 12 44 10', '#5a2a1c', 4)}<circle cx="6" cy="16" r="4" fill="#5a2a1c"/><circle cx="44" cy="10" r="4" fill="#5a2a1c"/>` +
    '<ellipse cx="78" cy="50" rx="19" ry="16" fill="#8f3f27"/><ellipse cx="53" cy="54" rx="13" ry="11" fill="#a94d30"/><circle cx="27" cy="46" r="19" fill="#b9583a"/><path d="M68 42C73 37 80 36 86 39" stroke="#c9775b" stroke-width="4" stroke-linecap="round" fill="none"/>' +
    `${eye(19, 43, 4.5)}${eye(33, 43, 4.5)}${curve('M19 53C23 58 29 58 33 53')}`,
);

const ananas = pic(
  '<path d="M50 38C40 34 28 30 22 18C32 18 38 22 42 26C36 18 34 10 36 4C44 8 48 16 50 24C52 16 56 8 64 4C66 10 64 18 58 26C62 22 68 18 78 18C72 30 60 34 50 38Z" fill="#4fae45"/><path d="M50 38C46 28 46 14 50 4C54 14 54 28 50 38Z" fill="#7ccc5e"/>' +
    '<ellipse cx="50" cy="66" rx="27" ry="31" fill="#ffc233"/>' +
    curve('M31 45L70 88M25 58L56 95M44 37L76 72M69 45L30 88M75 58L44 95M56 37L24 72', '#dc8f1c', 3),
);

const banane = pic(
  '<path d="M20 12C18 48 34 78 82 80C90 80 94 86 88 89C52 102 8 80 8 26C8 20 10 14 12 11Z" fill="#ffd23d"/><path d="M12 11C10 14 8 20 8 26C8 80 52 102 88 89C50 92 18 70 14 24Z" fill="#eeb01f"/><path d="M11 13L10 4H21L20 14Z" fill="#7a4f24"/><path d="M84 80L93 81L92 88L86 90Z" fill="#7a4f24"/>' +
    curve('M25 34C30 54 44 67 62 72', '#fff0a8', 4),
);

const baum = pic(
  '<path d="M42 60H58L62 96H38Z" fill="#8a5434"/><path d="M50 74L64 58" stroke="#8a5434" stroke-width="6" stroke-linecap="round"/><path d="M26 66C12 66 6 54 12 44C6 32 16 20 28 22C32 8 52 2 62 12C76 8 88 18 85 30C96 36 96 54 84 60C78 70 62 70 54 64C46 72 32 72 26 66Z" fill="#4fae45"/>' +
    '<path d="M30 34C32 26 40 22 46 24M58 24C64 20 72 24 74 30M24 50C28 46 34 46 38 50" stroke="#8bd46f" stroke-width="5" stroke-linecap="round" fill="none"/><g fill="#ef4b4b"><circle cx="66" cy="46" r="5"/><circle cx="46" cy="42" r="5"/><circle cx="30" cy="59" r="4.500"/></g>',
);

const dose = pic(
  '<path d="M20 20V82C20 90 34 95 50 95S80 90 80 82V20Z" fill="#c9d1e4"/><path d="M20 34V72C20 80 34 85 50 85S80 80 80 72V34C80 42 66 46 50 46S20 42 20 34Z" fill="#3fa66a"/><ellipse cx="50" cy="20" rx="30" ry="11" fill="#eef2fb"/><ellipse cx="50" cy="20" rx="23" ry="7" fill="#aeb8d2"/>' +
    '<path d="M50 20L62 14" stroke="#eef2fb" stroke-width="5" stroke-linecap="round"/><path d="M50 53C58 49 66 55 65 63C64 72 57 77 50 77S36 72 35 63C34 55 42 49 50 53Z" fill="#ef4b4b"/><path d="M50 55L44 50L50 52L54 46L55 52L60 53Z" fill="#b9ecb0"/>' +
    curve('M27 42V72', '#8bdca8', 4),
);

const delfin = pic(
  '<path d="M4 90C14 82 22 82 30 88C40 82 48 82 56 88C66 82 76 82 96 90V98H4Z" fill="#7ccbf2"/><path d="M50 22C52 10 62 4 72 4C68 12 68 20 70 28Z" fill="#3f83c4"/>' +
    '<path d="M4 46C10 40 16 40 20 38C30 20 54 14 70 26C84 36 88 52 86 66C92 68 98 74 98 82C90 82 84 78 80 76C74 80 68 82 60 80C62 72 68 68 74 66C72 56 64 50 54 50C42 58 24 56 16 50C12 50 8 50 4 46Z" fill="#5aa4e2"/>' +
    `<path d="M4 46C10 47 16 46 22 46C34 48 46 46 54 50C42 58 24 56 16 50C12 50 8 50 4 46Z" fill="#dff1fd"/><path d="M44 48C46 58 42 66 34 70C32 62 32 54 36 47Z" fill="#3f83c4"/>${eye(29, 37, 4)}`,
);

const elefant = pic(
  '<path d="M34 34C20 14 2 24 4 46C5 62 20 72 32 62ZM66 34C80 14 98 24 96 46C95 62 80 72 68 62Z" fill="#8a9bc0"/><path d="M29 38C20 26 10 32 11 46C12 56 22 60 29 55ZM71 38C80 26 90 32 89 46C88 56 78 60 71 55Z" fill="#f3b6c4"/>' +
    '<path d="M50 14C68 14 76 28 74 44C73 56 66 62 60 66V80C60 86 66 87 68 82C70 78 77 80 76 85C74 96 46 100 42 82L40 66C34 62 27 56 26 44C24 28 32 14 50 14Z" fill="#a5b4d4"/><path d="M36 64C32 68 30 74 32 80C38 78 41 74 42 68ZM64 64C68 68 70 72 69 77C65 76 62 73 61 68Z" fill="#fff"/>' +
    `${curve('M44 72H56M45 80H57', '#8a9bc0', 3)}${eye(39, 42, 4.5)}${eye(61, 42, 4.5)}`,
);

const erdbeere = pic(
  '<path d="M50 24C70 14 92 24 90 46C88 68 66 88 50 96C34 88 12 68 10 46C8 24 30 14 50 24Z" fill="#ef3f45"/><path d="M90 46C88 68 66 88 50 96C46 94 42 91 38 88C62 78 78 56 78 24C86 28 91 36 90 46Z" fill="#cc2b36"/>' +
    '<path d="M50 30L38 40L34 28L18 30L28 18L22 10L40 14L50 2L60 14L78 10L72 18L82 30L66 28L62 40Z" fill="#4fae45"/>' +
    curve('M26 44V48M42 50V54M58 50V54M74 44V48M34 62V66M50 66V70M66 62V66M44 80V83M57 80V83', '#ffe08a', 4),
);

const erde = pic(
  '<circle cx="50" cy="50" r="44" fill="#3f9be8"/><path d="M20 22C30 10 48 6 56 10C54 18 44 18 44 26C52 28 54 36 46 40C38 42 36 50 28 50C22 48 24 40 16 40C12 38 14 28 20 22Z" fill="#5fbf55"/><path d="M64 34C74 28 86 30 91 36C96 52 92 66 84 76C76 78 74 68 74 62C66 60 58 54 58 46C58 40 60 36 64 34Z" fill="#5fbf55"/>' +
    '<path d="M34 62C44 60 52 68 50 76C48 84 44 90 40 92C32 90 28 84 28 76C26 70 28 64 34 62Z" fill="#5fbf55"/><circle cx="50" cy="50" r="44" fill="none" stroke="#a9dcff" stroke-width="4"/><g fill="#fff" opacity=".85"><path d="M8 60C14 54 22 56 26 60H34C36 66 30 68 24 67H12Z"/><path d="M58 22C64 16 72 18 76 22H84C86 28 78 29 74 28H62Z"/></g>',
);

const fahne = pic(
  '<rect x="14" y="8" width="7" height="88" rx="3.500" fill="#a86a3c"/><circle cx="17.500" cy="8" r="6" fill="#ffd23d"/><path d="M21 14C36 4 50 24 66 16C78 10 86 12 94 16V60C86 56 78 54 66 60C50 68 36 48 21 58Z" fill="#a24de8"/><path d="M58 24L62 33L72 34L65 41L67 51L58 46L49 51L51 41L44 34L54 33Z" fill="#ffd23d"/>',
);

const feuer = pic(
  '<g stroke="#7a4326" stroke-width="11" stroke-linecap="round"><path d="M18 92L82 78"/><path d="M18 78L82 92"/></g><path d="M50 4C56 22 82 32 80 58C79 74 66 84 50 84S21 74 20 58C19 44 28 38 32 26C38 30 40 34 41 40C48 32 52 18 50 4Z" fill="#f4622d"/>' +
    '<path d="M52 32C54 44 70 48 68 64C67 74 60 82 50 82S33 74 32 64C32 56 37 52 40 46C44 48 45 51 46 54C50 48 53 40 52 32Z" fill="#ffab2e"/><path d="M51 56C52 62 59 64 58 71C57 78 54 81 50 81S42 78 42 71C42 65 49 63 51 56Z" fill="#fff0a8"/>',
);

const fuchs = pic(
  '<path d="M10 6L40 24H60L90 6L88 48C84 66 66 80 50 94C34 80 16 66 12 48Z" fill="#ee7430"/><path d="M17 17L33 28L18 40ZM83 17L67 28L82 40Z" fill="#5a2a1c"/><path d="M12 48C26 46 40 52 50 70C60 52 74 46 88 48C84 66 66 80 50 94C34 80 16 66 12 48Z" fill="#fff"/>' +
    `${eye(34, 46, 5)}${eye(66, 46, 5)}<ellipse cx="50" cy="86" rx="8" ry="6.500" fill="${INK}"/><circle cx="47" cy="84" r="2" fill="#fff"/>`,
);

const gurke = pic(
  '<g transform="rotate(-32 50 50)"><rect x="-4" y="32" width="88" height="34" rx="17" fill="#3f9c4b"/><path d="M8 42H70M12 57H60" stroke="#7ccc6c" stroke-width="4" stroke-linecap="round" stroke-dasharray="14 9"/></g>' +
    '<circle cx="72" cy="70" r="24" fill="#3f9c4b"/><circle cx="72" cy="70" r="19.500" fill="#d8f3b4"/><g fill="#9ccf73"><ellipse cx="72" cy="60" rx="2.500" ry="4.500"/><ellipse cx="72" cy="80" rx="2.500" ry="4.500"/><ellipse cx="62" cy="70" rx="4.500" ry="2.500"/><ellipse cx="82" cy="70" rx="4.500" ry="2.500"/></g>',
);

const geist = pic(
  '<path d="M50 6C74 6 84 26 84 48V92C78 98 72 94 68 88C64 96 56 98 50 90C44 98 36 96 32 88C28 94 22 98 16 92V48C16 26 26 6 50 6Z" fill="#fff" stroke="#b9c3ee" stroke-width="4"/><path d="M18 56C8 56 4 64 6 70C12 72 18 70 22 64ZM82 56C92 56 96 64 94 70C88 72 82 70 78 64Z" fill="#fff" stroke="#b9c3ee" stroke-width="4" stroke-linejoin="round"/>' +
    `${eye(38, 40, 6)}${eye(62, 40, 6)}<ellipse cx="50" cy="59" rx="8" ry="10" fill="${INK}"/><path d="M44 64C46 60 54 60 56 64C55 68 45 68 44 64Z" fill="#ef6f8b"/>${cheeks(52, 28, 72)}`,
);

const gitarre = pic(
  '<g transform="translate(-3 8) rotate(38 50 50) scale(.88)"><rect x="45" y="-8" width="10" height="56" fill="#6e4a35"/><path d="M42 -18H58L56 -4H44Z" fill="#4a2f22"/><g fill="#ffd23d"><circle cx="40" cy="-14" r="2.500"/><circle cx="60" cy="-14" r="2.500"/><circle cx="41" cy="-7" r="2.500"/><circle cx="59" cy="-7" r="2.500"/></g>' +
    '<path d="M50 38C64 34 72 42 69 51C67 57 68 60 72 64C84 78 74 104 50 104S16 78 28 64C32 60 33 57 31 51C28 42 36 34 50 38Z" fill="#e8923a"/><path d="M50 43C61 40 67 45 64 52C62 58 64 62 68 67C76 79 69 99 50 99S24 79 32 67C36 62 38 58 36 52C33 45 39 40 50 43Z" fill="#f7b45f"/><circle cx="50" cy="62" r="9" fill="#4a2f22"/><rect x="38" y="84" width="24" height="6" rx="2" fill="#6e4a35"/>' +
    `${curve('M47 -4V86M50 -4V86M53 -4V86', '#fff6e0', 1.4)}</g>`,
);

const hase = pic(
  '<path d="M38 40C24 30 22 6 32 2C44 4 48 24 47 38ZM62 40C76 30 78 6 68 2C56 4 52 24 53 38Z" fill="#c9a27c"/><path d="M39 34C31 26 29 12 33 9C40 12 43 24 43 33ZM61 34C69 26 71 12 67 9C60 12 57 24 57 33Z" fill="#f7bcc8"/><path d="M50 32C70 32 80 46 78 64C76 84 64 96 50 96S24 84 22 64C20 46 30 32 50 32Z" fill="#d9b58f"/>' +
    `<circle cx="42" cy="75" r="11" fill="#fff6ea"/><circle cx="58" cy="75" r="11" fill="#fff6ea"/><path d="M45 82H55V92H45Z" fill="#fff" stroke="#d9cfc4" stroke-width="1.500"/><path d="M50 82V92" stroke="#d9cfc4" stroke-width="1.500"/><path d="M44 64H56L50 71Z" fill="#ef6f8b"/>${eye(36, 56, 5.5)}${eye(64, 56, 5.5)}${curve('M34 74L14 70M34 80L15 83M66 74L86 70M66 80L85 83', '#a98660', 2.5)}`,
);

const hut = pic(
  '<ellipse cx="50" cy="74" rx="47" ry="15" fill="#33345e"/><path d="M26 72L22 20C30 12 70 12 78 20L74 72C64 80 36 80 26 72Z" fill="#454780"/><ellipse cx="50" cy="19" rx="28" ry="8" fill="#5c5ea3"/><path d="M25 56C36 64 64 64 75 56L74 72C64 80 36 80 26 72Z" fill="#ef4b5f"/>' +
    curve('M33 32L35 48', '#7f82cc', 5),
);

const iglu = pic(
  '<path d="M6 86C6 46 24 20 50 20S94 46 94 86Z" fill="#e6f4ff" stroke="#8fc4ea" stroke-width="4" stroke-linejoin="round"/>' +
    curve('M12 62H34M66 62H88M20 42H80M50 20V42M32 29L30 42M68 29L70 42M24 62V86M76 62V86M36 42L34 58M64 42L66 58', '#8fc4ea', 3) +
    '<path d="M30 88V72C30 58 38 50 50 50S70 58 70 72V88Z" fill="#cfe8fb" stroke="#8fc4ea" stroke-width="4"/><path d="M38 88V73C38 64 43 59 50 59S62 64 62 73V88Z" fill="#2f4b7c"/><ellipse cx="50" cy="90" rx="48" ry="6" fill="#fff"/>',
);

const idee = pic(
  `${curve('M50 2V8M14 16L20 21M86 16L80 21M2 48H9M98 48H91', '#ffb31f', 6)}<path d="M50 14C70 14 82 28 80 46C78 58 68 62 66 74H34C32 62 22 58 20 46C18 28 30 14 50 14Z" fill="#ffe25c" stroke="#ffb31f" stroke-width="3"/>` +
    `${curve('M42 72L38 48L46 54L50 46L54 54L62 48L58 72', '#e8850c', 3)}${curve('M30 42C30 32 36 25 44 23', '#fff', 5)}<rect x="35" y="75" width="30" height="7" rx="3" fill="#9aa3b8"/><rect x="37" y="83" width="26" height="6" rx="3" fill="#7c86a3"/><path d="M42 90H58C56 97 44 97 42 90Z" fill="#5b6484"/>`,
);

const jacke = pic(
  '<path d="M32 14L10 28L2 72L18 77L26 52V92H74V52L82 77L98 72L90 28L68 14Z" fill="#3b82f6"/><path d="M32 14L10 28L2 72L18 77L26 52L28 30ZM68 14L90 28L98 72L82 77L74 52L72 30Z" fill="#2f6bd0"/><path d="M32 14C38 24 62 24 68 14L62 8H38Z" fill="#ffc83d"/>' +
    `<path d="M50 21V92" stroke="#fff" stroke-width="4" stroke-dasharray="5 3"/>${curve('M33 66H42M58 66H67', '#ffc83d', 5)}<path d="M2 72L18 77L20 70L4 65ZM98 72L82 77L80 70L96 65ZM26 84H74V92H26Z" fill="#ffc83d"/>`,
);

const junge = face({
  skin: '#f3c39a',
  shirt: '#4fbf67',
  back: '',
  front: '<path d="M22 46C16 20 34 8 50 12C60 4 84 14 78 46C76 38 72 34 68 34C60 34 54 30 50 26C44 34 34 34 30 36C26 38 24 42 22 46Z" fill="#c77a2e"/>',
  extra: '<g fill="#c98a5c"><circle cx="45" cy="55" r="1.300"/><circle cx="50" cy="57" r="1.300"/><circle cx="55" cy="55" r="1.300"/></g>',
});

const kuchen = pic(
  '<ellipse cx="50" cy="88" rx="46" ry="8" fill="#dfe7ff"/><path d="M14 48V80C14 88 86 88 86 80V48Z" fill="#c9824a"/><path d="M14 62C30 70 70 70 86 62V70C70 78 30 78 14 70Z" fill="#fff0d6"/><path d="M12 46C12 34 88 34 88 46V54C88 62 80 62 78 56C76 66 66 66 64 58C62 68 50 68 48 59C46 68 36 67 34 58C32 65 24 64 22 56C18 62 12 60 12 54Z" fill="#ff8fb1"/><ellipse cx="50" cy="44" rx="38" ry="9" fill="#ffb3ca"/>' +
    '<g fill="#fff"><rect x="29" y="22" width="6" height="22"/><rect x="47" y="20" width="6" height="26"/><rect x="65" y="22" width="6" height="22"/></g><g fill="#ffab2e"><path d="M32 6C38 14 36 20 32 20S26 14 32 6Z"/><path d="M50 4C56 12 54 18 50 18S44 12 50 4Z"/><path d="M68 6C74 14 72 20 68 20S62 14 68 6Z"/></g>',
);

const loewe = pic(
  '<path d="M50 2L61 10L74 7L79 19L92 24L90 38L98 50L90 62L92 76L79 81L74 93L61 90L50 98L39 90L26 93L21 81L8 76L10 62L2 50L10 38L8 24L21 19L26 7L39 10Z" fill="#b8652a"/><circle cx="28" cy="28" r="9" fill="#f6b84a"/><circle cx="72" cy="28" r="9" fill="#f6b84a"/><circle cx="50" cy="51" r="32" fill="#ffc95c"/>' +
    `<ellipse cx="42" cy="66" rx="11" ry="9" fill="#fff3dc"/><ellipse cx="58" cy="66" rx="11" ry="9" fill="#fff3dc"/><path d="M42 54H58L50 63Z" fill="#8a4326"/>${eye(37, 45, 5)}${eye(63, 45, 5)}${curve('M50 63V69M41 72C45 77 49 74 50 69C51 74 55 77 59 72', INK, 3)}`,
);

const mond = pic(
  `<path d="M62 6C34 8 14 28 14 52C14 78 34 96 58 96C72 96 84 90 90 80C66 82 48 68 46 46C45 28 52 14 62 6Z" fill="#ffd95c"/><path d="M14 52C14 78 34 96 58 96C72 96 84 90 90 80C60 94 24 82 24 28C18 34 14 44 14 52Z" fill="#f2b933"/>${eye(34, 48, 4.5)}${curve('M38 66C42 70 48 70 52 67')}` +
    star(78, 24, 1.1, '#ffe99a') + star(70, 54, 0.8, '#ffe99a') + star(92, 46, 0.6, '#ffe99a'),
);

const nadel = pic(
  `${curve('M66 26C84 8 98 26 84 40C70 54 58 40 44 56C32 70 52 84 66 76C78 68 90 76 92 90', '#ef4b5f', 5)}<path d="M4 96L56 27C62 18 74 12 80 16C85 21 80 33 72 40Z" fill="#c9d1e4" stroke="#7c86a3" stroke-width="3" stroke-linejoin="round"/><path d="M64 31C67 26 72 22 75 23C76 26 72 31 67 34C64 36 62 34 64 31Z" fill="#454a70"/>` +
    `${curve('M22 77L52 41', '#fff', 3)}${curve('M69 29C71 27 73 25 76 20', '#ef4b5f', 5)}`,
);

/** Kaminofen mit Feuer. */
const stove = (x: number, y: number, s: number): string =>
  `<g transform="translate(${x} ${y}) scale(${s})"><rect x="42" y="0" width="16" height="26" fill="#5b6484"/><path d="M22 90L18 98M78 90L82 98" stroke="#33345e" stroke-width="7" stroke-linecap="round"/><rect x="14" y="24" width="72" height="68" rx="7" fill="#454a70"/><rect x="9" y="19" width="82" height="10" rx="5" fill="#5b6484"/>` +
  '<rect x="24" y="36" width="52" height="40" rx="6" fill="#23182e" stroke="#8b95b3" stroke-width="4"/><path d="M50 40C54 50 66 52 64 64C63 72 56 74 50 74S37 72 36 64C36 57 41 55 42 49C45 51 46 53 47 55C50 51 51 46 50 40Z" fill="#f4622d"/><path d="M50 55C52 60 58 62 57 67C56 72 53 74 50 74S43 72 43 67C43 63 48 61 50 55Z" fill="#ffd23d"/><rect x="38" y="82" width="24" height="5" rx="2.500" fill="#8b95b3"/></g>';

const ofen = pic(stove(0, 0, 1));

const oefen = pic(stove(0, 1, 0.52) + stove(47, 1, 0.52) + stove(23, 49, 0.52));

const pilz = pic(
  '<path d="M37 52C39 66 34 78 30 88C36 97 64 97 70 88C66 78 61 66 63 52Z" fill="#fff3dc"/><path d="M58 52C57 68 60 80 56 94C63 93 68 91 70 88C66 78 61 66 63 52Z" fill="#e6d3b3"/><path d="M50 6C78 6 96 30 95 50C94 60 74 60 50 60S6 60 5 50C4 30 22 6 50 6Z" fill="#e5383b"/>' +
    '<g fill="#fff"><circle cx="48" cy="22" r="8"/><circle cx="24" cy="38" r="7"/><circle cx="70" cy="36" r="8"/><circle cx="46" cy="47" r="5.500"/><circle cx="85" cy="50" r="4.500"/></g>',
);

const regenbogen = pic(
  ['#ef4b4b', '#ff9a3d', '#ffd23d', '#5fbf55', '#3f9be8', '#a24de8']
    .map((color, i) => `<path d="M${10 + i * 6} 78V62A${40 - i * 6} ${40 - i * 6} 0 0 1 ${90 - i * 6} 62V78" fill="none" stroke="${color}" stroke-width="6.500"/>`)
    .join('') +
    '<g fill="#fff" stroke="#c3d5f5" stroke-width="2.500"><path d="M8 88C-2 86 0 73 10 74C13 65 27 66 29 74C39 73 41 86 31 88Z"/><path d="M69 88C59 86 61 73 71 74C74 65 88 66 90 74C100 73 102 86 92 88Z"/></g>',
);

const sofa = pic(
  '<path d="M20 86V94M80 86V94" stroke="#6e4a35" stroke-width="7" stroke-linecap="round"/><path d="M16 52V32C16 22 22 18 32 18H68C78 18 84 22 84 32V52Z" fill="#7a5bd6"/><path d="M50 18V52" stroke="#6243bb" stroke-width="3"/><rect x="18" y="52" width="32" height="18" rx="6" fill="#9b80ea"/><rect x="50" y="52" width="32" height="18" rx="6" fill="#9b80ea"/><rect x="12" y="68" width="76" height="20" rx="5" fill="#6243bb"/>' +
    '<rect x="2" y="42" width="19" height="46" rx="9" fill="#8a6be0"/><rect x="79" y="42" width="19" height="46" rx="9" fill="#8a6be0"/><rect x="26" y="33" width="20" height="20" rx="4" fill="#ffc83d" transform="rotate(-10 36 43)"/>',
);

const saege = pic(
  '<g transform="rotate(-24 50 50)"><path d="M32 34L100 44V56L95 63L90 57L85 64L80 58L75 65L70 59L65 66L60 60L55 67L50 61L45 68L40 62L32 68Z" fill="#c9d1e4" stroke="#8b95b3" stroke-width="2.500" stroke-linejoin="round"/><path d="M-2 40C-2 32 6 30 12 32L36 30V70L14 74C4 76 -4 70 -2 60C4 54 4 46 -2 40Z" fill="#e8923a"/><rect x="10" y="43" width="15" height="17" rx="7" fill="#fff6ea"/><circle cx="31" cy="38" r="2.500" fill="#8a5434"/><circle cx="31" cy="62" r="2.500" fill="#8a5434"/></g>',
);

const tisch = pic(
  '<path d="M20 46L16 92H25L31 46ZM80 46L84 92H75L69 46Z" fill="#a9672c"/><path d="M36 46V74H42V46ZM64 46V74H58V46Z" fill="#8a5023"/><path d="M18 28H82L98 44H2Z" fill="#e0a05c"/><rect x="2" y="43" width="96" height="9" rx="3" fill="#c98544"/>' +
    '<path d="M42 16H58L55 35C54 38 46 38 45 35Z" fill="#4a9df0"/><path d="M50 16C46 8 40 8 38 10M50 16C50 8 54 4 58 4" stroke="#4fae45" stroke-width="3" stroke-linecap="round" fill="none"/><circle cx="37" cy="10" r="5" fill="#ef6f8b"/><circle cx="59" cy="5" r="5" fill="#ffd23d"/>',
);

const uhu = pic(
  '<path d="M22 12L40 20H60L78 12L82 44C88 72 72 92 50 92S12 72 18 44Z" fill="#8a5a34"/><path d="M50 50C64 50 70 62 68 74C66 86 58 91 50 91S34 86 32 74C30 62 36 50 50 50Z" fill="#e6c79c"/><path d="M18 46C8 60 12 80 26 86C30 72 28 56 18 46ZM82 46C92 60 88 80 74 86C70 72 72 56 82 46Z" fill="#6e4426"/>' +
    `<circle cx="36" cy="38" r="16" fill="#fff3dc"/><circle cx="64" cy="38" r="16" fill="#fff3dc"/><circle cx="36" cy="38" r="11" fill="#ffab2e"/><circle cx="64" cy="38" r="11" fill="#ffab2e"/>${eye(36, 38, 7)}${eye(64, 38, 7)}<path d="M44 46H56L50 58Z" fill="#e0791f"/>${curve('M42 68L45 71L48 68M52 68L55 71L58 68M47 77L50 80L53 77', '#a9713c', 3)}${curve('M38 94V96M44 94V96M56 94V96M62 94V96', '#e0791f', 5)}`,
);

const ufo = pic(
  '<path d="M34 64L18 98H82L66 64Z" fill="#fff3a0" opacity=".6"/><path d="M26 44C26 22 36 10 50 10S74 22 74 44Z" fill="#b5e6ff" stroke="#7fbfe6" stroke-width="3"/><circle cx="50" cy="34" r="11" fill="#7ed06a"/><path d="M44 24L40 16M56 24L60 16" stroke="#7ed06a" stroke-width="3" stroke-linecap="round"/>' +
    `${eye(46, 33, 3)}${eye(54, 33, 3)}<ellipse cx="50" cy="52" rx="47" ry="16" fill="#8b95b3"/><ellipse cx="50" cy="47" rx="47" ry="14" fill="#c9d1e4"/><path d="M24 44C32 50 68 50 76 44C70 38 30 38 24 44Z" fill="#8b95b3"/><g><circle cx="16" cy="50" r="4.500" fill="#ef4b5f"/><circle cx="38" cy="57" r="4.500" fill="#ffc83d"/><circle cx="62" cy="57" r="4.500" fill="#4fbf67"/><circle cx="84" cy="50" r="4.500" fill="#a24de8"/></g>`,
);

const wal = pic(
  `${curve('M36 24C36 14 30 8 22 10M36 24C36 14 42 8 50 10M36 24V8', '#8fd3ff', 5)}<path d="M4 60C4 40 20 30 38 30C58 30 66 48 76 50C80 48 80 42 76 36C70 34 66 28 66 22C74 22 80 24 84 28C88 22 94 20 99 22C99 30 94 36 89 38C92 66 74 88 42 88C18 88 4 78 4 60Z" fill="#3f7fc4"/>` +
    `<path d="M5 66C20 72 44 72 58 64C62 74 56 84 50 88C24 90 7 82 5 66Z" fill="#dff1fd"/>${curve('M18 72V80M28 74V84M38 74V85M48 71V83', '#a9cdea', 3)}<path d="M46 64C52 72 60 76 68 74C68 66 62 60 54 58Z" fill="#2f66a3"/>${eye(22, 54, 4.5)}`,
);

const zitrone = pic(
  '<path d="M6 60C12 56 14 48 20 38C30 22 54 16 70 26C78 24 88 18 92 24C96 30 88 36 86 44C84 66 62 84 40 80C32 78 26 74 22 72C16 74 8 76 5 70C3 66 4 62 6 60Z" fill="#ffdf3d"/><path d="M86 44C84 66 62 84 40 80C32 78 26 74 22 72C48 76 72 58 78 24C86 20 91 20 92 24C96 30 88 36 86 44Z" fill="#efbf1f"/>' +
    `${curve('M28 44C34 36 42 31 50 30', '#fff6b0', 5)}<path d="M80 22C76 8 60 4 48 8C54 18 68 24 80 22Z" fill="#5fbf55"/>${curve('M54 10C64 12 72 16 79 21', '#3f9c4b', 2.5)}`,
);

const zelt = pic(
  '<ellipse cx="50" cy="88" rx="48" ry="7" fill="#7ccc6c"/><path d="M50 12L94 88H6Z" fill="#ff9a3d"/><path d="M50 12L94 88H68Z" fill="#e2731f"/><path d="M50 30L66 88H34Z" fill="#4a2f5a"/><path d="M50 30L34 88H26C38 72 46 52 50 30ZM50 30L66 88H74C62 72 54 52 50 30Z" fill="#ffd19a"/>' +
    '<path d="M50 14V2" stroke="#8a5434" stroke-width="4" stroke-linecap="round"/><path d="M51 2L66 7L51 12Z" fill="#ef4b4b"/>',
);

const leaf = (x: number, y: number, turn: number): string =>
  `<path transform="translate(${x} ${y}) rotate(${turn})" d="M0 0C-9 -6 -9 -16 0 -23C9 -16 9 -6 0 0Z" fill="#5fbf55"/>`;

const aeste = pic(
  `<g transform="translate(4 7) scale(.88)">${curve('M4 84C24 74 44 66 60 50C70 40 78 26 82 10', '#8a5434', 8)}${curve('M34 71C36 56 32 44 22 32M56 54C68 56 80 60 92 72', '#8a5434', 6)}` +
    leaf(22, 32, -30) + leaf(31, 50, -80) + leaf(34, 60, 55) + leaf(82, 12, 15) + leaf(76, 28, -65) + leaf(74, 34, 80) + leaf(92, 72, 110) + leaf(76, 59, 20) + leaf(72, 58, 160) + leaf(18, 78, 175) +
    '</g>',
);

const car = (x: number, y: number, s: number, color: string, shade: string): string =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M10 16C12 4 18 0 28 0H40C50 0 54 8 58 16Z" fill="${shade}"/><path d="M16 15C18 7 21 5 28 5H31V15ZM35 5H40C46 5 49 9 52 15H35Z" fill="#c8ebfa"/><rect x="0" y="14" width="68" height="17" rx="7" fill="${color}"/><circle cx="64" cy="20" r="3" fill="#fff0a8"/>` +
  `<circle cx="16" cy="31" r="8" fill="${INK}"/><circle cx="52" cy="31" r="8" fill="${INK}"/><circle cx="16" cy="31" r="3.500" fill="#c9d1e4"/><circle cx="52" cy="31" r="3.500" fill="#c9d1e4"/></g>`;

const ueberholen = pic(
  '<rect x="0" y="30" width="100" height="62" rx="8" fill="#7c86a3"/><path d="M4 60H96" stroke="#fff" stroke-width="4" stroke-dasharray="13 9"/>' +
    `${car(4, 14, 0.8, '#3b82f6', '#2f6bd0')}${curve('M4 66H20M2 74H16M6 82H20', '#fff', 3.5)}${car(26, 48, 1.02, '#ef4b4b', '#c93434')}`,
);

export const MORE_ANLAUT_PICTURES = {
  ameise, ananas, banane, baum, dose, delfin, elefant, erdbeere, erde, fahne, feuer, fuchs, gurke, geist, gitarre, hase, hut, iglu, idee, jacke,
  junge, kuchen, loewe, mond, nadel, ofen, pilz, regenbogen, sofa, saege, tisch, uhu, ufo, wal, zitrone, zelt, aeste, oefen, ueberholen,
} satisfies Readonly<Record<string, Art>>;
