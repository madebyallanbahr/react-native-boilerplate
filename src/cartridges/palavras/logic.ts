import { component } from '@/design-system/tokens';

import type { PowerId } from '../powers';
import { rng, type MatchOutcome, type Stars } from '../types';
import { ROUNDS, type Round } from './data/rounds';

/**
 * Palavras (design section 07): eight letters in a diamond; drag across them to spell the six words of
 * the round, from the shortest up to the eight-letter keyword. Pure rules, no React.
 *
 * Not in the design (confirm with the team): points = 100 per letter (half for a revealed word),
 * xp = points / 10, stars = 3 with no help, 2 with up to two helps, 1 otherwise; the round is picked by the
 * seed. Pending: "a rodada fechada paga o bônus de 6 de 6" (section 07) has no amount in the design yet.
 */
export const PALAVRAS = {
  payPerWord: component.wordDiamond.round.payPerWord,
  pointsPerLetter: 100,
  starHelps: 2,
} as const;

export type Verdict = 'found' | 'repeat' | 'invalid';

export type PalavrasState = {
  round: number;
  /** The eight letters, in diamond order (component.wordDiamond.slots). */
  pool: string[];
  found: string[];
  /** Words given by "Revelar palavra" (half XP, no gems). */
  revealed: string[];
  /** Letters opened by "Revelar letra", per word. */
  peek: Record<string, number>;
  /** The word whose clue "Dica" showed. */
  hintFor: string | null;
  helps: number;
  /** Increments on every shuffle (the plate spins 180°, the selection clears). */
  spins: number;
  seed: number;
};

export type PalavrasAction = { type: 'submit'; path: number[] };

export const roundOf = (s: PalavrasState): Round => ROUNDS[s.round % ROUNDS.length];

function shuffled(letters: string[], seed: number): { pool: string[]; seed: number } {
  const r = rng(seed);
  const p = letters.slice();
  for (let i = p.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [p[i], p[j]] = [p[j], p[i]];
  }
  return { pool: p, seed: Math.floor(r() * 1e9) };
}

export function createPalavras(_level: number, seed: number): PalavrasState {
  const round = seed % ROUNDS.length;
  const { pool, seed: next } = shuffled(ROUNDS[round].keyword.split(''), seed);
  return { round, pool, found: [], revealed: [], peek: {}, hintFor: null, helps: 0, spins: 0, seed: next };
}

/** The word a path spells. */
export const spell = (s: PalavrasState, path: number[]) => path.map((i) => s.pool[i]).join('');

/** What a submit would do, for the board's reaction before dispatching. */
export function judge(s: PalavrasState, path: number[]): Verdict {
  const w = spell(s, path);
  if (!roundOf(s).words.some((x) => x.w === w)) return 'invalid';
  return s.found.includes(w) ? 'repeat' : 'found';
}

/** The next word to find: the first of the round (shortest first) still missing. */
export const nextWord = (s: PalavrasState) => roundOf(s).words.find((x) => !s.found.includes(x.w)) ?? null;

export function reducePalavras(s: PalavrasState, a: PalavrasAction): PalavrasState {
  if (a.type !== 'submit' || a.path.length === 0 || isPalavrasOver(s)) return s;
  // A repeated or unknown word changes nothing (the board shows the reaction).
  if (judge(s, a.path) !== 'found') return s;
  return { ...s, found: [...s.found, spell(s, a.path)] };
}

export function applyPalavrasPower(s: PalavrasState, p: PowerId): PalavrasState {
  if (isPalavrasOver(s)) return s;
  const next = nextWord(s);
  switch (p) {
    case 'revelar-letra': {
      if (!next) return s;
      const n = s.peek[next.w] ?? 0;
      if (n >= next.w.length - 1) return s;
      return { ...s, peek: { ...s.peek, [next.w]: n + 1 }, helps: s.helps + 1 };
    }
    case 'dica':
      // Once per word.
      if (!next || s.hintFor === next.w) return s;
      return { ...s, hintFor: next.w, helps: s.helps + 1 };
    case 'embaralhar': {
      // Never counted as a help ("só gira o diamante e nunca conta como erro").
      const { pool, seed } = shuffled(s.pool, s.seed);
      return { ...s, pool, seed, spins: s.spins + 1 };
    }
    case 'revelar-palavra':
      if (!next) return s;
      return { ...s, found: [...s.found, next.w], revealed: [...s.revealed, next.w], helps: s.helps + 1 };
    default:
      return s;
  }
}

export const isPalavrasOver = (s: PalavrasState) => s.found.length >= roundOf(s).words.length;

export function palavrasOutcome(s: PalavrasState): MatchOutcome {
  const points = s.found.reduce(
    (sum, w) => sum + w.length * PALAVRAS.pointsPerLetter * (s.revealed.includes(w) ? 0.5 : 1),
    0,
  );
  const earned = s.found.filter((w) => !s.revealed.includes(w)).length;
  const done = isPalavrasOver(s);
  const stars: Stars = !done ? 0 : s.helps === 0 ? 3 : s.helps <= PALAVRAS.starHelps ? 2 : 1;
  return { points, stars, xp: Math.round(points / 10), gems: earned * PALAVRAS.payPerWord };
}
