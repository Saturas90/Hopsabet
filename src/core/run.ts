import { DOWN_TICKS, FAILS_UNTIL_EASY, HERO_HALF_WIDTH, LETTER_HALF, RETURN_TICKS } from './constants';
import type { Level, Segment, Variant } from './level';
import { type Body, startBody, stepBody, takesDecoy } from './physics';

export type RunPhase =
  /** Die Figur läuft und springt. */
  | 'run'
  /** Sie ist gerade gestürzt. */
  | 'down'
  /** Sie schwebt an den Segmentanfang zurück. */
  | 'return'
  /** Das Wort ist fertig. */
  | 'done';

export type RunEvent =
  | { readonly type: 'segment'; readonly stage: Stage }
  | { readonly type: 'jump' }
  | { readonly type: 'land' }
  | { readonly type: 'collect'; readonly letter: string; readonly index: number }
  | { readonly type: 'decoy'; readonly decoy: number; readonly letter: string }
  | { readonly type: 'miss' }
  | { readonly type: 'fall' }
  | { readonly type: 'stumble' }
  | { readonly type: 'done' };

/** Ein Segment an seinem Platz in der Welt. */
export interface Stage {
  /** Zählt bei jedem neuen Versuch hoch. */
  readonly id: number;
  /** Stelle im Wort. */
  readonly index: number;
  readonly letter: string;
  readonly variant: Variant;
  readonly easy: boolean;
  /** Weltpunkt, an dem das Segment beginnt. */
  readonly origin: number;
}

/**
 * Ein laufendes Level. Kennt weder Bild noch Ton: Pro Tick kommt ein Tipp
 * hinein, heraus kommen Zustand und Ereignisse.
 */
export class LevelRun {
  readonly body: Body = startBody();
  phase: RunPhase = 'run';
  /** Ticks seit Beginn der Phase. */
  phaseTicks = 0;
  ticks = 0;
  /** Fehlversuche am aktuellen Buchstaben. */
  fails = 0;
  stage: Stage;

  private events: RunEvent[] = [];
  private bumped = new Set<number>();

  constructor(readonly level: Level) {
    this.stage = this.makeStage(0, 0, 0, 0);
    this.events.push({ type: 'segment', stage: this.stage });
  }

  /** Anzahl der schon sicher gesammelten Buchstaben. */
  get collectedCount(): number {
    if (this.phase === 'done') return this.level.segments.length;
    return this.stage.index + (this.body.collected ? 1 : 0);
  }

  /** Ort der Figur in der Welt. */
  get worldX(): number {
    return this.stage.origin + this.body.x;
  }

  /**
   * Was hinter dem aktuellen Segment kommt, sobald es feststeht: das nächste
   * Segment, dasselbe noch einmal, oder nichts mehr ('finish').
   */
  upcoming(): Stage | 'finish' | null {
    if (this.phase === 'done') return 'finish';
    if (this.phase !== 'run') return null;
    const { index, origin, variant, id } = this.stage;
    const end = origin + variant.length;
    if (this.body.collected) {
      return index + 1 < this.level.segments.length ? this.makeStage(id + 1, index + 1, end, 0) : 'finish';
    }
    const passed = this.body.x > variant.target.x + LETTER_HALF + HERO_HALF_WIDTH;
    return passed ? this.makeStage(id + 1, index, end, this.fails + 1) : null;
  }

  /** Holt alle Ereignisse seit dem letzten Aufruf ab. */
  drainEvents(): RunEvent[] {
    const events = this.events;
    this.events = [];
    return events;
  }

  step(tap: boolean): void {
    this.ticks += 1;
    this.phaseTicks += 1;
    if (this.phase === 'run') this.stepRun(tap);
    else if (this.phase === 'down' && this.phaseTicks >= DOWN_TICKS) this.enter('return');
    else if (this.phase === 'return' && this.phaseTicks >= RETURN_TICKS) this.restartStage();
  }

  private stepRun(tap: boolean): void {
    const { body, stage } = this;
    const before = { grounded: body.grounded || body.coyote > 0, vy: body.vy, collected: body.collected };
    const outcome = stepBody(stage.variant, body, tap);

    if (before.grounded && !body.grounded && body.coyote === 0 && body.vy > 0) this.events.push({ type: 'jump' });
    if (!before.grounded && body.grounded) this.events.push({ type: 'land' });
    if (body.collected && !before.collected) {
      this.events.push({ type: 'collect', letter: stage.letter, index: stage.index });
    }
    stage.variant.decoys.forEach((decoy, i) => {
      if (this.bumped.has(i) || !takesDecoy(body, decoy)) return;
      this.bumped.add(i);
      this.events.push({ type: 'decoy', decoy: i, letter: decoy.letter });
    });

    if (outcome === 'fall' || outcome === 'stumble') {
      this.fails += 1;
      this.events.push({ type: outcome });
      this.enter('down');
    } else if (outcome === 'end') {
      this.finishStage();
    }
  }

  private finishStage(): void {
    const { stage, body } = this;
    const next = this.upcoming();
    if (!body.collected) {
      this.fails += 1;
      this.events.push({ type: 'miss' });
    } else {
      this.fails = 0;
    }
    if (next === 'finish') {
      this.events.push({ type: 'done' });
      this.enter('done');
      return;
    }
    // Springt die Figur gerade, fliegt sie ohne Ruck ins nächste Segment. Dessen
    // flacher Anfang fängt sie auf (geprüft in checkVariant).
    body.x -= stage.variant.length;
    body.collected = false;
    this.begin(next ?? this.makeStage(stage.id + 1, stage.index, stage.origin + stage.variant.length, this.fails));
  }

  private restartStage(): void {
    Object.assign(this.body, startBody());
    this.enter('run');
    this.begin(this.makeStage(this.stage.id + 1, this.stage.index, this.stage.origin, this.fails));
  }

  private begin(stage: Stage): void {
    this.stage = stage;
    this.bumped.clear();
    this.events.push({ type: 'segment', stage });
  }

  private enter(phase: RunPhase): void {
    this.phase = phase;
    this.phaseTicks = 0;
  }

  private makeStage(id: number, index: number, origin: number, fails: number): Stage {
    const segment = this.level.segments[index] as Segment;
    const easy = fails >= FAILS_UNTIL_EASY;
    return { id, index, letter: segment.letter, variant: easy ? segment.easy : segment.normal, easy, origin };
  }
}
