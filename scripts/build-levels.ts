/** Erzeugt src/levels/<welt>/*.json aus den Wortlisten. Aufruf: npm run levels */
import { mkdirSync, writeFileSync } from 'node:fs';
import { levelId, WORDS, WORLD_IDS } from '../src/core/catalog';
import { buildLevel } from '../src/core/generator';
import { EASY_VARIANT } from '../src/core/level';
import { checkLevel, solve } from '../src/core/solver';

for (const world of WORLD_IDS) {
  const dir = new URL(`../src/levels/${world}/`, import.meta.url);
  mkdirSync(dir, { recursive: true });
  WORDS[world].forEach((word, i) => {
    const level = buildLevel({ id: levelId(word), word, difficulty: i + 1 });
    checkLevel(level);
    // Die leichte Standardfassung muss nicht in jeder Datei stehen.
    const segments = level.segments.map(({ letter, normal, easy }) =>
      easy === EASY_VARIANT ? { letter, normal } : { letter, normal, easy },
    );
    const file = `${String(i + 1).padStart(2, '0')}-${level.id}.json`;
    writeFileSync(new URL(file, dir), `${JSON.stringify({ ...level, segments }, null, 2)}\n`);
    const windows = level.segments.map((s) => solve(s.normal)?.jumps.map((j) => j.ticks).join('/') ?? '-');
    console.log(`${world}/${file}  Fenster in Ticks: ${windows.join('  ')}`);
  });
}
