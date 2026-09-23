import { describe, expect, it } from '@jest/globals';

import { ROUNDS } from './data/rounds';
import { MIN_SIDE, solvePalavras } from './layout';

const words = ROUNDS[0].words.map((w) => w.w);
const EDGE = 14;
/** Area left by the HUD (with pause and level bar) and the booster bar, measured on each phone. */
const phone = (w: number, h: number, area: number, clue = false) =>
  solvePalavras({
    width: Math.min(360, w - EDGE * 2),
    height: area,
    screen: { width: w, height: h },
    words,
    clue,
    clueHeight: 44,
  });

describe('palavras layout', () => {
  it('uses the design sizes on a tall phone (390×844)', () => {
    const l = phone(390, 844, 560);
    expect(l.columns).toBe(1);
    expect(l.cell).toBe(26);
    expect(l.side).toBeGreaterThanOrEqual(MIN_SIDE);
    expect(l.letter).toBeGreaterThanOrEqual(44);
  });

  it('fits the iPhone SE (320×568) with 44px letters by putting the rows in two columns', () => {
    const l = phone(320, 568, 347);
    expect(l.columns).toBe(2);
    expect(l.side).toBeGreaterThanOrEqual(MIN_SIDE);
    expect(l.letter).toBeGreaterThanOrEqual(44);
  });

  it('fits 360×640 and 375×667 with the clue open', () => {
    for (const [w, h, area] of [
      [360, 640, 420],
      [375, 667, 446],
    ]) {
      const l = phone(w, h, area, true);
      expect(l.side).toBeGreaterThanOrEqual(MIN_SIDE);
      expect(l.letter).toBeGreaterThanOrEqual(44);
    }
  });

  it('never makes the diamond wider than the board', () => {
    const l = phone(320, 900, 700);
    expect(l.side).toBeLessThanOrEqual(320 - EDGE * 2);
  });
});
