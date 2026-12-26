import type Phaser from 'phaser';
import type { GroundStyle } from '../theme/types';

export const GROUND_DEPTH = 1400;
/** Abstand der Schwellen. */
const SLEEPER_STEP = 56;
/** Abstand der Striche auf der Startbahn. */
const MARK_STEP = 140;

type Graphics = Phaser.GameObjects.Graphics;
type Moon = Extract<GroundStyle, { kind: 'moon' }>;
type Track = Extract<GroundStyle, { kind: 'track' }>;
type Runway = Extract<GroundStyle, { kind: 'runway' }>;

/** Ein Stück Boden von x0 bis x1. An Lochkanten ist er abgerundet. */
interface Stretch {
  readonly x0: number;
  readonly x1: number;
  readonly roundLeft: boolean;
  readonly roundRight: boolean;
}

/** Zeichnet festen Boden. Muster liegen immer am selben Weltort, damit an den Nähten nichts springt. */
export function drawGround(g: Graphics, style: GroundStyle, stretch: Stretch): void {
  if (style.kind === 'moon') drawMoon(g, style, stretch);
  else if (style.kind === 'track') drawTrack(g, style, stretch);
  else drawRunway(g, style, stretch);
}

/** Um so viele Weltpunkte lässt sich ein Stück Boden verschieben, ohne dass sein Muster verrutscht. */
export function groundPeriod(style: GroundStyle): number {
  if (style.kind === 'track') return SLEEPER_STEP;
  return style.kind === 'runway' ? MARK_STEP : 1;
}

/** Fester Zufall von 0 bis 1 für die Stelle i. */
function jitterAt(i: number): number {
  return Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
}

function layer(g: Graphics, { x0, x1, roundLeft, roundRight }: Stretch, color: number, y: number, height: number, overlap: number, radius: number): void {
  // Gerade Kanten überlappen das Nachbarstück. Die inneren Flächen reichen dabei
  // weiter als der helle Rand, sonst schimmert er an der Naht als Strich durch.
  const left = roundLeft ? x0 : x0 - overlap;
  const right = roundRight ? x1 : x1 + overlap;
  g.fillStyle(color).fillRoundedRect(left, y, right - left, height, { tl: roundLeft ? radius : 0, tr: roundRight ? radius : 0, bl: 0, br: 0 });
}

function drawMoon(g: Graphics, style: Moon, stretch: Stretch): void {
  const { x0, x1 } = stretch;
  layer(g, stretch, style.rim, 0, 60, 2, 16);
  layer(g, stretch, style.body, 13, 97, 5, 14);
  layer(g, stretch, style.deep, 108, GROUND_DEPTH, 8, 0);
  const step = 170;
  for (let i = Math.ceil(x0 / step); i * step < x1; i++) {
    const jitter = jitterAt(i);
    const x = i * step + jitter * 60;
    const rx = 16 + jitter * 18;
    // Kein Krater ragt über eine Lochkante.
    if (x - rx < x0 + 20 || x + 70 > x1 - 20) continue;
    g.fillStyle(style.crater).fillEllipse(x, 44 + jitter * 26, rx * 2, 14 + jitter * 6);
    g.fillStyle(style.body).fillEllipse(x + 40, 150 + jitter * 60, 60, 18);
  }
}

function drawTrack(g: Graphics, style: Track, stretch: Stretch): void {
  const { x0, x1, roundLeft, roundRight } = stretch;
  layer(g, stretch, style.earth, 71, GROUND_DEPTH, 8, 0);
  layer(g, stretch, style.ballast, 9, 63, 5, 12);

  for (let i = Math.floor(x0 / SLEEPER_STEP); i * SLEEPER_STEP < x1; i++) {
    const x = i * SLEEPER_STEP;
    // Nur ganze Schwellen, außer an einer Naht: Dort zeichnet das Nachbarstück den Rest.
    if (!(roundLeft && x + 12 < x0 + 6) && !(roundRight && x + 44 > x1 - 6)) {
      const from = roundLeft ? x + 12 : Math.max(x + 12, x0 - 5);
      const to = roundRight ? x + 44 : Math.min(x + 44, x1 + 5);
      if (to > from) g.fillStyle(style.sleeper).fillRect(from, 12, to - from, 13);
    }
    // Schottersteine und Erdklumpen, bei jeder Schwelle gleich.
    for (const [dx, y, size, color] of [
      [4, 33, 8, style.pebbles[0]],
      [24, 40, 9, style.pebbles[1]],
      [41, 34, 7, style.pebbles[0]],
      [50, 52, 9, style.pebbles[1]],
      [13, 55, 9, style.pebbles[0]],
      [32, 58, 7, style.pebbles[1]],
      [8, 104, 13, style.earthSpot],
      [38, 142, 10, style.earthSpot],
    ] as const) {
      if (x + dx > x0 + 8 && x + dx + size < x1 - 8) pebble(g, color, x + dx, y, size);
    }
  }

  // Die Schiene liegt zuoberst, ihre Oberkante ist die Lauffläche.
  layer(g, stretch, style.railShade, 0, 12, 5, 4);
  layer(g, stretch, style.rail, 0, 7, 5, 4);
}

function drawRunway(g: Graphics, style: Runway, stretch: Stretch): void {
  const { x0, x1, roundLeft, roundRight } = stretch;
  layer(g, stretch, style.earth, 74, GROUND_DEPTH, 8, 0);
  layer(g, stretch, style.gravel, 50, 26, 8, 0);
  layer(g, stretch, style.edge, 0, 40, 2, 10);
  layer(g, stretch, style.asphalt, 6, 44, 5, 8);

  for (let i = Math.floor(x0 / MARK_STEP); i * MARK_STEP < x1; i++) {
    const x = i * MARK_STEP;
    // Vor einer Lochkante endet der Strich, an einer Naht zeichnet das Nachbarstück den Rest.
    const from = Math.max(x + 30, roundLeft ? x0 + 12 : x0 - 2);
    const to = Math.min(x + 110, roundRight ? x1 - 12 : x1 + 2);
    if (to - from > 10 || (to > from && !roundLeft && !roundRight)) g.fillStyle(style.mark).fillRect(from, 24, to - from, 8);
    for (const [dx, y, size] of [
      [18, 98, 15],
      [84, 128, 12],
      [118, 92, 10],
      [52, 170, 14],
    ] as const) {
      if (x + dx > x0 + 8 && x + dx + size < x1 - 8) pebble(g, style.earthSpot, x + dx, y, size);
    }
  }
}

/** Kantiger Kiesel aus zwei Dreiecken: billiger als eine Ellipse, denn davon gibt es viele. */
function pebble(g: Graphics, color: number, x: number, y: number, size: number): void {
  g.fillStyle(color);
  g.fillTriangle(x, y + size * 0.6, x + size * 0.45, y, x + size, y + size * 0.55);
  g.fillTriangle(x, y + size * 0.6, x + size, y + size * 0.55, x + size * 0.55, y + size * 0.9);
}
