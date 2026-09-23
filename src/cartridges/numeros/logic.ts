import { component, numerosArt } from '@/design-system/tokens';

import type { PowerId } from '../powers';
import { rng, type MatchOutcome, type Stars } from '../types';

/**
 * Números (design section 08): 4×4; swipe in any direction and equal tiles add up. Pure rules, no React.
 * Reaching 2048 does not end the match. A stuck board shows "Sem jogada" with the powers still usable
 * (undo, bomb can save it); the player ends it with Encerrar.
 *
 * Not in the design (confirm with the team): stars by the biggest tile — 1 at 128, 2 at 256, 3 at 512
 * (a match is up to three minutes) — and xp = score / 20. Gems use the economy default (40 per star).
 */
const N = component.numTile.grid.columns;
export const NUMEROS = { stars: [128, 256, 512] as const, xpDivisor: 20 };

export type Dir = 'up' | 'down' | 'left' | 'right';
/** Arrow buttons order (NUM_ARROWS). */
export const DIRS: Dir[] = ['up', 'left', 'down', 'right'];
/** The hint scores in this order and keeps the first on a tie (numHint). */
const HINT_ORDER: Dir[] = ['left', 'up', 'right', 'down'];

export type NumerosState = {
  grid: number[];
  score: number;
  moves: number;
  /** One step of history for "Desfazer". */
  prev: { grid: number[]; score: number } | null;
  /** Direction lit by "Dica" (the board clears it after 2.2 s, a move or a bomb clears it too). */
  hint: Dir | null;
  /** Last move, for the board reaction (`n` changes on every move). */
  last: { merged: number[]; spawn: number | null; gain: number; n: number } | null;
  seed: number;
};

export type NumerosAction = { type: 'move'; dir: Dir } | { type: 'clearHint' };

function spawnTile(
  grid: number[],
  seed: number,
  twoChance: number = component.numTile.spawn.two,
): { grid: number[]; spawn: number | null; seed: number } {
  const r = rng(seed);
  const free = grid.flatMap((v, i) => (v ? [] : [i]));
  if (free.length === 0) return { grid, spawn: null, seed: Math.floor(r() * 1e9) };
  const spawn = free[Math.floor(r() * free.length)];
  const next = grid.slice();
  next[spawn] = r() < twoChance ? 2 : 4;
  return { grid: next, spawn, seed: Math.floor(r() * 1e9) };
}

export function createNumeros(_level: number, seed: number): NumerosState {
  // NUM_SEED: the first tile is always a 2, the second is a 2 with 80 %.
  const a = spawnTile(Array(N * N).fill(0), seed, 1);
  const b = spawnTile(a.grid, a.seed, numerosArt.seedSecondTwo);
  return { grid: b.grid, score: 0, moves: 0, prev: null, hint: null, last: null, seed: b.seed };
}

/** Slides and merges every line toward `dir`. A tile merges at most once per move. */
export function slide(
  grid: number[],
  dir: Dir,
): { grid: number[]; moved: boolean; gain: number; merged: number[] } {
  const g = grid.slice();
  const vert = dir === 'up' || dir === 'down';
  const back = dir === 'right' || dir === 'down';
  let moved = false;
  let gain = 0;
  const merged: number[] = [];
  for (let i = 0; i < N; i++) {
    const line: number[] = [];
    for (let j = 0; j < N; j++) line.push(vert ? j * N + i : i * N + j);
    if (back) line.reverse();
    const vals = line.map((k) => g[k]).filter((v) => v);
    const out: number[] = [];
    const mrg: number[] = [];
    for (let k = 0; k < vals.length; k++) {
      if (vals[k] === vals[k + 1]) {
        out.push(vals[k] * 2);
        mrg.push(out.length - 1);
        gain += vals[k] * 2;
        k++;
      } else out.push(vals[k]);
    }
    line.forEach((idx, pos) => {
      const nv = out[pos] ?? 0;
      if (g[idx] !== nv) moved = true;
      g[idx] = nv;
    });
    mrg.forEach((pos) => merged.push(line[pos]));
  }
  return { grid: g, moved, gain, merged };
}

/** True when a move in `dir` would change the board (the board shakes otherwise and nothing is spent). */
export const canMove = (s: NumerosState, dir: Dir) => slide(s.grid, dir).moved;

export function reduceNumeros(s: NumerosState, a: NumerosAction): NumerosState {
  if (a.type === 'clearHint') return s.hint ? { ...s, hint: null } : s;
  const r = slide(s.grid, a.dir);
  // "Jogada sem efeito nunca consome jogada nem cobra ajuda".
  if (!r.moved) return s;
  const sp = spawnTile(r.grid, s.seed);
  return {
    grid: sp.grid,
    score: s.score + r.gain,
    moves: s.moves + 1,
    prev: { grid: s.grid, score: s.score },
    hint: null,
    last: { merged: r.merged, spawn: sp.spawn, gain: r.gain, n: (s.last?.n ?? 0) + 1 },
    seed: sp.seed,
  };
}

/** The direction that scores the most right now (ties: left, up, right, down, as numHint). */
export function bestDir(s: NumerosState): Dir | null {
  let best: { dir: Dir; gain: number } | null = null;
  for (const dir of HINT_ORDER) {
    const r = slide(s.grid, dir);
    if (r.moved && (!best || r.gain > best.gain)) best = { dir, gain: r.gain };
  }
  return best?.dir ?? null;
}

export function applyNumerosPower(s: NumerosState, p: PowerId): NumerosState {
  switch (p) {
    case 'desfazer':
      if (!s.prev) return s;
      return { ...s, grid: s.prev.grid, score: s.prev.score, prev: null, hint: null, last: null };
    case 'bomba': {
      // Clears the two smallest tiles.
      const live = s.grid.flatMap((v, i) => (v ? [i] : [])).sort((a, b) => s.grid[a] - s.grid[b]);
      if (live.length < 2) return s;
      const grid = s.grid.slice();
      live.slice(0, 2).forEach((i) => (grid[i] = 0));
      return { ...s, grid, prev: { grid: s.grid, score: s.score }, hint: null, last: null };
    }
    case 'dica': {
      const dir = bestDir(s);
      if (!dir || s.hint === dir) return s;
      return { ...s, hint: dir };
    }
    default:
      return s;
  }
}

/** No move changes the board ("Sem jogada"): undo or bomb can still save it. */
export const isNumerosStuck = (s: NumerosState) => DIRS.every((d) => !canMove(s, d));

/** The match never ends by itself: the player ends a stuck board with Encerrar. */
export const isNumerosOver = (_s: NumerosState) => false;

export const maxTile = (s: NumerosState) => Math.max(0, ...s.grid);

export function numerosOutcome(s: NumerosState): MatchOutcome {
  const top = maxTile(s);
  const stars = NUMEROS.stars.filter((t) => top >= t).length as Stars;
  return { points: s.score, stars, xp: Math.round(s.score / NUMEROS.xpDivisor) };
}
