import {
  BUFFER_TICKS,
  COYOTE_TICKS,
  DECOY_HALF,
  FOOT_HALF_WIDTH,
  GRAVITY,
  HERO_HALF_WIDTH,
  HERO_HEIGHT,
  JUMP_VELOCITY,
  LETTER_HALF,
  RUN_SPEED,
  STONE_HALF_WIDTH,
  STONE_HEIGHT,
  SUB,
} from './constants';
import type { Decoy, Spot, Variant } from './level';

/** Zustand der Figur innerhalb eines Segments. Alle Zahlen sind ganz. */
export interface Body {
  /** Weltpunkte ab Segmentanfang. */
  x: number;
  /** Höhe der Füße in 1/256 Weltpunkten. */
  y: number;
  /** Geschwindigkeit nach oben in 1/256 Weltpunkten pro Tick. */
  vy: number;
  grounded: boolean;
  /** Verbleibende Ticks, in denen die Luft hinter einer Kante noch trägt. */
  coyote: number;
  /** Verbleibende Ticks, in denen ein früher Tipp noch gilt. */
  buffer: number;
  /** Hat die Figur den richtigen Buchstaben schon? */
  collected: boolean;
}

export type Outcome = 'run' | 'fall' | 'stumble' | 'end';

export function startBody(): Body {
  return { x: 0, y: 0, vy: 0, grounded: true, coyote: 0, buffer: 0, collected: false };
}

/** Würde ein Tipp in diesem Augenblick sofort einen Sprung auslösen? */
export function canJump(body: Body): boolean {
  return body.grounded || body.coyote > 0;
}

function groundBelow(variant: Variant, x: number): boolean {
  for (const gap of variant.gaps) {
    if (x - FOOT_HALF_WIDTH >= gap.x && x + FOOT_HALF_WIDTH <= gap.x + gap.w) return false;
  }
  return true;
}

/** Trägt in Höhe `y` (1/256 Punkte) genau hier etwas? */
function supportedAt(variant: Variant, x: number, y: number): boolean {
  if (y === 0) return groundBelow(variant, x);
  for (const p of variant.platforms) {
    if (p.y * SUB === y && x + FOOT_HALF_WIDTH > p.x && x - FOOT_HALF_WIDTH < p.x + p.w) return true;
  }
  return false;
}

/** Höchste Fläche, die beim Fallen von `from` nach `to` berührt wird, sonst -1. */
function landingHeight(variant: Variant, x: number, from: number, to: number): number {
  let best = from >= 0 && to <= 0 && groundBelow(variant, x) ? 0 : -1;
  for (const p of variant.platforms) {
    const top = p.y * SUB;
    if (top > best && from >= top && to <= top && x + FOOT_HALF_WIDTH > p.x && x - FOOT_HALF_WIDTH < p.x + p.w) {
      best = top;
    }
  }
  return best;
}

/** Berührt die Figur den Buchstaben an dieser Stelle? */
function touches(body: Body, spot: Spot, half: number): boolean {
  return (
    Math.abs(body.x - spot.x) < HERO_HALF_WIDTH + half &&
    body.y < (spot.y + half) * SUB &&
    body.y + HERO_HEIGHT * SUB > (spot.y - half) * SUB
  );
}

/** Nimmt die Figur gerade diesen falschen Buchstaben? Ist der richtige schon da, zählt keiner mehr. */
export function takesDecoy(body: Body, decoy: Decoy): boolean {
  return !body.collected && touches(body, decoy, DECOY_HALF);
}

function hitsStone(variant: Variant, body: Body): boolean {
  if (body.y >= STONE_HEIGHT * SUB) return false;
  return variant.stones.some((stone) => Math.abs(body.x - stone.x) < HERO_HALF_WIDTH + STONE_HALF_WIDTH);
}

/** Rechnet genau einen Tick weiter und verändert `body`. */
export function stepBody(variant: Variant, body: Body, tap: boolean): Outcome {
  if (tap) body.buffer = BUFFER_TICKS;
  else if (body.buffer > 0) body.buffer -= 1;

  if (body.buffer > 0 && canJump(body)) {
    body.vy = JUMP_VELOCITY;
    body.grounded = false;
    body.coyote = 0;
    body.buffer = 0;
  }

  body.x += RUN_SPEED;

  if (body.grounded) {
    if (!supportedAt(variant, body.x, body.y)) {
      body.grounded = false;
      body.coyote = COYOTE_TICKS;
    }
  } else if (body.coyote > 0) {
    // Kurz hinter der Kante läuft die Figur noch auf der Luft weiter.
    body.coyote -= 1;
    if (supportedAt(variant, body.x, body.y)) {
      body.grounded = true;
      body.coyote = 0;
    }
  } else {
    const from = body.y;
    body.y += body.vy;
    body.vy -= GRAVITY;
    if (body.y <= from) {
      const height = landingHeight(variant, body.x, from, body.y);
      if (height >= 0) {
        body.y = height;
        body.vy = 0;
        body.grounded = true;
      }
    }
    if (body.y < 0) return 'fall';
  }

  if (hitsStone(variant, body)) return 'stumble';
  if (!body.collected && touches(body, variant.target, LETTER_HALF)) body.collected = true;
  return body.x >= variant.length ? 'end' : 'run';
}
