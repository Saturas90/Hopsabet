import type { Bot } from '../../src/core/bots';
import type { Level, Variant } from '../../src/core/level';
import { LevelRun, type RunEvent } from '../../src/core/run';

export function variant(overrides: Partial<Variant> = {}): Variant {
  return {
    length: 1000,
    gaps: [],
    stones: [],
    platforms: [],
    target: { x: 560, y: 130 },
    decoys: [],
    hint: false,
    ...overrides,
  };
}

export interface PlayResult {
  readonly run: LevelRun;
  readonly events: RunEvent[];
}

/** Spielt, bis das Level fertig ist oder die Ticks verbraucht sind. */
export function play(level: Level, bot: Bot, maxTicks: number): PlayResult {
  const run = new LevelRun(level);
  const events = run.drainEvents();
  while (run.phase !== 'done' && run.ticks < maxTicks) {
    run.step(bot.tap(run));
    events.push(...run.drainEvents());
  }
  return { run, events };
}

/** Ein gesunder Zustand: ganze Zahlen, nie unter dem Boden, nie außerhalb des Segments. */
export function assertSane(run: LevelRun): void {
  const { body, stage } = run;
  for (const n of [body.x, body.y, body.vy, body.coyote, body.buffer, stage.origin]) {
    if (!Number.isSafeInteger(n)) throw new Error(`Keine ganze Zahl im Zustand: ${n}`);
  }
  if (body.x < 0 || body.x > stage.variant.length) throw new Error(`Figur außerhalb des Segments: ${body.x}`);
  if (run.phase === 'run' && body.y < 0) throw new Error(`Figur läuft unter dem Boden: ${body.y}`);
}
