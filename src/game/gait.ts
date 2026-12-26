import type Phaser from 'phaser';
import type { HeroPose } from './hero-view';

type Part = Phaser.GameObjects.Image | Phaser.GameObjects.Graphics;

/** Wie sich die Figur fortbewegt. Alle Teile rechnen ab der Mitte der Füße, y nach unten. */
export interface Gait {
  /** Teile hinter und vor dem Körper. */
  readonly behind: readonly Part[];
  readonly front: readonly Part[];
  update(pose: HeroPose, timeMs: number): void;
  /** So weit lehnt sich der Körper beim Laufen nach vorn. */
  readonly lean: number;
  /** So weit hebt sich der Körper beim Laufen. */
  bob(timeMs: number): number;
}

/** Ein Schritt dauert so viele Millisekunden pro Bogenmaß. */
const STEP_MS = 62;

/** Zwei Stiefel, die im Wechsel nach vorn schwingen. */
export function legs(foot: () => Phaser.GameObjects.Image): Gait {
  const back = foot().setOrigin(0.35, 1);
  const front = foot().setOrigin(0.35, 1);
  return {
    behind: [back],
    front: [front],
    lean: 0.04,
    bob: (timeMs) => Math.abs(Math.sin(timeMs / STEP_MS)) * 3,
    update(pose, timeMs) {
      const phase = timeMs / STEP_MS;
      const running = pose.mode === 'run';
      const stride = running ? Math.sin(phase) : 0;
      const place = (boot: Phaser.GameObjects.Image, s: number, restX: number): void => {
        const lift = running ? Math.max(0, Math.cos(phase) * Math.sign(s || 1)) * 9 : pose.mode === 'air' ? 5 : 0;
        boot.setPosition(restX + s * 13, -lift);
        boot.setRotation(running ? -s * 0.35 : pose.mode === 'air' ? 0.35 : 0);
      };
      place(back, -stride, -14);
      place(front, stride, 8);
    },
  };
}

const WHEEL_RADIUS = 16;
const WHEELS_X = [-22, 20] as const;

/** Zwei Räder, die genau so weit rollen, wie die Figur fährt, verbunden mit einer Kuppelstange. */
export function wheels(scene: Phaser.Scene, foot: () => Phaser.GameObjects.Image): Gait {
  const pair = WHEELS_X.map((x) => foot().setOrigin(0.5).setPosition(x, -WHEEL_RADIUS));
  const rod = scene.add.graphics();
  rod.fillStyle(0x2a2146).fillRoundedRect(WHEELS_X[0] - 5, -4.5, WHEELS_X[1] - WHEELS_X[0] + 10, 9, 4.5);
  rod.fillStyle(0xdfe6f2).fillRoundedRect(WHEELS_X[0] - 3.5, -3, WHEELS_X[1] - WHEELS_X[0] + 7, 6, 3);
  return {
    behind: [],
    front: [...pair, rod],
    lean: 0,
    bob: (timeMs) => Math.abs(Math.sin(timeMs / 95)) * 1.6,
    update(pose) {
      const angle = pose.x / WHEEL_RADIUS;
      // In der Luft hängen die Räder ein wenig durch.
      const y = -WHEEL_RADIUS + (pose.mode === 'air' ? 4 : 0);
      for (const wheel of pair) wheel.setRotation(angle).setY(y);
      rod.setPosition(Math.cos(angle) * 6, y + Math.sin(angle) * 6);
    },
  };
}

const GEAR_RADIUS = 11;
const GEAR_X = [-24, 16] as const;

/** Fahrwerk eines Flugzeugs: zwei kleine Räder an Streben. Im Flug verschwinden sie halb im Rumpf. */
export function gear(scene: Phaser.Scene, foot: () => Phaser.GameObjects.Image): Gait {
  const pair = GEAR_X.map((x) => foot().setOrigin(0.5).setPosition(x, -GEAR_RADIUS));
  const struts = scene.add.graphics();
  for (const x of GEAR_X) struts.fillStyle(0x46536e).fillRect(x - 3, -34, 6, 24);
  let raised = 0;
  let lastMs = 0;
  return {
    behind: [struts, ...pair],
    front: [],
    lean: 0,
    bob: (timeMs) => Math.abs(Math.sin(timeMs / 80)) * 1.4,
    update(pose, timeMs) {
      raised += ((pose.mode === 'air' ? 9 : 0) - raised) * Math.min(1, Math.max(0, timeMs - lastMs) / 80);
      lastMs = timeMs;
      struts.setY(-raised);
      for (const wheel of pair) wheel.setRotation(pose.x / GEAR_RADIUS).setY(-GEAR_RADIUS - raised);
    },
  };
}
