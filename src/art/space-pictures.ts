import { curve, eye, INK, pic } from './pic';
import type { Art } from './svg';

/** Bilder zu Wörtern der Weltraum-Welt, die nicht zugleich Anlautwörter sind. */

/** Eisbrocken mit Schweif. */
const komet = pic(
  '<path d="M98 2C74 8 46 24 26 44L56 74C76 54 92 26 98 2Z" fill="#5fc4ff" opacity=".55"/><path d="M98 2C78 14 52 32 34 50L50 66C68 48 86 22 98 2Z" fill="#bfeaff"/><path d="M70 4C56 8 38 18 24 30M98 32C92 46 82 62 70 74" fill="none" stroke="#8fd8ff" stroke-width="5" stroke-linecap="round"/>' +
    '<circle cx="32" cy="68" r="29" fill="#8a7cc4"/><path d="M32 39A29 29 0 1 1 6 81C26 92 54 80 52 47C46 42 40 39 32 39Z" fill="#6c5da8"/><circle cx="17" cy="60" r="5" fill="#6c5da8"/><circle cx="47" cy="86" r="5" fill="#54468c"/>' +
    `${eye(26, 66, 4.5)}${eye(42, 66, 4.5)}${curve('M28 77C31 81 37 81 40 77')}`,
);

/** Planet mit Ring. */
const planet = pic(
  '<g transform="translate(4 4) scale(.92) rotate(-18 50 50)"><path d="M14 46C2 50 -4 56 0 61C8 72 92 72 100 61C104 56 98 50 86 46" fill="none" stroke="#ffd98a" stroke-width="8" stroke-linecap="round"/><circle cx="50" cy="50" r="34" fill="#ff8a5c"/><path d="M19 36C36 42 64 42 81 36A34 34 0 0 1 84 48C64 55 36 55 16 48A34 34 0 0 1 19 36Z" fill="#ffb27a"/><path d="M72 24A34 34 0 0 1 30 78C62 78 80 54 72 24Z" fill="#e0643c" opacity=".7"/>' +
    '<path d="M0 61C8 72 92 72 100 61" fill="none" stroke="#ffd98a" stroke-width="8" stroke-linecap="round"/><path d="M8 66C28 72 72 72 92 66" fill="none" stroke="#fff3cf" stroke-width="2.500" stroke-linecap="round"/><path d="M28 32C32 26 37 23 43 21" fill="none" stroke="#ffd9bd" stroke-width="5" stroke-linecap="round"/></g>',
);

const roboter = pic(
  `<path d="M50 14V6" stroke="#6b7690" stroke-width="4"/><circle cx="50" cy="6" r="5" fill="#ef4b4b"/><path d="M22 62H12V80M78 62H88V80" fill="none" stroke="#8b98b8" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="82" r="6" fill="#ffc83d"/><circle cx="88" cy="82" r="6" fill="#ffc83d"/>` +
    '<rect x="32" y="86" width="13" height="12" rx="3" fill="#6b7690"/><rect x="55" y="86" width="13" height="12" rx="3" fill="#6b7690"/><rect x="42" y="48" width="16" height="10" fill="#6b7690"/><rect x="24" y="55" width="52" height="34" rx="8" fill="#4a9df0"/><path d="M24 79H76V81A8 8 0 0 1 68 89H32A8 8 0 0 1 24 81Z" fill="#2f7fd6"/>' +
    '<rect x="33" y="62" width="34" height="14" rx="4" fill="#dff3ff"/><circle cx="41" cy="69" r="4" fill="#ef4b4b"/><circle cx="50" cy="69" r="4" fill="#ffc83d"/><circle cx="59" cy="69" r="4" fill="#4fbf67"/>' +
    '<rect x="13" y="26" width="8" height="14" rx="3" fill="#ffc83d"/><rect x="79" y="26" width="8" height="14" rx="3" fill="#ffc83d"/><rect x="19" y="13" width="62" height="38" rx="10" fill="#c9d1e4"/><rect x="25" y="19" width="50" height="26" rx="7" fill="#2f3354"/>' +
    `<circle cx="39" cy="29" r="6.500" fill="#7dffce"/><circle cx="61" cy="29" r="6.500" fill="#7dffce"/><circle cx="39" cy="29" r="2.800" fill="${INK}"/><circle cx="61" cy="29" r="2.800" fill="${INK}"/>${curve('M42 39H58', '#7dffce', 3)}`,
);

export const SPACE_WORD_PICTURES = { komet, planet, roboter } satisfies Readonly<Record<string, Art>>;
