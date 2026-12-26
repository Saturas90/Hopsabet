import { AIR_TICKS, HERO_HEIGHT, MIN_WINDOW_TICKS, RUN_SPEED } from './constants';
import { type Level, LevelError, type Variant } from './level';
import { type Body, canJump, type Outcome, startBody, stepBody, takesDecoy } from './physics';

/**
 * Zeitfenster eines nötigen Sprungs. Weil die Figur immer gleich schnell läuft,
 * entspricht jeder Ort genau einem Tick: Getippt wird, während body.x zwischen
 * `from` und `to` liegt (beide eingeschlossen).
 */
export interface JumpWindow {
  readonly from: number;
  readonly to: number;
  /** Mitte des Fensters, der sicherste Augenblick. */
  readonly tap: number;
  readonly ticks: number;
}

interface Verdict {
  readonly ok: boolean;
  /** Der nächste nötige Sprung. Fehlt er, führt reines Laufen ans Ziel. */
  readonly jump: JumpWindow | null;
  /** So viele Sprünge sind von hier aus höchstens noch nötig. */
  readonly count: number;
}

const LOST: Verdict = { ok: false, jump: null, count: Number.POSITIVE_INFINITY };
const COASTING: Verdict = { ok: true, jump: null, count: 0 };

/** Ein Zustand samt allem, was schon über ihn bekannt ist. */
interface Node {
  readonly body: Body;
  idle?: Node | null;
  outcome?: Outcome;
  wins?: boolean;
  tapCount?: number;
  verdict?: Verdict;
}

/**
 * Ein Tick wie im Spiel, nur strenger: Wer einen falschen Buchstaben nimmt, ist
 * vom sicheren Weg abgekommen. Im Spiel selbst darf er danach weiterlaufen.
 */
function stepCleanly(variant: Variant, body: Body, tap: boolean): Outcome {
  const outcome = stepBody(variant, body, tap);
  return variant.decoys.some((decoy) => takesDecoy(body, decoy)) ? 'stumble' : outcome;
}

/** Eindeutiger Schlüssel eines Zustands. Alle Teile sind ganz und begrenzt, das Ergebnis bleibt unter 2^53. */
function keyOf(b: Body): number {
  let key = b.x / RUN_SPEED;
  key = key * 0x20000 + b.y;
  key = key * 0x4000 + b.vy + 0x2000;
  key = key * 16 + b.coyote;
  key = key * 16 + b.buffer;
  return key * 4 + (b.grounded ? 2 : 0) + (b.collected ? 1 : 0);
}

/**
 * Sucht vollständig, ob eine Fassung sicher zu schaffen ist. "Sicher" heißt:
 * Für den nächsten nötigen Sprung gibt es ein zusammenhängendes Fenster von
 * mindestens `minWindow` Ticks, und zwar so, dass nach JEDEM Tipp in diesem
 * Fenster auch der Rest wieder sicher zu schaffen ist, ohne einen falschen
 * Buchstaben zu nehmen. Von allen sicheren
 * Wegen zählt der mit den wenigsten Sprüngen, damit nur nötige übrig bleiben.
 */
export class SegmentSolver {
  private readonly nodes = new Map<number, Node>();

  constructor(
    readonly variant: Variant,
    readonly minWindow: number = MIN_WINDOW_TICKS,
  ) {}

  evaluate(start: Body): Verdict {
    return this.judge(this.nodeFor(start));
  }

  private nodeFor(body: Body): Node {
    const key = keyOf(body);
    let node = this.nodes.get(key);
    if (!node) {
      node = { body: { ...body } };
      this.nodes.set(key, node);
    }
    return node;
  }

  /** Der Zustand einen Tick später ohne Tippen, oder null, wenn der Lauf hier endet. */
  private idle(node: Node): Node | null {
    if (node.idle === undefined) {
      const next = { ...node.body };
      node.outcome = stepCleanly(this.variant, next, false);
      node.wins = node.outcome === 'end' && next.collected && next.grounded && next.y === 0;
      node.idle = node.outcome === 'run' ? this.nodeFor(next) : null;
    }
    return node.idle;
  }

  /** So viele Sprünge braucht es noch, wenn an dieser Stelle getippt wird. */
  private jumpsAfterTap(node: Node): number {
    if (node.tapCount === undefined) {
      node.tapCount = Number.POSITIVE_INFINITY;
      if (canJump(node.body)) {
        const next = { ...node.body };
        if (stepCleanly(this.variant, next, true) === 'run') node.tapCount = this.judge(this.nodeFor(next)).count;
      }
    }
    return node.tapCount;
  }

  private judge(start: Node): Verdict {
    start.verdict ??= this.search(start);
    return start.verdict;
  }

  private search(start: Node): Verdict {
    // 1. Einfach weiterlaufen: Reicht das schon?
    const path: Node[] = [];
    for (let node: Node | null = start; node; node = this.idle(node)) path.push(node);
    if (path.at(-1)?.wins) return COASTING;

    // 2. Sonst das längste Fenster mit den wenigsten Sprüngen suchen.
    const counts = path.map((node) => this.jumpsAfterTap(node));
    const limits = [...new Set(counts.filter(Number.isFinite))].sort((a, b) => a - b);
    for (const limit of limits) {
      const jump = this.longestWindow(start.body, counts, limit);
      if (jump) return { ok: true, jump, count: limit + 1 };
    }
    return LOST;
  }

  private longestWindow(start: Body, counts: readonly number[], limit: number): JumpWindow | null {
    let best: JumpWindow | null = null;
    let first = 0;
    for (let i = 0; i <= counts.length; i++) {
      if ((counts[i] ?? Number.POSITIVE_INFINITY) <= limit) continue;
      const ticks = i - first;
      if (ticks >= this.minWindow && ticks > (best?.ticks ?? 0)) {
        const from = start.x + first * RUN_SPEED;
        best = { from, to: from + (ticks - 1) * RUN_SPEED, tap: from + (ticks >> 1) * RUN_SPEED, ticks };
      }
      first = i + 1;
    }
    return best;
  }
}

export interface Solution {
  /** Die nötigen Sprünge in ihrer Reihenfolge, jeweils in der Mitte getippt. */
  readonly jumps: readonly JumpWindow[];
  readonly minTicks: number;
}

/** Löst eine Fassung ab dem Segmentanfang, oder null, wenn sie nicht sicher lösbar ist. */
export function solve(variant: Variant, minWindow: number = MIN_WINDOW_TICKS): Solution | null {
  return follow(new SegmentSolver(variant, minWindow));
}

function follow(solver: SegmentSolver): Solution | null {
  const { variant } = solver;
  const body = startBody();
  const jumps: JumpWindow[] = [];
  for (;;) {
    const verdict = solver.evaluate(body);
    if (!verdict.ok) return null;
    const jump = verdict.jump;
    if (jump) jumps.push(jump);
    // Den Weg wirklich nachlaufen, statt dem Ergebnis nur zu glauben.
    for (;;) {
      const tapped = jump !== null && body.x === jump.tap;
      const outcome = stepCleanly(variant, body, tapped);
      if (outcome === 'end') {
        if (!body.collected || !body.grounded || body.y !== 0) return null;
        return { jumps, minTicks: Math.min(...jumps.map((j) => j.ticks), Number.MAX_SAFE_INTEGER) };
      }
      if (outcome !== 'run') return null;
      if (tapped) break;
    }
  }
}

/** Erreicht die Figur das Ziel auch ganz ohne Tippen? */
export function solvesItself(variant: Variant): boolean {
  const body = startBody();
  for (;;) {
    const outcome = stepBody(variant, body, false);
    if (outcome === 'end') return body.collected;
    if (outcome !== 'run') return false;
  }
}

/**
 * Tippt das Kind kurz vor dem Ende eines Segments, kommt die Figur fliegend im
 * nächsten an. Der flache Anfang fängt das auf: Aus jedem dieser Zustände muss
 * das Segment genauso sicher zu schaffen sein.
 */
export function flyingEntries(): Body[] {
  const flat: Variant = { length: 1e6, gaps: [], stones: [], platforms: [], target: { x: -1000, y: 0 }, decoys: [], hint: false };
  const body = startBody();
  const entries: Body[] = [];
  stepBody(flat, body, true);
  for (let i = 0; i <= AIR_TICKS && !body.grounded; i++) {
    entries.push({ ...body, x: 0 });
    stepBody(flat, body, false);
  }
  return entries;
}

const ENTRIES = flyingEntries();

/** Löst eine Fassung aus jedem möglichen Anfangszustand: am Boden und fliegend. */
export function solveFromAnywhere(variant: Variant, minWindow: number = MIN_WINDOW_TICKS): Solution | null {
  const solver = new SegmentSolver(variant, minWindow);
  const solution = follow(solver);
  return solution && ENTRIES.every((entry) => solver.evaluate(entry).ok) ? solution : null;
}

/** Wirft einen LevelError, wenn die Fassung nicht aus jedem Anfangszustand sicher lösbar ist. */
export function checkVariant(variant: Variant, path = 'variant', minWindow: number = MIN_WINDOW_TICKS): Solution {
  const solution = solveFromAnywhere(variant, minWindow);
  if (!solution) throw new LevelError(`${path}: nicht lösbar mit Zeitfenstern von mindestens ${minWindow} Ticks`);
  return solution;
}

/** Prüft jede Fassung jedes Segments. */
export function checkLevel(level: Level, minWindow: number = MIN_WINDOW_TICKS): void {
  const checked = new Set<Variant>();
  level.segments.forEach((segment, i) => {
    for (const kind of ['normal', 'easy'] as const) {
      if (checked.has(segment[kind])) continue;
      checkVariant(segment[kind], `${level.id}.segments[${i}].${kind}`, minWindow);
      checked.add(segment[kind]);
    }
  });
}

/**
 * Die Flugbahn der nötigen Sprünge: Mitte der Figur in Weltpunkten, alle paar
 * Ticks. Das Spiel streut dort Sternenstaub als Wegweiser.
 */
export function guidePath(variant: Variant, everyTicks = 5): { x: number; y: number }[] {
  const jumps = solve(variant)?.jumps ?? [];
  const taps = new Set(jumps.map((jump) => jump.tap));
  const points: { x: number; y: number }[] = [];
  const body = startBody();
  let airborne = 0;
  while (stepBody(variant, body, taps.has(body.x)) === 'run') {
    airborne = body.grounded ? 0 : airborne + 1;
    if (airborne % everyTicks === 3) points.push({ x: body.x, y: (body.y >> 8) + (HERO_HEIGHT >> 1) });
  }
  return points;
}
