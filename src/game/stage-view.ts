import type Phaser from 'phaser';
import type { Stage } from '../core/run';
import { guidePath, solve } from '../core/solver';
import type { Theme } from '../theme/types';

const DEPTH = 1400;

/** Zeichnet festen Boden von x0 bis x1. An Lochkanten ist er abgerundet. */
export function drawGround(
  g: Phaser.GameObjects.Graphics,
  colors: Theme['colors'],
  x0: number,
  x1: number,
  roundLeft: boolean,
  roundRight: boolean,
): void {
  // Gerade Kanten überlappen das Nachbarstück. Die inneren Flächen reichen dabei
  // weiter als der helle Rand, sonst schimmert er an der Naht als Strich durch.
  const layer = (color: number, y: number, height: number, overlap: number, radius: number): void => {
    const left = roundLeft ? x0 : x0 - overlap;
    const right = roundRight ? x1 : x1 + overlap;
    g.fillStyle(color).fillRoundedRect(left, y, right - left, height, {
      tl: roundLeft ? radius : 0,
      tr: roundRight ? radius : 0,
      bl: 0,
      br: 0,
    });
  };
  layer(colors.groundRim, 0, 60, 2, 16);
  layer(colors.ground, 13, 97, 5, 14);
  layer(colors.groundDeep, 108, DEPTH, 8, 0);
  // Krater, immer am selben Weltort, damit nichts springt.
  const step = 170;
  for (let i = Math.ceil(x0 / step); i * step < x1; i++) {
    const jitter = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
    const x = i * step + jitter * 60;
    const rx = 16 + jitter * 18;
    // Kein Krater ragt über eine Lochkante.
    if (x - rx < x0 + 20 || x + 70 > x1 - 20) continue;
    g.fillStyle(colors.groundSpot).fillEllipse(x, 44 + jitter * 26, rx * 2, 14 + jitter * 6);
    g.fillStyle(colors.ground).fillEllipse(x + 40, 150 + jitter * 60, 60, 18);
  }
}

/** Alles, was zu einem Segment gehört. */
export class StageView {
  private readonly root: Phaser.GameObjects.Container;
  private readonly target: Phaser.GameObjects.Container;
  private readonly targetBaseY: number;
  private readonly decoys: { image: Phaser.GameObjects.Image; baseY: number; bumped: boolean }[] = [];
  private readonly dust: { dot: Phaser.GameObjects.Image; x: number; y: number }[] = [];
  private readonly tapZone: Phaser.GameObjects.Graphics | null = null;
  /** Bereich, in dem ein Tipp zum Ziel führt, für die tippende Hand. */
  readonly hintFrom: number = 0;
  readonly hintTo: number = 0;
  private collected = false;

  constructor(
    private readonly scene: Phaser.Scene,
    parent: Phaser.GameObjects.Container,
    readonly stage: Stage,
    theme: Theme,
    private readonly texel: number,
  ) {
    const { variant, origin } = stage;
    this.root = scene.add.container(origin, 0);
    parent.add(this.root);

    const g = scene.add.graphics();
    let x = 0;
    for (const gap of variant.gaps) {
      drawGroundLocal(g, theme, origin, x, gap.x, x > 0, true);
      x = gap.x + gap.w;
    }
    drawGroundLocal(g, theme, origin, x, variant.length, x > 0, false);
    // Die Lochfüllung liegt hinter den Bodenkanten.
    const holes = scene.add.graphics();
    for (const gap of variant.gaps) holes.fillStyle(0x120b38, 0.82).fillRect(gap.x - 16, 26, gap.w + 32, DEPTH);
    this.root.add([holes, g]);

    for (const p of variant.platforms) {
      const slab = scene.add.graphics();
      slab.fillStyle(theme.colors.platformGlow, 0.35).fillEllipse(p.x + p.w / 2, -p.y + 30, p.w * 0.7, 16);
      slab.fillStyle(theme.colors.platformSide).fillRoundedRect(p.x - 6, -p.y, p.w + 12, 24, 12);
      slab.fillStyle(theme.colors.platformTop).fillRoundedRect(p.x - 6, -p.y, p.w + 12, 11, 5.5);
      this.root.add(slab);
    }
    for (const stone of variant.stones) {
      this.root.add(scene.add.image(stone.x, 4, 'stone').setOrigin(0.5, 1).setScale(texel * 0.86));
    }

    if (variant.hint) {
      const jump = solve(variant)?.jumps[0];
      if (jump) {
        this.hintFrom = jump.from;
        this.hintTo = jump.to;
        this.tapZone = scene.add.graphics();
        const w = jump.to - jump.from;
        this.tapZone.fillStyle(0xffe27a).fillRoundedRect(jump.from, -3, w, 14, 7);
        this.root.add(this.tapZone);
      }
    }

    // Sternenstaub zeigt den Weg, solange er keine Buchstaben-Entscheidung verrät.
    if (variant.decoys.length === 0) {
      for (const point of guidePath(variant)) {
        if (Math.abs(point.x - variant.target.x) < 44 && Math.abs(point.y - variant.target.y) < 44) continue;
        const dot = scene.add.image(point.x, -point.y, 'dust').setScale(texel);
        this.dust.push({ dot, ...point });
        this.root.add(dot);
      }
    }

    for (const decoy of variant.decoys) {
      const image = scene.add.image(decoy.x, -decoy.y, `letter-${decoy.letter}`).setScale(texel * 0.7);
      this.decoys.push({ image, baseY: -decoy.y, bumped: false });
      this.root.add(image);
    }

    this.targetBaseY = -variant.target.y;
    this.target = scene.add.container(variant.target.x, this.targetBaseY);
    if (stage.easy) {
      const glow = scene.add.graphics();
      glow.fillStyle(0xffe27a, 0.28).fillCircle(0, 0, 58).fillStyle(0xffe27a, 0.35).fillCircle(0, 0, 46);
      this.target.add(glow);
    }
    this.target.add(scene.add.image(0, 0, `letter-${stage.letter}`).setScale(texel * 0.7));
    this.root.add(this.target);
  }

  get end(): number {
    return this.stage.origin + this.stage.variant.length;
  }

  fadeIn(ms: number): void {
    this.root.setAlpha(0);
    this.scene.tweens.add({ targets: this.root, alpha: 1, duration: ms });
  }

  update(timeMs: number, heroX: number, heroMiddleY: number): void {
    if (!this.collected) this.target.y = this.targetBaseY + Math.sin(timeMs / 380) * 4;
    this.decoys.forEach((d, i) => {
      if (!d.bumped) d.image.y = d.baseY + Math.sin(timeMs / 380 + 2 + i) * 4;
    });
    this.tapZone?.setAlpha(0.55 + Math.sin(timeMs / 120) * 0.35);
    const localX = heroX - this.stage.origin;
    for (const d of this.dust) {
      if (d.dot.visible && Math.abs(d.x - localX) < 30 && Math.abs(d.y - heroMiddleY) < 46) d.dot.setVisible(false);
    }
  }

  /** Nimmt den Buchstaben aus dem Segment und gibt zurück, wo er war. */
  takeTarget(): { x: number; y: number } {
    this.collected = true;
    this.target.setVisible(false);
    return { x: this.stage.origin + this.target.x, y: this.target.y };
  }

  /** Der falsche Buchstabe federt weg und kommt sanft zurück. */
  bumpDecoy(index: number, direction: 1 | -1): void {
    const decoy = this.decoys[index];
    if (!decoy || decoy.bumped) return;
    decoy.bumped = true;
    const { image, baseY } = decoy;
    this.scene.tweens.add({ targets: image, x: image.x + 90, duration: 700, ease: 'Sine.easeOut' });
    this.scene.tweens.add({ targets: image, y: baseY - direction * 70, duration: 350, ease: 'Sine.easeOut', yoyo: true });
    this.scene.tweens.add({ targets: image, angle: 24, scaleX: this.texel * 0.82, scaleY: this.texel * 0.56, duration: 120, yoyo: true, repeat: 1 });
    this.scene.tweens.add({ targets: image, alpha: 0.45, delay: 350, duration: 400 });
  }

  destroy(): void {
    this.scene.tweens.killTweensOf([this.root, ...this.decoys.map((d) => d.image)]);
    this.root.destroy();
  }
}

/** drawGround rechnet in Weltorten (für ruhige Krater), der Container liegt aber am Segmentanfang. */
function drawGroundLocal(
  g: Phaser.GameObjects.Graphics,
  theme: Theme,
  origin: number,
  from: number,
  to: number,
  roundLeft: boolean,
  roundRight: boolean,
): void {
  g.save();
  g.translateCanvas(-origin, 0);
  drawGround(g, theme.colors, origin + from, origin + to, roundLeft, roundRight);
  g.restore();
}
