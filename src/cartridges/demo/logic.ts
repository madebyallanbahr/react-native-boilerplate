import type { PowerId } from '../powers';
import { rng, type MatchOutcome, type Stars } from '../types';

/**
 * Dev-only demo cartridge ("Partida genérica", design section 06): a 5×5 board of four kinds; tap the goal
 * kind to collect it. Exists to exercise the match shell before the real games.
 */
export const KINDS = ['leaf', 'heart', 'droplet', 'flame'] as const;
export type Kind = (typeof KINDS)[number];

export const DEMO = { size: 5, moves: 20, pointsPerTile: 120, target: 2400, extraMoves: 3 } as const;

export type DemoState = {
  cells: Kind[];
  goal: Kind;
  points: number;
  moves: number;
  hint: number | null;
  seed: number;
};

export type DemoAction = { type: 'tap'; index: number };

const pick = (r: () => number): Kind => KINDS[Math.floor(r() * KINDS.length)];

export function createDemo(_level: number, seed: number): DemoState {
  const r = rng(seed);
  const cells = Array.from({ length: DEMO.size * DEMO.size }, () => pick(r));
  return { cells, goal: cells[0], points: 0, moves: DEMO.moves, hint: null, seed: Math.floor(r() * 1e9) };
}

/** The goal kind must always be on the board, or the match could not score at all. */
function keepGoal(cells: Kind[], goal: Kind, r: () => number): Kind[] {
  if (cells.includes(goal)) return cells;
  const next = cells.slice();
  next[Math.floor(r() * next.length)] = goal;
  return next;
}

function refill(s: DemoState, indexes: number[]): DemoState {
  const r = rng(s.seed);
  const cells = s.cells.slice();
  for (const i of indexes) cells[i] = pick(r);
  return { ...s, cells: keepGoal(cells, s.goal, r), seed: Math.floor(r() * 1e9) };
}

export function reduceDemo(s: DemoState, a: DemoAction): DemoState {
  if (a.type !== 'tap' || s.moves <= 0) return s;
  const hit = s.cells[a.index] === s.goal;
  const next = { ...s, moves: s.moves - 1, hint: null, points: s.points + (hit ? DEMO.pointsPerTile : 0) };
  return hit ? refill(next, [a.index]) : next;
}

/** True when the tap at `index` collects a tile (the board uses it to pick correct/wrong feedback). */
export const isHit = (s: DemoState, index: number) => s.moves > 0 && s.cells[index] === s.goal;

export function applyDemoPower(s: DemoState, p: PowerId): DemoState {
  const goals = s.cells.flatMap((c, i) => (c === s.goal ? [i] : []));
  switch (p) {
    case 'dica':
      return goals.length ? { ...s, hint: goals[0] } : s;
    case 'bomba':
      return goals.length ? refill({ ...s, points: s.points + goals.length * DEMO.pointsPerTile }, goals) : s;
    case 'jogada-extra':
      return { ...s, moves: s.moves + DEMO.extraMoves };
    default:
      return s;
  }
}

export const demoOver = (s: DemoState) => s.moves <= 0;

export function demoStars(points: number): Stars {
  const f = points / DEMO.target;
  return f >= 1 ? 3 : f >= 2 / 3 ? 2 : f >= 1 / 3 ? 1 : 0;
}

export const demoOutcome = (s: DemoState): MatchOutcome => ({
  points: s.points,
  stars: demoStars(s.points),
  xp: Math.round(s.points / 20),
});

export const continueDemo = (s: DemoState, moves: number): DemoState | null =>
  demoOver(s) ? { ...s, moves: s.moves + moves } : null;
