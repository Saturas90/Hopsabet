import type Phaser from 'phaser';

export interface HeroPose {
  /** Mitte der Füße in Weltpunkten, y nach oben. */
  readonly x: number;
  readonly y: number;
  readonly mode: 'run' | 'air' | 'stand' | 'tumble' | 'float';
  /** Geschwindigkeit nach oben, -1 bis 1. */
  readonly lift: number;
  readonly angle: number;
}

/** Zeichnet Lumi: Körper, zwei Stiefel, Rückstoß, Blinzeln. */
export class HeroView {
  readonly root: Phaser.GameObjects.Container;
  private readonly inner: Phaser.GameObjects.Container;
  private readonly body: Phaser.GameObjects.Image;
  private readonly boots: readonly [Phaser.GameObjects.Image, Phaser.GameObjects.Image];
  private readonly flame: Phaser.GameObjects.Image;
  private readonly bubble: Phaser.GameObjects.Graphics;
  private readonly shadow: Phaser.GameObjects.Graphics;
  /** 1 = normal, kleiner = gestaucht. Federt von selbst zurück. */
  private squash = 1;

  constructor(scene: Phaser.Scene, parent: Phaser.GameObjects.Container, private readonly texel: number) {
    const image = (key: string, originX: number, originY: number): Phaser.GameObjects.Image =>
      scene.add.image(0, 0, key).setOrigin(originX, originY).setScale(texel);

    this.shadow = scene.add.graphics();
    this.shadow.fillStyle(0x1d1650, 0.25).fillEllipse(0, 0, 56, 10);
    this.flame = image('flame', 0.5, 0).setPosition(-24, -34).setVisible(false);
    const back = image('boot', 0.35, 1);
    const front = image('boot', 0.35, 1);
    this.boots = [back, front];
    this.body = image('hero', 0.52, 1);
    this.bubble = scene.add.graphics();
    this.bubble.fillStyle(0xbfe9ff, 0.22).fillCircle(0, -40, 58);
    this.bubble.lineStyle(4, 0xffffff, 0.9).strokeCircle(0, -40, 58);
    this.bubble.lineStyle(6, 0xffffff, 0.9).beginPath().arc(0, -40, 45, 3.6, 4.4).strokePath();
    this.bubble.setVisible(false);
    // Die Drehung geht um die Körpermitte, damit Purzelbäume rund aussehen.
    this.inner = scene.add.container(0, -36, [this.flame, back, this.body, front]);
    for (const part of [this.flame, back, front, this.body]) part.y += 36;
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
    const phase = timeMs / 62;
    const bob = running ? Math.abs(Math.sin(phase)) * 3 : pose.mode === 'stand' ? Math.sin(timeMs / 260) * 1.2 : 0;

    this.inner.setRotation(pose.angle + (pose.mode === 'air' ? -pose.lift * 0.14 : running ? 0.04 : 0));
    this.inner.setScale(2 - this.squash, this.squash);

    const [back, front] = this.boots;
    const stride = running ? Math.sin(phase) : 0;
    const place = (boot: Phaser.GameObjects.Image, s: number, restX: number): void => {
      const lift = running ? Math.max(0, Math.cos(phase) * Math.sign(s || 1)) * 9 : pose.mode === 'air' ? 5 : 0;
      boot.setPosition(restX + s * 13, 36 - lift);
      boot.setRotation(running ? -s * 0.35 : pose.mode === 'air' ? 0.35 : 0);
    };
    place(back, -stride, -14);
    place(front, stride, 8);
    this.body.setY(36 - 9 - bob);
    this.body.setTexture(timeMs % 3400 < 130 || pose.mode === 'tumble' ? 'heroBlink' : 'hero');

    this.flame.setVisible(pose.mode === 'air' && pose.lift > 0.05);
    this.flame.setScale(this.texel, this.texel * (0.6 + pose.lift * 0.6 + Math.sin(timeMs / 24) * 0.12));
    this.bubble.setVisible(pose.mode === 'float');

    this.shadow.setVisible(shadowY !== null);
    if (shadowY !== null) {
      const height = Math.max(0, pose.y - shadowY);
      this.shadow.setPosition(pose.x, -shadowY + 3).setScale(Math.max(0.45, 1 - height / 260));
    }
  }
}
