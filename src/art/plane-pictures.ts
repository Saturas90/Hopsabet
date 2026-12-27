import { curve, face, INK, pic } from './pic';
import type { Art } from './svg';

/** Bilder zu den Wörtern der Flugzeug-Welt. Jedes Ding soll auch in Daumengröße eindeutig sein. */

const tyre = (x: number, y: number, r: number): string =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/><circle cx="${x}" cy="${y}" r="${r * 0.45}" fill="#c9d1e4"/>`;

/** Flughafenbus von der Seite. */
const bus = pic(
  '<path d="M3 30C3 22 9 17 17 17H84C92 17 97 23 97 31V78H3Z" fill="#ffc83d"/><path d="M3 62H97V74A5 5 0 0 1 92 79H8A5 5 0 0 1 3 74Z" fill="#e39a1c"/><path d="M12 22H86" stroke="#ffe9a8" stroke-width="4" stroke-linecap="round"/>' +
    '<g fill="#d8f3ff" stroke="#fff" stroke-width="2.500"><rect x="9" y="29" width="18" height="21" rx="3.500"/><rect x="31" y="29" width="18" height="21" rx="3.500"/><path d="M76 29H88C91 29 93 31 93 34V50H76Z"/></g><rect x="54" y="28" width="17" height="47" rx="3" fill="#4a9df0"/><path d="M62.500 30V73" stroke="#fff" stroke-width="2.500"/><path d="M57 34H60M65 34H68" stroke="#d8f3ff" stroke-width="3"/>' +
    '<circle cx="93" cy="65" r="4" fill="#fff6cf"/><rect x="1" y="60" width="5" height="8" rx="2" fill="#ef4b4b"/>' +
    tyre(24, 80, 12) +
    tyre(82, 80, 12),
);

/** Windsack und Böen. */
const wind = pic(
  '<path d="M16 8V98" stroke="#6b7690" stroke-width="6" stroke-linecap="round"/><circle cx="16" cy="7" r="5" fill="#ffc83d"/>' +
    '<path d="M18 12L36 15V45L18 50Z" fill="#ff5f4d"/><path d="M36 15L54 18V41L36 45Z" fill="#fff"/><path d="M54 18L72 21.500V38L54 41Z" fill="#ff5f4d"/><path d="M72 21.500L90 25V34.500L72 38Z" fill="#fff"/>' +
    '<path d="M18 39L36 35V45L18 50Z" fill="#d9402f"/><path d="M36 35L54 33V41L36 45Z" fill="#d5def0"/><path d="M54 33L72 31.500V38L54 41Z" fill="#d9402f"/><path d="M72 31.500L90 30V34.500L72 38Z" fill="#d5def0"/><ellipse cx="18" cy="31" rx="4" ry="19" fill="#a82c20"/>' +
    curve('M30 64H76C90 64 90 48 80 50M38 78H88C99 78 98 93 88 90M28 91H62', '#4a9df0', 6),
);

/** Fliegerhelm mit Schutzbrille. */
const helm = pic(
  '<path d="M50 6C78 6 92 26 92 50C92 66 88 78 80 88H66C62 78 58 72 50 72S38 78 34 88H20C12 78 8 66 8 50C8 26 22 6 50 6Z" fill="#ef4b4b"/><path d="M92 50C92 66 88 78 80 88H66C64 82 61 77 58 74C74 70 82 40 70 11C85 18 92 33 92 50Z" fill="#c93434"/>' +
    '<path d="M42 7H58V36H42Z" fill="#fff"/><path d="M52 7H58V36H52Z" fill="#dfe6f2"/><path d="M22 26C25 20 29 17 34 14" fill="none" stroke="#ff9d92" stroke-width="5" stroke-linecap="round"/>' +
    '<path d="M5 44H95V56H5Z" fill="#46536e"/><path d="M27 34H73C83 34 87 41 86 50C85 61 78 68 68 68C58 68 57 58 50 58S42 68 32 68C22 68 15 61 14 50C13 41 17 34 27 34Z" fill="#46536e"/>' +
    '<path d="M28 40H47V52C43 55 40 62 32 62C25 62 20 57 20 50C19 44 22 40 28 40ZM72 40H53V52C57 55 60 62 68 62C75 62 80 57 80 50C81 44 78 40 72 40Z" fill="#7fd4ff"/><path d="M26 54L37 43M60 54L71 43" stroke="#fff" stroke-width="5" stroke-linecap="round"/>' +
    '<circle cx="13" cy="72" r="9" fill="#ffc83d"/><circle cx="87" cy="72" r="9" fill="#ffc83d"/>',
);

/** Möwe im Flug. */
const moewe = pic(
  '<path d="M44 52C34 30 20 16 3 12C2 32 14 52 34 64Z" fill="#b8c3d9"/><path d="M3 12C2 20 4 28 8 35C10 28 9 20 3 12Z" fill="#3a3f5c"/>' +
    '<path d="M8 74L2 86L14 84L28 76Z" fill="#dfe6f2"/><path d="M10 78C24 60 44 50 62 46C64 36 72 31 80 32C89 33 94 40 92 48C90 58 80 60 74 64C62 76 34 86 10 78Z" fill="#fff" stroke="#b8c3d9" stroke-width="2.500" stroke-linejoin="round"/>' +
    '<path d="M36 62C44 40 58 18 82 6C86 26 78 52 58 66C50 71 40 70 36 62Z" fill="#9fadc9"/><path d="M36 62C46 46 60 32 80 24C76 42 68 58 58 66C50 71 40 70 36 62Z" fill="#c9d3e6"/><path d="M82 6C84 13 84 20 82 27C77 22 74 17 73 11Z" fill="#3a3f5c"/>' +
    `<path d="M91 41L100 46C100 50 97 52 90 51Z" fill="#ffb12e"/><path d="M97 50L95 52L93 51.500L95 49Z" fill="#e4362f"/><circle cx="82" cy="42" r="3.500" fill="${INK}"/><circle cx="83.200" cy="40.800" r="1.200" fill="#fff"/>` +
    curve('M44 78L40 86M54 75L52 83', '#ffb12e', 3.5),
);

/** Mit Schirmmütze und Kopfhörer. */
const pilot = face({
  skin: '#eebd94',
  shirt: '#26365c',
  back: '<path d="M22 50C20 34 30 24 50 24S80 34 78 50L74 62H26Z" fill="#6e4a35"/>',
  front:
    '<path d="M41 79L50 91L59 79L64 84L56 100H44L36 84Z" fill="#fff"/><path d="M47 88H53L55 100H45Z" fill="#ef4b4b"/><path d="M22 92H32M24 97H34M68 92H78M66 97H76" stroke="#ffc83d" stroke-width="3" stroke-linecap="round"/>' +
    '<path d="M20 22C16 10 30 3 50 3S84 10 80 22L76 32H24Z" fill="#26365c"/><path d="M24 26H76V35H24Z" fill="#3b4f82"/><path d="M22 35C34 29 66 29 78 35C76 41 66 40 50 40S24 41 22 35Z" fill="#1a2340"/><path d="M50 9L53 15L60 16L55 20.500L56 27L50 24L44 27L45 20.500L40 16L47 15Z" fill="#ffc83d"/>',
  extra: `<path d="M19 44C17 44 15 47 15 53S17 62 20 62S26 58 26 53S24 44 19 44Z" fill="#46536e"/><path d="M81 44C83 44 85 47 85 53S83 62 80 62S74 58 74 53S76 44 81 44Z" fill="#46536e"/>${curve('M20 61C22 70 28 73 36 71', '#46536e', 3)}<ellipse cx="38" cy="70" rx="4.500" ry="3" fill="#46536e"/>`,
});

const cylinder = (x: number): string =>
  `<rect x="${x + 2}" y="18" width="14" height="8" rx="2" fill="#ffc83d"/><path d="M${x + 9} 10V18" stroke="${INK}" stroke-width="3.500" stroke-linecap="round"/><rect x="${x}" y="25" width="18" height="24" rx="3" fill="#aab4ca"/><path d="M${x - 2} 30H${x + 20}M${x - 2} 37H${x + 20}M${x - 2} 44H${x + 20}" stroke="#6b7690" stroke-width="3.500" stroke-linecap="round"/>`;

/** Flugmotor mit Kühlrippen, Auspuff und Propeller. */
const motor = pic(
  '<path d="M16 6C24 14 25 38 19 50C13 38 8 16 16 6ZM18 98C10 90 9 66 15 54C21 66 26 88 18 98Z" fill="#8a5434"/><path d="M16 6C20 10 22 18 22.500 26L12 25C11 17 12 10 16 6ZM18 98C14 94 12 86 11.500 78L22 79C23 87 22 94 18 98Z" fill="#ffc83d"/><path d="M6 52C6 44 14 40 22 40V64C14 64 6 60 6 52Z" fill="#ef4b4b"/>' +
    cylinder(33) +
    cylinder(55) +
    cylinder(77).replaceAll('width="18"', 'width="16"') +
    '<rect x="21" y="42" width="8" height="22" fill="#6b7690"/><path d="M28 48H92A6 6 0 0 1 98 54V70A8 8 0 0 1 90 78H36A8 8 0 0 1 28 70Z" fill="#ef4b4b"/><path d="M28 66H98V70A8 8 0 0 1 90 78H36A8 8 0 0 1 28 70Z" fill="#c93434"/><g fill="#ffd9d2"><circle cx="36" cy="56" r="2.500"/><circle cx="90" cy="56" r="2.500"/></g><path d="M44 57H82" stroke="#ff9d92" stroke-width="4" stroke-linecap="round"/>' +
    `${curve('M42 78V84C42 90 46 92 52 92H86M64 78V84C64 90 68 92 72 92', '#6b7690', 7)}<circle cx="95" cy="90" r="5" fill="#dfe6f2"/>`,
);

/** Tragfläche von oben, links ein Stück vom Rumpf. */
const fluegel = pic(
  '<path d="M-2 2H14C20 2 24 6 24 12V88C24 94 20 98 14 98H-2Z" fill="#fff"/><path d="M-2 2H4V98H-2Z" fill="#cfd8ea"/><g fill="#4a9df0"><rect x="10" y="10" width="7" height="9" rx="3"/><rect x="10" y="25" width="7" height="9" rx="3"/><rect x="10" y="66" width="7" height="9" rx="3"/><rect x="10" y="81" width="7" height="9" rx="3"/></g>' +
    '<path d="M42 28C42 18 46 13 52 13S62 18 62 28V52H42Z" fill="#4a7de0"/><path d="M42 24C42 17 46 13 52 13S62 17 62 24C56 20 48 20 42 24Z" fill="#26365c"/>' +
    '<path d="M20 30L92 52C97 54 99 58 99 63V76C99 79 97 80 94 79L20 72Z" fill="#ff5f4d"/><path d="M20 60L99 71V76C99 79 97 80 94 79L20 72Z" fill="#c93434"/><path d="M86 50L92 52C97 54 99 58 99 63V76C99 79 97 80 94 79L86 78Z" fill="#ffc83d"/><path d="M28 40L80 55.500" stroke="#ffb3a8" stroke-width="5" stroke-linecap="round"/><path d="M40 63V74M62 66V76" stroke="#fff" stroke-width="3"/>',
);

/** Rollende Treppe, über die man ins Flugzeug steigt. */
const treppe = pic(
  `${tyre(20, 90, 8)}${tyre(82, 90, 8)}<path d="M74 34V86M90 34V86M74 86L90 52M74 60L90 34" stroke="#6b7690" stroke-width="4.500" stroke-linecap="round"/><rect x="8" y="80" width="88" height="7" rx="3" fill="#46536e"/>` +
    '<path d="M6 80V70H20V58H34V46H48V34H96V44H60V56H46V68H32V80Z" fill="#ffc83d"/><path d="M32 80V74H20V80ZM46 68V62H34V68ZM60 56V50H48V56ZM60 44V40H96V44Z" fill="#e39a1c"/><path d="M6 70H20M20 58H34M34 46H48M48 34H96" stroke="#fff3c4" stroke-width="4" stroke-linecap="round"/>' +
    curve('M11 68V46M27 55V32M41 43V19M55 31V9M92 31V9', '#e4362f', 4) +
    curve('M8 48L54 8H93', '#e4362f', 6),
);

/** Triebwerk von vorn. */
const turbine = pic(
  '<circle cx="50" cy="50" r="48" fill="#4a7de0"/><path d="M50 2A48 48 0 0 1 50 98A54 54 0 0 0 50 2Z" fill="#335fb8"/><circle cx="50" cy="50" r="39" fill="#dfe6f2"/><circle cx="50" cy="50" r="35" fill="#26365c"/>' +
    Array.from({ length: 12 }, (_, i) => `<path d="M46 40C44 30 46 22 52 16C58 20 58 30 54 40Z" fill="${i % 2 ? '#b8c3d9' : '#8b98b8'}" transform="rotate(${i * 30} 50 50)"/>`).join('') +
    '<circle cx="50" cy="50" r="13" fill="#ff7a4d"/><path d="M50 50C52 46 57 48 56 53C55 58 47 59 44 54C41 47 47 40 54 41" fill="none" stroke="#fff" stroke-width="3.500" stroke-linecap="round"/><path d="M11 34C15 23 23 15 34 11" fill="none" stroke="#a9c5ff" stroke-width="5" stroke-linecap="round"/>',
);

/** Passagierflugzeug beim Steigflug. */
const flugzeug = pic(
  '<g transform="translate(9 4) rotate(-14 50 50) scale(.88)"><path d="M8 46L-2 18H12L30 42Z" fill="#e4362f"/><path d="M60 46L42 24H51L78 45Z" fill="#aab4ca"/>' +
    '<path d="M4 46C10 42 20 41 30 41H78C92 41 102 48 102 55C102 62 92 66 80 66H40C24 66 8 58 4 46Z" fill="#fff"/><path d="M4 46C12 56 28 59 42 59H101C98 64 90 66 80 66H40C24 66 8 58 4 46Z" fill="#cfd8ea"/><path d="M86 45C94 46 99 49 101 52H86Z" fill="#3a4f82"/>' +
    '<g fill="#4a9df0"><circle cx="34" cy="50" r="3.200"/><circle cx="44" cy="50" r="3.200"/><circle cx="54" cy="50" r="3.200"/><circle cx="64" cy="50" r="3.200"/><circle cx="74" cy="50" r="3.200"/></g><path d="M12 53L-2 62H8L26 57Z" fill="#c43f2a"/>' +
    '<rect x="50" y="70" width="22" height="12" rx="6" fill="#4a7de0"/><path d="M66 70A6 6 0 0 1 66 82C70 80 70 72 66 70Z" fill="#26365c"/><path d="M42 60H70L36 90H25Z" fill="#e4362f"/><path d="M56 60H70L36 90H30Z" fill="#c43f2a"/></g>',
);

export const PLANE_WORD_PICTURES = {
  bus,
  wind,
  helm,
  moewe,
  pilot,
  motor,
  fluegel,
  treppe,
  turbine,
  flugzeug,
} satisfies Readonly<Record<string, Art>>;
