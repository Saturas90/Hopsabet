import { describe, expect, test } from 'vitest';
import { AIR_TICKS, COYOTE_TICKS, FLAT_START, RUN_SPEED, SUB, TICKS_PER_SECOND } from '../../src/core/constants';
import { startBody, stepBody } from '../../src/core/physics';
import { variant } from './helpers';

const farAway = { x: 5000, y: 300 };

describe('Physik', () => {
  test('rechnet mit 60 Ticks pro Sekunde', () => {
    expect(TICKS_PER_SECOND).toBe(60);
  });

  test('ein Sprung dauert AIR_TICKS, ist rund 128 Punkte hoch und passt in den flachen Anfang', () => {
    const flat = variant({ length: 6000, target: farAway });
    const body = startBody();
    let top = 0;
    let ticks = 0;
    do {
      stepBody(flat, body, ticks === 0);
      ticks += 1;
      top = Math.max(top, body.y);
      expect(Number.isInteger(body.y)).toBe(true);
    } while (!body.grounded);
    expect(ticks).toBe(AIR_TICKS);
    expect(top / SUB).toBeGreaterThan(120);
    expect(top / SUB).toBeLessThan(136);
    expect(ticks * RUN_SPEED).toBeLessThanOrEqual(FLAT_START);
  });

  test('ohne Tipp fällt die Figur ins Loch, aber erst nach der Gnadenfrist', () => {
    const v = variant({ gaps: [{ x: 400, w: 100 }], target: farAway });
    const body = startBody();
    let outcome = 'run';
    let graceTicks = 0;
    while (outcome === 'run') {
      outcome = stepBody(v, body, false);
      if (!body.grounded && body.y === 0) graceTicks += 1;
    }
    expect(outcome).toBe('fall');
    // COYOTE_TICKS in der Luft plus der eine Tick, in dem das Fallen erst beginnt.
    expect(graceTicks).toBeGreaterThanOrEqual(COYOTE_TICKS);
  });

  test('ein zu früher Tipp kurz vor der Landung wird gemerkt', () => {
    const flat = variant({ length: 6000, target: farAway });
    const body = startBody();
    let jumps = 0;
    for (let i = 0; i < AIR_TICKS + 20; i++) {
      const wasFalling = body.vy <= 0;
      stepBody(flat, body, i === 0 || i === AIR_TICKS - 4);
      if (wasFalling && body.vy > 0) jumps += 1;
    }
    expect(jumps).toBe(2);
  });

  test('ein Stein bringt zum Stolpern, eine Plattform trägt', () => {
    const stone = variant({ stones: [{ x: 400 }], target: farAway });
    const body = startBody();
    let outcome = 'run';
    while (outcome === 'run') outcome = stepBody(stone, body, false);
    expect(outcome).toBe('stumble');

    const platform = variant({ platforms: [{ x: 400, w: 300, y: 90 }], target: farAway });
    const b = startBody();
    let onTop = false;
    while (b.x < 700) {
      stepBody(platform, b, b.x === 300);
      if (b.grounded && b.y === 90 * SUB) onTop = true;
    }
    expect(onTop).toBe(true);
  });
});
