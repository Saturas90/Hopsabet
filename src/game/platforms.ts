import type Phaser from 'phaser';
import type { Platform } from '../core/level';
import type { PlatformStyle } from '../theme/types';

type Graphics = Phaser.GameObjects.Graphics;
type Hover = Extract<PlatformStyle, { kind: 'hover' }>;
type Wagon = Extract<PlatformStyle, { kind: 'wagon' }>;

/** Zeichnet, worauf man springen kann. `variety` wählt unter mehreren Farben. */
export function drawPlatform(g: Graphics, style: PlatformStyle, platform: Platform, variety: number): void {
  if (style.kind === 'hover') drawHover(g, style, platform);
  else drawWagon(g, style, platform, variety);
}

function drawHover(g: Graphics, style: Hover, { x, y, w }: Platform): void {
  g.fillStyle(style.glow, 0.35).fillEllipse(x + w / 2, -y + 30, w * 0.7, 16);
  g.fillStyle(style.side).fillRoundedRect(x - 6, -y, w + 12, 24, 12);
  g.fillStyle(style.top).fillRoundedRect(x - 6, -y, w + 12, 11, 5.5);
}

const WHEEL = 13;

function drawWagon(g: Graphics, style: Wagon, { x, y, w }: Platform, variety: number): void {
  const left = x - 6;
  const width = w + 12;
  const [body, shade] = style.bodies[variety % style.bodies.length] ?? [style.frame, style.frame];
  const floor = 22;

  // Puffer und Kupplung an beiden Enden.
  g.fillStyle(style.hub).fillRect(left - 9, -floor - 9, width + 18, 6);
  g.fillStyle(style.frame).fillRoundedRect(left, -floor - 10, width, 14, 4);
  for (const wheelX of [left + 30, left + 62, left + width - 62, left + width - 30]) {
    g.fillStyle(style.wheel).fillCircle(wheelX, -WHEEL, WHEEL);
    g.fillStyle(style.hub).fillCircle(wheelX, -WHEEL, WHEEL * 0.42);
  }

  // Der Kasten: ruhige Fläche, damit Buchstaben davor gut zu lesen sind.
  const top = -y + 6;
  const bottom = -floor - 8;
  if (bottom - top > 12) {
    g.fillStyle(body).fillRect(left + 3, top, width - 6, bottom - top);
    g.fillStyle(shade).fillRect(left + 3, bottom - 9, width - 6, 9);
    for (let i = left + 26; i < left + width - 10; i += 24) g.fillRect(i, top, 2, bottom - top);
  }
  // Das helle Dach sagt: Hier kann man drauf.
  g.fillStyle(shade).fillRoundedRect(left - 3, -y, width + 6, 13, 6);
  g.fillStyle(style.roof).fillRoundedRect(left - 3, -y, width + 6, 9, 4.5);
}
