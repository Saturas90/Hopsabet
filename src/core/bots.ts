import { RUN_SPEED } from './constants';
import type { Variant } from './level';
import { Rng } from './rng';
import type { LevelRun } from './run';
import { type JumpWindow, SegmentSolver } from './solver';

/** Entscheidet in jedem Tick, ob getippt wird. */
export interface Bot {
  tap(run: LevelRun): boolean;
}

const solvers = new WeakMap<Variant, SegmentSolver>();

/** Nächster nötiger Sprung ab dem jetzigen Zustand, laut Solver. */
export function nextJump(run: LevelRun): JumpWindow | null {
  const { variant } = run.stage;
  let solver = solvers.get(variant);
  if (!solver) {
    solver = new SegmentSolver(variant);
    solvers.set(variant, solver);
  }
  return solver.evaluate(run.body).jump;
}

/** Ein geplanter Tipp und wie ihn die Hand wirklich ausführt. */
interface Slip {
  readonly missed: boolean;
  readonly offsetTicks: number;
}

/** Plant mit dem Solver und tippt so genau, wie `slip` es zulässt. */
class PlanningBot implements Bot {
  private stageId = -1;
  private tapX: number | null = null;
  private missed = false;
  /** Ticks bis zum nächsten Planen, 0 = nichts vor. */
  private wait = 0;

  constructor(private readonly slip: () => Slip) {}

  tap(run: LevelRun): boolean {
    if (run.phase !== 'run') return false;
    if (this.stageId !== run.stage.id) {
      this.stageId = run.stage.id;
      this.tapX = null;
      this.wait = 1;
    }
    if (this.wait > 0) {
      this.wait -= 1;
      if (this.wait === 0) this.plan(run);
    }
    if (this.tapX === null || run.body.x < this.tapX) return false;
    this.tapX = null;
    // Nach einem Tipp sofort weiterplanen, nach einem verpassten erst nach einer Schrecksekunde.
    this.wait = this.missed ? 30 : 1;
    return !this.missed;
  }

  private plan(run: LevelRun): void {
    const jump = nextJump(run);
    if (!jump) return;
    const { missed, offsetTicks } = this.slip();
    this.missed = missed;
    this.tapX = jump.tap + offsetTicks * RUN_SPEED;
  }
}

/** Tippt immer genau in der Mitte des Zeitfensters. */
export function perfectBot(): Bot {
  return new PlanningBot(() => ({ missed: false, offsetTicks: 0 }));
}

/** Tippt bis zu 100 ms (6 Ticks) zu früh oder zu spät und verpasst 20 % aller Tipper. */
export function clumsyBot(seed: number): Bot {
  const rng = new Rng(seed);
  return new PlanningBot(() => ({ missed: rng.chance(20), offsetTicks: rng.int(-6, 6) }));
}

/** Tippt nie. */
export function idleBot(): Bot {
  return { tap: () => false };
}

/** Tippt wild drauflos, im Schnitt etwa zweimal pro Sekunde. */
export function chaosBot(seed: number): Bot {
  const rng = new Rng(seed);
  return { tap: () => rng.chance(3) };
}
