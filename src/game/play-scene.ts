import Phaser from 'phaser';
import { RETURN_TICKS, RUN_SPEED, SUB, TICKS_PER_SECOND } from '../core/constants';
import type { Level } from '../core/level';
import { LevelRun, type RunEvent } from '../core/run';
import type { Theme } from '../theme/types';
import { Backdrop } from './backdrop';
import { HeroView } from './hero-view';
import { drawGround, groundPeriod } from './ground';
import { StageView } from './stage-view';
import { textureKey } from './textures';
import { viewLayout } from './view-layout';

const TICK_MS = 1000 / TICKS_PER_SECOND;
/** Nach einer Ruckelpause wird höchstens so viel nachgeholt, der Rest verfällt. */
const MAX_TICKS_PER_FRAME = 6;
const CELEBRATE_TICKS = 100;

export interface PlayListener {
  onEvent(event: RunEvent, run: LevelRun): void;
  /** Die Figur hat gejubelt, jetzt darf die Oberfläche übernehmen. */
  onCelebrated(run: LevelRun): void;
  /** Mitte des Feldes für diesen Buchstaben in der Wortleiste, in CSS-Pixeln. */
  letterSlot(index: number): { x: number; y: number } | null;
  hudHeight(): number;
}

/** Wird vor jedem Tick gerufen. Nur der Test-Zugang nutzt das. */
export type TickHook = (run: LevelRun) => void;

/** Zeigt ein laufendes Level und reicht Tipps an den Kern weiter. Enthält selbst keine Spielregeln. */
export class PlayScene extends Phaser.Scene {
  run: LevelRun | null = null;
  tickHook: TickHook | null = null;
  /** Zeitraffer für automatische Tests, sonst immer 1. */
  speed = 1;
  /** Angehalten wird nur noch gezeichnet, die Zeit steht. */
  halted = false;

  /** Aussehen der Welt. Wechselt mit useTheme(). */
  private theme: Theme;
  private readonly pixelRatio: number;
  private readonly texel: number;
  private listener: PlayListener | null = null;
  private backdrop!: Backdrop;
  private world!: Phaser.GameObjects.Container;
  private stageLayer!: Phaser.GameObjects.Container;
  /** Eingesammelte Buchstaben auf dem Weg in die Wortleiste. */
  private flying!: Phaser.GameObjects.Container;
  private groundBefore!: Phaser.GameObjects.Graphics;
  private groundAfter!: Phaser.GameObjects.Graphics;
  private hero!: HeroView;
  private hand!: Phaser.GameObjects.Image;
  private sparkle!: Phaser.GameObjects.Particles.ParticleEmitter;
  private confetti!: Phaser.GameObjects.Particles.ParticleEmitter;
  private smoke!: Phaser.GameObjects.Particles.ParticleEmitter;
  private nextPuffAt = 0;

  private stages: StageView[] = [];
  private nextStage: StageView | null = null;
  private accumulator = 0;
  private tapped = false;
  private previous = { x: 0, y: 0 };
  private downAt = { x: 0, kind: 'fall' as 'fall' | 'stumble' };
  private celebrated = false;
  /** Berührte falsche Buchstaben im laufenden Level, für den Test-Zugang. */
  wrongCount = 0;
  private unit = 1;
  private heroScreenX = 0;
  private groundScreenY = 0;
  private cameraX = 0;

  constructor(
    theme: Theme,
    options: { pixelRatio: number; texel: number },
  ) {
    super('play');
    this.theme = theme;
    this.pixelRatio = options.pixelRatio;
    this.texel = options.texel;
  }

  create(): void {
    this.build();
    this.input.on(Phaser.Input.Events.POINTER_DOWN, () => this.tap());
    this.input.keyboard?.on('keydown-SPACE', (event: KeyboardEvent) => {
      if (!event.repeat) this.tap();
    });
    this.scale.on(Phaser.Scale.Events.RESIZE, () => this.layout());
    this.layout();
  }

  /** Tauscht das Aussehen der Welt. Die Texturen des Themas müssen schon geladen sein. */
  useTheme(theme: Theme): void {
    if (theme === this.theme) return;
    this.clear();
    this.backdrop.destroy();
    this.world.destroy();
    this.theme = theme;
    this.build();
    this.layout();
  }

  private build(): void {
    const { colors } = this.theme;
    this.backdrop = new Backdrop(this, this.theme, this.texel);
    this.world = this.add.container(0, 0);
    this.groundBefore = this.add.graphics();
    drawGround(this.groundBefore, colors.ground, { x0: -4000, x1: 2, roundLeft: false, roundRight: false });
    this.stageLayer = this.add.container(0, 0);
    this.groundAfter = this.add.graphics();
    drawGround(this.groundAfter, colors.ground, { x0: 0, x1: 5000, roundLeft: false, roundRight: false });
    this.world.add([this.groundBefore, this.stageLayer, this.groundAfter]);
    this.hero = new HeroView(this, this.world, this.theme, this.texel);
    this.hand = this.add.image(0, 0, 'hand').setOrigin(0.36, 0.1).setVisible(false);
    this.sparkle = this.add.particles(0, 0, textureKey(this.theme, 'spark'), {
      emitting: false,
      speed: { min: 60, max: 260 },
      lifespan: { min: 350, max: 750 },
      scale: { start: 1.5 * this.texel, end: 0 },
      gravityY: 200,
    });
    this.confetti = this.add.particles(0, 0, 'confetti', {
      emitting: false,
      speed: { min: 180, max: 520 },
      angle: { min: 215, max: 325 },
      lifespan: { min: 1400, max: 2400 },
      scale: { min: 0.7 * this.texel, max: 1.3 * this.texel },
      rotate: { min: 0, max: 360 },
      gravityY: 480,
      tint: [...colors.confetti],
    });
    this.smoke = this.add.particles(0, 0, 'smoke', {
      emitting: false,
      speedX: { min: -30, max: 10 },
      speedY: { min: -70, max: -40 },
      lifespan: { min: 700, max: 1100 },
      scale: { start: 0.45 * this.texel, end: 1.3 * this.texel },
      alpha: { start: 0.9, end: 0 },
    });
    this.flying = this.add.container(0, 0);
    this.world.add([this.smoke, this.sparkle, this.confetti, this.hand, this.flying]);
  }

  tap(): void {
    this.tapped = true;
  }

  start(level: Level, listener: PlayListener): void {
    this.clear();
    this.listener = listener;
    this.run = new LevelRun(level);
    this.wrongCount = 0;
    this.layout();
    this.handleEvents(this.run);
    this.previous = { x: this.run.worldX, y: 0 };
  }

  clear(): void {
    this.tweens.killAll();
    // Wer mitten im Flug aufhört, soll den Buchstaben nicht im nächsten Level wiedersehen.
    this.flying.removeAll(true);
    for (const view of this.stages) view.destroy();
    this.nextStage?.destroy();
    // Hinter den Tafeln bleibt das letzte Bild stehen, auch dort soll der Boden durchgehen.
    if (this.run) this.continueGround(this.run.worldX - 1500);
    this.stages = [];
    this.nextStage = null;
    this.run = null;
    this.listener = null;
    this.accumulator = 0;
    this.tapped = false;
    this.celebrated = false;
    this.hand.setVisible(false);
  }

  layout(): void {
    const width = this.scale.width / this.pixelRatio;
    const height = this.scale.height / this.pixelRatio;
    const view = viewLayout(width, height, this.listener?.hudHeight() ?? 90);
    this.unit = view.zoom * this.pixelRatio;
    this.heroScreenX = view.heroX * this.pixelRatio;
    this.groundScreenY = view.groundY * this.pixelRatio;
    this.world.setScale(this.unit).setY(this.groundScreenY);
    this.backdrop.resize(this.scale.width, this.scale.height, this.unit, this.groundScreenY);
    // Auch ohne laufendes Level: Wird das Gerät hinter einer Tafel gedreht, bleibt der Ort derselbe.
    this.lookAt(this.cameraX);
  }

  override update(time: number, delta: number): void {
    const run = this.run;
    if (!run) return;
    if (this.halted) {
      this.render(run, 0, time, 0);
      return;
    }
    this.accumulator = Math.min(this.accumulator + delta * this.speed, MAX_TICKS_PER_FRAME * this.speed * TICK_MS);
    while (this.accumulator >= TICK_MS) {
      this.accumulator -= TICK_MS;
      this.tickHook?.(run);
      this.previous = { x: run.worldX, y: run.body.y / SUB };
      const tap = this.tapped;
      this.tapped = false;
      run.step(tap);
      this.handleEvents(run);
    }
    this.revealUpcoming(run);
    this.render(run, this.accumulator / TICK_MS, time, delta);
    if (!this.celebrated && run.phase === 'done' && run.phaseTicks > CELEBRATE_TICKS) {
      this.celebrated = true;
      this.listener?.onCelebrated(run);
    }
  }

  private handleEvents(run: LevelRun): void {
    for (const event of run.drainEvents()) {
      this.showEvent(event, run);
      this.listener?.onEvent(event, run);
    }
  }

  private showEvent(event: RunEvent, run: LevelRun): void {
    const middle = { x: run.worldX, y: -run.body.y / SUB - 34 };
    const view = this.stages.at(-1);
    switch (event.type) {
      case 'segment':
        this.enterStage(run);
        break;
      case 'jump':
        this.hero.bounce(1.22);
        break;
      case 'land':
        this.hero.bounce(0.78);
        this.sparkle.explode(3, middle.x, -run.body.y / SUB);
        break;
      case 'collect':
        if (view) this.flyLetter(view.takeTarget(), event.letter, event.index);
        this.sparkle.explode(18, middle.x + 20, middle.y - 20);
        break;
      case 'decoy':
        this.wrongCount += 1;
        view?.bumpDecoy(event.decoy);
        // Die Figur schüttelt sich kurz, läuft aber weiter.
        this.tweens.add({
          targets: this.hero.root,
          angle: { from: -9, to: 9 },
          duration: 80,
          yoyo: true,
          repeat: 2,
          onComplete: () => this.hero.root.setAngle(0),
        });
        break;
      case 'fall':
      case 'stumble':
        this.downAt = { x: run.worldX, kind: event.type };
        if (event.type === 'stumble') this.sparkle.explode(8, middle.x + 16, middle.y);
        break;
      case 'miss':
        break;
      case 'done':
        this.confetti.explode(46, middle.x + 80, middle.y - 20);
        break;
    }
  }

  private enterStage(run: LevelRun): void {
    const { stage } = run;
    const planned = this.nextStage;
    this.nextStage = null;
    const current = this.stages.at(-1);
    if (planned?.stage.id === stage.id) {
      this.stages.push(planned);
    } else {
      planned?.destroy();
      // Nach einem Sturz steht dasselbe Segment am selben Ort neu da.
      if (current?.stage.origin === stage.origin) this.stages.pop()?.destroy();
      this.stages.push(new StageView(this, this.stageLayer, stage, this.theme, this.texel));
    }
    while (this.stages.length > 2) this.stages.shift()?.destroy();
    this.continueGround(stage.origin + stage.variant.length);
  }

  /** Baut das nächste Segment auf, sobald der Kern weiß, welches es wird. */
  private revealUpcoming(run: LevelRun): void {
    if (this.nextStage) return;
    const upcoming = run.upcoming();
    if (!upcoming || upcoming === 'finish') return;
    this.nextStage = new StageView(this, this.stageLayer, upcoming, this.theme, this.texel);
    // Erst wenn das Segment ganz da ist, weicht ihm der glatte Boden. Sonst blitzt kurz der Himmel durch.
    this.nextStage.fadeIn(220, () => this.continueGround(upcoming.origin + upcoming.variant.length));
  }

  /**
   * Hinter dem letzten Segment geht der Boden flach weiter. Er beginnt etwas früher,
   * auf dem flachen Segmentende, damit sein Muster genau weiterläuft.
   */
  private continueGround(x: number): void {
    const period = groundPeriod(this.theme.colors.ground);
    this.groundAfter.setX(Math.floor(x / period) * period);
  }

  private flyLetter(from: { x: number; y: number }, letter: string, index: number): void {
    const image = this.add.image(from.x, from.y, textureKey(this.theme, `letter-${letter}`)).setScale(this.texel * 0.7);
    this.flying.add(image);
    const slot = this.listener?.letterSlot(index);
    const start = { x: this.world.x + from.x * this.unit, y: this.world.y + from.y * this.unit };
    const end = slot ? { x: slot.x * this.pixelRatio, y: slot.y * this.pixelRatio } : { x: this.scale.width / 2, y: 0 };
    this.tweens.addCounter({
      from: 0,
      to: 1,
      duration: 520,
      ease: 'Sine.easeIn',
      onUpdate: (tween) => {
        const t = tween.getValue() ?? 1;
        // Auf dem Bildschirm rechnen, weil die Welt währenddessen weiterläuft.
        const x = start.x + (end.x - start.x) * t;
        const y = start.y + (end.y - start.y) * t - Math.sin(t * Math.PI) * 40 * this.unit;
        image.setPosition((x - this.world.x) / this.unit, (y - this.world.y) / this.unit);
        image.setScale(this.texel * 0.7 * (1 + Math.sin(t * Math.PI) * 0.35 - t * 0.35));
      },
      onComplete: () => image.destroy(),
    });
  }

  private render(run: LevelRun, alpha: number, time: number, delta: number): void {
    const { body, phase, stage } = run;
    const t = run.phaseTicks + alpha;
    let x = this.previous.x + (run.worldX - this.previous.x) * alpha;
    let y = this.previous.y + (body.y / SUB - this.previous.y) * alpha;
    let cameraX = x;
    let shadowY: number | null = 0;
    let angle = 0;
    let mode: 'run' | 'air' | 'stand' | 'tumble' | 'float' = body.grounded || body.coyote > 0 ? 'run' : 'air';

    if (phase === 'run') {
      shadowY = groundUnder(run);
    } else if (phase === 'down') {
      x = this.downAt.x;
      cameraX = x;
      mode = 'tumble';
      shadowY = null;
      if (this.downAt.kind === 'fall') {
        y = -(2 * t + 0.3 * t * t);
        angle = t * 0.09;
      } else {
        const hop = Math.min(1, t / 26);
        x -= hop * 46;
        y = Math.sin(hop * Math.PI) * 46;
        angle = -hop * Math.PI * 2;
        shadowY = 0;
      }
    } else if (phase === 'return') {
      const p = Math.min(1, t / RETURN_TICKS);
      const e = p * p * (3 - 2 * p);
      const from = this.downAt.kind === 'fall' ? { x: this.downAt.x, y: -220 } : { x: this.downAt.x - 46, y: 0 };
      x = from.x + (stage.origin - from.x) * e;
      y = from.y * (1 - e) + Math.sin(e * Math.PI) * 120;
      cameraX = this.downAt.x + (stage.origin - this.downAt.x) * e;
      mode = 'float';
      shadowY = null;
    } else {
      // Auslaufen, dann vor Freude hüpfen.
      const glide = Math.min(t, 50);
      const start = stage.origin + body.x;
      x = start + RUN_SPEED * (glide - (glide * glide) / 100);
      y = t > 50 ? Math.abs(Math.sin((t - 50) / 9)) * 34 : 0;
      cameraX = x;
      mode = t < 50 ? 'run' : 'stand';
    }

    this.hero.update({ x, y, mode, lift: Math.max(-1, Math.min(1, body.vy / 2349)), angle }, time, delta, shadowY);
    this.puff(x, y, mode, time);
    this.lookAt(cameraX);
    for (const view of this.stages) view.update(time, x, y + 30);
    this.nextStage?.update(time, x, y + 30);
    this.showHand(run, x, time);
  }

  /** Schiebt Welt und Hintergrund so, dass dieser Weltort dort steht, wo die Figur läuft. */
  private lookAt(x: number): void {
    this.cameraX = x;
    this.world.x = this.heroScreenX - x * this.unit;
    this.backdrop.update(x);
  }

  /** Rauch aus dem Schornstein, solange die Lok fährt. */
  private puff(x: number, y: number, mode: 'run' | 'air' | 'stand' | 'tumble' | 'float', time: number): void {
    const { chimney } = this.theme;
    if (!chimney || this.halted || time < this.nextPuffAt || (mode !== 'run' && mode !== 'air')) return;
    this.nextPuffAt = time + 170;
    this.smoke.emitParticleAt(x + chimney.x, -y - chimney.y, 1);
  }

  /** Die Hand tippt neben der Figur, sobald ein Tipp zum Ziel führt. */
  private showHand(run: LevelRun, x: number, time: number): void {
    const view = this.stages.at(-1);
    const visible = run.phase === 'run' && run.stage.variant.hint && !run.body.collected && run.body.grounded;
    this.hand.setVisible(visible && view !== undefined && run.body.x < view.hintTo);
    if (!this.hand.visible || !view) return;
    const active = run.body.x >= view.hintFrom;
    const press = active ? (Math.sin(time / 70) + 1) / 2 : 0;
    this.hand.setPosition(x + 58, -26 + press * 14);
    this.hand.setScale(this.texel * (active ? 1.15 - press * 0.2 : 0.9)).setAlpha(active ? 1 : 0.55);
  }
}

/** Höhe der Fläche unter der Figur, oder null über einem Loch. */
function groundUnder({ body, stage }: LevelRun): number | null {
  const height = body.y / SUB;
  let best: number | null = stage.variant.gaps.some((g) => body.x > g.x && body.x < g.x + g.w) ? null : 0;
  for (const p of stage.variant.platforms) {
    if (p.y <= height && body.x > p.x && body.x < p.x + p.w && p.y > (best ?? -1)) best = p.y;
  }
  return best;
}

