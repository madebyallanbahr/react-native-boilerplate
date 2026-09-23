import { describe, expect, it } from '@jest/globals';

import {
  applyDemoPower,
  continueDemo,
  createDemo,
  DEMO,
  demoOver,
  demoStars,
  isHit,
  reduceDemo,
} from './logic';

describe('demo cartridge', () => {
  it('is deterministic for a seed', () => {
    expect(createDemo(1, 42)).toEqual(createDemo(1, 42));
  });

  it('collects goal tiles for points and spends a move on every tap', () => {
    const s = createDemo(1, 7);
    const hitAt = s.cells.findIndex((c) => c === s.goal);
    const missAt = s.cells.findIndex((c) => c !== s.goal);
    expect(isHit(s, hitAt)).toBe(true);
    const a = reduceDemo(s, { type: 'tap', index: hitAt });
    expect(a.points).toBe(DEMO.pointsPerTile);
    expect(a.moves).toBe(DEMO.moves - 1);
    const b = reduceDemo(s, { type: 'tap', index: missAt });
    expect(b.points).toBe(0);
    expect(b.moves).toBe(DEMO.moves - 1);
  });

  it('ends at zero moves and can continue with more', () => {
    let s = createDemo(1, 3);
    for (let i = 0; i < DEMO.moves; i++) s = reduceDemo(s, { type: 'tap', index: 0 });
    expect(demoOver(s)).toBe(true);
    expect(reduceDemo(s, { type: 'tap', index: 0 })).toBe(s);
    expect(continueDemo(s, 5)?.moves).toBe(5);
  });

  it('returns the same state when a power has no effect (the shell refunds it)', () => {
    const s = createDemo(1, 9);
    expect(applyDemoPower(s, 'embaralhar')).toBe(s);
    expect(applyDemoPower(s, 'jogada-extra').moves).toBe(DEMO.moves + DEMO.extraMoves);
    expect(applyDemoPower(s, 'dica').hint).not.toBeNull();
  });

  it('always keeps at least one goal piece on the board', () => {
    for (let seed = 0; seed < 200; seed++) {
      let s = createDemo(1, seed);
      for (let i = 0; i < DEMO.moves; i++) {
        const hit = s.cells.findIndex((c) => c === s.goal);
        expect(hit).toBeGreaterThanOrEqual(0);
        s = reduceDemo(s, { type: 'tap', index: hit });
      }
      expect(s.points).toBe(DEMO.moves * DEMO.pointsPerTile);
    }
  });

  it('gives stars at a third, two thirds and the full target', () => {
    expect([0, 800, 1600, 2400].map(demoStars)).toEqual([0, 1, 2, 3]);
  });
});
