import type Phaser from 'phaser';
import type { Theme } from '../theme/types';
import { type Gait, legs, wheels } from './gait';
import { textureKey } from './textures';

export interface HeroPose {
  /** Mitte der Füße in Weltpunkten, y nach oben. */
  readonly x: number;
  readonly y: number;
  readonly mode: 'run' | 'air' | 'stand' | 'tumble' | 'float';
  /** Geschwindigkeit nach oben, -1 bis 1. */
  readonly lift: number;
  readonly angle: number;
}

/** Zeichnet die Figur: Körper, Beine oder Räder, Rückstoß, Blinzeln. */
export class HeroView {
  readonly root: Phaser.GameObjects.Container;
  private readonly inner: Phaser.GameObjects.Container;
  private readonly body: Phaser.GameObjects.Image;
  private readonly gait: Gait;
  private readonly thrust: Phaser.GameObjects.Image;
  private readonly bubble: Phaser.GameObjects.Graphics;
  private readonly shadow: Phaser.GameObjects.Graphics;
  private readonly keys: { readonly open: string; readonly blink: string };
  /** 1 = normal, kleiner = gestaucht. Federt von selbst zurück. */
  private squash = 1;

  constructor(
    scene: Phaser.Scene,
    parent: Phaser.GameObjects.Container,
    theme: Theme,
    private readonly texel: number,
  ) {
    const image = (part: string): Phaser.GameObjects.Image => scene.add.image(0, 0, textureKey(theme, part)).setScale(texel);
    const foot = (): Phaser.GameObjects.Image => image('foot');

    this.keys = { open: textureKey(theme, 'hero'), blink: textureKey(theme, 'heroBlink') };
    this.shadow = scene.add.graphics();
    this.shadow.fillStyle(0x1d1650, 0.25).fillEllipse(0, 0, 56, 10);
    this.thrust = image('thrust').setOrigin(0.5, 0).setPosition(-24, -34).setVisible(false);
    this.body = image('hero').setOrigin(0.52, 1);
    this.gait = theme.gait === 'wheels' ? wheels(scene, foot) : legs(foot);
    this.bubble = scene.add.graphics();
    this.bubble.fillStyle(0xbfe9ff, 0.22).fillCircle(0, -40, 58);
    this.bubble.lineStyle(4, 0xffffff, 0.9).strokeCircle(0, -40, 58);
    this.bubble.lineStyle(6, 0xffffff, 0.9).beginPath().arc(0, -40, 45, 3.6, 4.4).strokePath();
    this.bubble.setVisible(false);
    // Die Drehung geht um die Körpermitte, damit Purzelbäume rund aussehen.
    const feet = scene.add.container(0, 36, [this.thrust, ...this.gait.behind, this.body, ...this.gait.front]);
    this.inner = scene.add.container(0, -36, [feet]);
    this.root = scene.add.container(0, 0, [this.inner, this.bubble]);
    parent.add([this.shadow, this.root]);
  }

  bounce(amount: number): void {
    this.squash = amount;
  }

  update(pose: HeroPose, timeMs: number, deltaMs: number, shadowY: number | null): void {
    this.root.setPosition(pose.x, -pose.y);
    this.squash += (1 - this.squash) * Math.min(1, deltaMs / 70);
    const running = pose.mode === 'run';
    const bob = running ? this.gait.bob(timeMs) : pose.mode === 'stand' ? Math.sin(timeMs / 260) * 1.2 : 0;

    this.inner.setRotation(pose.angle + (pose.mode === 'air' ? -pose.lift * 0.14 : running ? this.gait.lean : 0));
    this.inner.setScale(2 - this.squash, this.squash);

    this.gait.update(pose, timeMs);
    this.body.setY(-9 - bob);
    this.body.setTexture(timeMs % 3400 < 130 || pose.mode === 'tumble' ? this.keys.blink : this.keys.open);

    this.thrust.setVisible(pose.mode === 'air' && pose.lift > 0.05);
    this.thrust.setScale(this.texel, this.texel * (0.6 + pose.lift * 0.6 + Math.sin(timeMs / 24) * 0.12));
    this.bubble.setVisible(pose.mode === 'float');

    this.shadow.setVisible(shadowY !== null);
    if (shadowY !== null) {
      const height = Math.max(0, pose.y - shadowY);
      this.shadow.setPosition(pose.x, -shadowY + 3).setScale(Math.max(0.45, 1 - height / 260));
    }
  }
}
