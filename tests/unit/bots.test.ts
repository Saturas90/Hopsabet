import { describe, expect, test } from 'vitest';
import { chaosBot, clumsyBot, idleBot, perfectBot } from '../../src/core/bots';
import { buildNameLevel, WORLD_IDS } from '../../src/core/catalog';
import { FLAT_START } from '../../src/core/constants';
import { LevelRun } from '../../src/core/run';
import { LEVELS } from '../../src/levels';
import { assertSane, play } from './helpers';

const ALL = WORLD_IDS.flatMap((world) => [...LEVELS[world], buildNameLevel(world, 'MUSTERKIND')]);
const table = ALL.map((level) => [`${level.word} (${level.id})`, level] as const);

describe('perfekter Bot', () => {
  test.each(table)('%s: jeder Buchstabe beim ersten Versuch', (_, level) => {
    const { run, events } = play(level, perfectBot(), 60_000);
    expect(run.phase).toBe('done');
    expect(events.filter((e) => e.type === 'collect').map((e) => e.letter).join('')).toBe(level.word);
    expect(events.filter((e) => e.type === 'miss' || e.type === 'fall' || e.type === 'stumble')).toEqual([]);
    // Der richtige Buchstabe lässt sich nehmen, ohne einen falschen zu berühren.
    expect(events.filter((e) => e.type === 'decoy')).toEqual([]);
    expect(events.filter((e) => e.type === 'segment')).toHaveLength(level.segments.length);
  });

  test('gleiches Level, gleiche Tipper: Tick für Tick derselbe Ablauf', () => {
    for (const level of ALL) {
      expect(play(level, perfectBot(), 60_000).events).toEqual(play(level, perfectBot(), 60_000).events);
    }
  });

  test('jedes Segment beginnt und endet am Boden im selben Zustand', () => {
    for (const level of ALL) {
      const run = new LevelRun(level);
      const bot = perfectBot();
      let id = -1;
      while (run.phase !== 'done') {
        if (run.stage.id !== id) {
          id = run.stage.id;
          expect(run.body).toEqual({ x: 0, y: 0, vy: 0, grounded: true, coyote: 0, buffer: 0, collected: false });
        }
        run.step(bot.tap(run));
      }
      expect(run.body.grounded).toBe(true);
    }
  });
});

describe('ungeschickter Bot (±100 ms, 20 % verpasst)', () => {
  test.each(table)('%s: erreicht mit 1000 Seeds immer das Ziel', (_, level) => {
    let mistakes = 0;
    for (let seed = 1; seed <= 1000; seed++) {
      const { run, events } = play(level, clumsyBot(seed), 100_000);
      if (run.phase !== 'done') throw new Error(`Seed ${seed} kommt nicht an`);
      mistakes += events.filter((e) => e.type === 'miss' || e.type === 'fall' || e.type === 'stumble').length;
    }
    // Der Bot macht wirklich Fehler, sonst prüft dieser Test nichts.
    expect(mistakes).toBeGreaterThan(100);
  });
});

describe('untätiger Bot', () => {
  test.each(table)('%s: kein Absturz, keine Sackgasse', (_, level) => {
    const run = new LevelRun(level);
    const bot = idleBot();
    for (let i = 0; i < 20_000; i++) {
      run.step(bot.tap(run));
      assertSane(run);
      // Beispiel-Zeitpunkte: Übernimmt jetzt jemand, der spielen kann, kommt er ans Ziel.
      if (i % 997 === 0) {
        const { run: rescued } = continueFrom(level, i);
        expect(rescued.phase).toBe('done');
      }
    }
    expect(run.phase).not.toBe('done');
    // Nach zwei Fehlversuchen bleibt es bei der leichten Fassung mit Tipp-Hinweis.
    expect(run.stage.easy).toBe(true);
    expect(run.stage.variant.hint).toBe(true);
  });

  function continueFrom(level: (typeof ALL)[number], idleTicks: number): { run: LevelRun } {
    const run = new LevelRun(level);
    for (let i = 0; i <= idleTicks; i++) run.step(false);
    const bot = perfectBot();
    for (let i = 0; i < 60_000 && run.phase !== 'done'; i++) run.step(bot.tap(run));
    return { run };
  }
});

describe('wilder Bot', () => {
  test.each(table)('%s: wildes Tippen führt nie in eine Sackgasse', (_, level) => {
    for (let seed = 1; seed <= 25; seed++) {
      const run = new LevelRun(level);
      const wild = chaosBot(seed);
      for (let i = 0; i < 1500 && run.phase !== 'done'; i++) {
        run.step(wild.tap(run));
        assertSane(run);
      }
      const bot = perfectBot();
      for (let i = 0; i < 60_000 && run.phase !== 'done'; i++) run.step(bot.tap(run));
      expect(run.phase).toBe('done');
    }
  });
});

describe('falsche Buchstaben', () => {
  const withDecoys = ALL.filter((l) => l.segments.some((s) => s.normal.decoys.length > 0));

  test('jeder berührte falsche gibt pro Versuch genau ein Signal', () => {
    const signals = new Map<string, number>();
    withDecoys.forEach((level, i) => {
      for (let seed = 1; seed <= 10; seed++) {
        const run = new LevelRun(level);
        const wild = chaosBot(seed);
        for (let tick = 0; tick < 4000 && run.phase !== 'done'; tick++) {
          run.step(wild.tap(run));
          for (const e of run.drainEvents()) {
            if (e.type !== 'decoy') continue;
            const key = `${i} ${seed} ${run.stage.id} ${e.decoy}`;
            signals.set(key, (signals.get(key) ?? 0) + 1);
          }
        }
      }
    });
    expect(signals.size).toBeGreaterThan(50);
    expect(new Set(signals.values())).toEqual(new Set([1]));
  });

  test('ist der richtige gesammelt, zählt kein falscher mehr', () => {
    for (const level of withDecoys) {
      for (let seed = 1; seed <= 30; seed++) {
        const run = new LevelRun(level);
        const wild = chaosBot(seed);
        for (let i = 0; i < 4000 && run.phase !== 'done'; i++) {
          run.step(wild.tap(run));
          let collected = false;
          for (const e of run.drainEvents()) {
            if (e.type === 'collect') collected = true;
            if (e.type === 'decoy') expect(collected || run.body.collected).toBe(false);
          }
        }
      }
    }
  });
});

describe('Ablauf', () => {
  const [first] = ALL;
  if (!first) throw new Error('keine Level');

  test('zwei Fehlversuche, dann leicht, danach wieder normal', () => {
    const run = new LevelRun(first);
    const kinds: boolean[] = [];
    const bot = perfectBot();
    while (run.stage.index === 0) {
      for (const e of run.drainEvents()) if (e.type === 'segment') kinds.push(e.stage.easy);
      run.step(kinds.length > 2 && bot.tap(run));
    }
    expect(kinds).toEqual([false, false, true]);
    expect(run.stage.easy).toBe(false);
    expect(run.fails).toBe(0);
  });

  test('ein Sturz setzt genau an den Segmentanfang zurück', () => {
    const level = ALL.find((l) => l.segments.some((s) => s.normal.gaps.length > 0));
    if (!level) throw new Error('kein Level mit Loch');
    const run = new LevelRun(level);
    const starts = new Map<number, number>();
    let falls = 0;
    for (let i = 0; i < 3000; i++) {
      run.step(false);
      for (const e of run.drainEvents()) {
        if (e.type === 'fall') falls += 1;
        if (e.type === 'segment') starts.set(e.stage.id, run.worldX);
      }
      if (run.phase === 'run' && run.phaseTicks === 0) expect(run.worldX).toBe(run.stage.origin);
    }
    expect(falls + starts.size).toBeGreaterThan(1);
  });

  test('was als Nächstes kommt, steht fest, bevor es in Sicht kommt, und stimmt dann auch', () => {
    for (const level of ALL) {
      for (const bot of [perfectBot(), clumsyBot(7)]) {
        const run = new LevelRun(level);
        let promised = null as ReturnType<LevelRun['upcoming']>;
        while (run.phase !== 'done') {
          const before = run.stage.id;
          promised = run.upcoming() ?? promised;
          run.step(bot.tap(run));
          if (run.stage.id !== before && run.body.x > 0 && promised && promised !== 'finish') {
            expect(run.stage).toEqual(promised);
          }
          if (run.stage.id !== before) promised = null;
        }
      }
    }
  });

  test('wer kurz vor der Grenze springt, landet im flachen Anfang', () => {
    const run = new LevelRun(first);
    const bot = perfectBot();
    while (run.stage.index === 0) {
      const nearEnd = run.stage.variant.length - run.body.x <= 40 && run.body.collected;
      run.step(bot.tap(run) || nearEnd);
    }
    const crossedFlying = !run.body.grounded;
    while (!run.body.grounded) run.step(false);
    expect(crossedFlying).toBe(true);
    expect(run.body.x).toBeLessThanOrEqual(FLAT_START);
    expect(run.body.y).toBe(0);
  });
});
