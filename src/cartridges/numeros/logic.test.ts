import { describe, expect, it } from '@jest/globals';

import {
  applyNumerosPower,
  bestDir,
  createNumeros,
  isNumerosOver,
  isNumerosStuck,
  numerosOutcome,
  reduceNumeros,
  slide,
  type NumerosState,
} from './logic';

const board = (grid: number[], extra: Partial<NumerosState> = {}): NumerosState => ({
  grid,
  score: 0,
  moves: 0,
  prev: null,
  hint: null,
  last: null,
  seed: 1,
  ...extra,
});

// prettier-ignore
const G = (...rows: number[][]) => rows.flat();

describe('números', () => {
  it('starts with two tiles, the first always a 2 (NUM_SEED), deterministic per seed', () => {
    const s = createNumeros(1, 5);
    expect(s).toEqual(createNumeros(1, 5));
    for (let seed = 0; seed < 50; seed++) {
      const tiles = createNumeros(1, seed).grid.filter((v) => v);
      expect(tiles).toHaveLength(2);
      expect(tiles).toContain(2);
      tiles.forEach((v) => expect([2, 4]).toContain(v));
    }
  });

  it('spawns mostly 2s (90 %)', () => {
    let twos = 0;
    let all = 0;
    for (let seed = 0; seed < 400; seed++) {
      const t = reduceNumeros(board(G([2, 2, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]), { seed }), {
        type: 'move',
        dir: 'left',
      });
      const v = t.grid[t.last!.spawn!];
      all++;
      if (v === 2) twos++;
    }
    expect(twos / all).toBeGreaterThan(0.8);
    expect(twos / all).toBeLessThan(0.97);
  });

  it('slides and merges each pair once per move', () => {
    const r = slide(G([2, 2, 2, 2], [4, 0, 4, 0], [2, 2, 4, 0], [0, 0, 0, 0]), 'left');
    expect(r.grid.slice(0, 12)).toEqual([4, 4, 0, 0, 8, 0, 0, 0, 4, 4, 0, 0]);
    expect(r.gain).toBe(4 + 4 + 8 + 4);
    expect(r.moved).toBe(true);
  });

  it('merges toward the move direction (right/down reverse the line)', () => {
    expect(
      slide(G([2, 2, 4, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]), 'right').grid.slice(0, 4),
    ).toEqual([0, 0, 4, 4]);
    const down = slide(G([2, 0, 0, 0], [2, 0, 0, 0], [4, 0, 0, 0], [0, 0, 0, 0]), 'down').grid;
    expect([down[0], down[4], down[8], down[12]]).toEqual([0, 0, 4, 4]);
  });

  it('a move with no effect changes nothing and costs nothing', () => {
    const s = board(G([2, 4, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]));
    expect(reduceNumeros(s, { type: 'move', dir: 'left' })).toBe(s);
    expect(reduceNumeros(s, { type: 'move', dir: 'up' })).toBe(s);
  });

  it('a valid move scores the merges, counts the move and spawns one tile', () => {
    const s = board(G([2, 2, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]));
    const t = reduceNumeros(s, { type: 'move', dir: 'left' });
    expect(t.score).toBe(4);
    expect(t.moves).toBe(1);
    expect(t.grid.filter((v) => v)).toHaveLength(2);
    expect(t.last?.merged).toEqual([0]);
    expect(t.prev?.grid).toEqual(s.grid);
  });

  it('keeps playing after 2048; a stuck board is "Sem jogada", not the end', () => {
    const won = board(G([2048, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]));
    expect(isNumerosStuck(won)).toBe(false);
    const stuck = board(G([2, 4, 2, 4], [4, 2, 4, 2], [2, 4, 2, 4], [4, 2, 4, 2]));
    expect(isNumerosStuck(stuck)).toBe(true);
    expect(isNumerosOver(stuck)).toBe(false);
  });

  it('undo goes back one move and then has no effect', () => {
    const s = reduceNumeros(board(G([2, 2, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0])), {
      type: 'move',
      dir: 'left',
    });
    const u = applyNumerosPower(s, 'desfazer');
    expect(u.grid.slice(0, 4)).toEqual([2, 2, 0, 0]);
    expect(u.score).toBe(0);
    expect(applyNumerosPower(u, 'desfazer')).toBe(u);
  });

  it('the bomb clears the two smallest tiles and can free a stuck board', () => {
    const stuck = board(G([2, 4, 2, 4], [4, 2, 4, 2], [2, 4, 2, 4], [4, 8, 4, 16]));
    const b = applyNumerosPower(stuck, 'bomba');
    expect(b.grid.filter((v) => v === 0)).toHaveLength(2);
    expect(isNumerosStuck(b)).toBe(false);
    expect(
      applyNumerosPower(board(G([2, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0])), 'bomba').grid[0],
    ).toBe(2);
  });

  it('the hint lights the direction that scores most (ties go left first), until cleared', () => {
    const s = board(G([2, 0, 0, 0], [2, 0, 0, 0], [4, 4, 0, 0], [0, 0, 0, 0]));
    expect(bestDir(s)).toBe('left');
    const h = applyNumerosPower(s, 'dica');
    expect(h.hint).toBe('left');
    expect(applyNumerosPower(h, 'dica')).toBe(h);
    const cleared = reduceNumeros(h, { type: 'clearHint' });
    expect(cleared.hint).toBeNull();
    expect(reduceNumeros(cleared, { type: 'clearHint' })).toBe(cleared);
    // A tie between up (4) and left (4): left wins.
    expect(bestDir(board(G([2, 2, 0, 0], [2, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0])))).toBe('left');
  });

  it('the bomb clears a lit hint', () => {
    const h = applyNumerosPower(board(G([2, 2, 4, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0])), 'dica');
    expect(applyNumerosPower(h, 'bomba').hint).toBeNull();
  });

  it('stars by the biggest tile: 128, 256, 512', () => {
    expect(numerosOutcome(board(G([64, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]))).stars).toBe(0);
    expect(
      numerosOutcome(board(G([256, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]), { score: 2000 })),
    ).toEqual({
      points: 2000,
      stars: 2,
      xp: 100,
    });
  });
});
