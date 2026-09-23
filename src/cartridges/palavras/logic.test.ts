import { describe, expect, it } from '@jest/globals';

import { ROUNDS } from './data/rounds';
import {
  applyPalavrasPower,
  createPalavras,
  isPalavrasOver,
  judge,
  nextWord,
  palavrasOutcome,
  reducePalavras,
  roundOf,
  type PalavrasState,
} from './logic';

/** Diamond indexes that spell `word` with the current pool (each slot used once). */
function pathFor(s: PalavrasState, word: string): number[] {
  const used = new Set<number>();
  return word.split('').map((ch) => {
    const i = s.pool.findIndex((c, k) => c === ch && !used.has(k));
    if (i < 0) throw new Error(`cannot spell ${word}`);
    used.add(i);
    return i;
  });
}

const submit = (s: PalavrasState, word: string) =>
  reducePalavras(s, { type: 'submit', path: pathFor(s, word) });

describe('rounds', () => {
  it('spells every word with the keyword letters, shortest first, keyword last', () => {
    for (const r of ROUNDS) {
      expect(r.keyword).toHaveLength(8);
      expect(r.words).toHaveLength(6);
      expect(r.words[r.words.length - 1].w).toBe(r.keyword);
      for (const { w } of r.words) {
        const left = r.keyword.split('');
        for (const ch of w) {
          const i = left.indexOf(ch);
          expect(i).toBeGreaterThanOrEqual(0);
          left.splice(i, 1);
        }
      }
      const lengths = r.words.map((x) => x.w.length);
      expect([...lengths].sort((a, b) => a - b)).toEqual(lengths);
    }
  });
});

describe('palavras', () => {
  it('picks the round by seed, with the keyword letters shuffled deterministically', () => {
    const a = createPalavras(1, 42);
    expect(a).toEqual(createPalavras(1, 42));
    expect([...a.pool].sort()).toEqual(roundOf(a).keyword.split('').sort());
    expect(new Set([0, 1, 2].map((seed) => roundOf(createPalavras(1, seed)).keyword)).size).toBe(
      ROUNDS.length,
    );
  });

  it('finds a word once; repeated and unknown words cost nothing', () => {
    let s = createPalavras(1, 0);
    expect(judge(s, pathFor(s, 'MOSCA'))).toBe('found');
    s = submit(s, 'MOSCA');
    expect(s.found).toEqual(['MOSCA']);
    expect(judge(s, pathFor(s, 'MOSCA'))).toBe('repeat');
    expect(submit(s, 'MOSCA')).toBe(s);
    const bogus = [0, 1, 2];
    expect(judge(s, bogus)).toBe('invalid');
    expect(reducePalavras(s, { type: 'submit', path: bogus })).toBe(s);
  });

  it('asks for the shortest missing word next', () => {
    let s = createPalavras(1, 0);
    expect(nextWord(s)?.w).toBe('MINHA');
    s = submit(s, 'MINHA');
    expect(nextWord(s)?.w).toBe('MOSCA');
  });

  it('reveals letters of the next word up to the last one, then has no effect', () => {
    let s = createPalavras(1, 2); // PALMEIRA: LIMA first
    for (let i = 0; i < 3; i++) s = applyPalavrasPower(s, 'revelar-letra');
    expect(s.peek.LIMA).toBe(3);
    expect(applyPalavrasPower(s, 'revelar-letra')).toBe(s);
  });

  it('gives the clue once per word', () => {
    const s = applyPalavrasPower(createPalavras(1, 0), 'dica');
    expect(s.hintFor).toBe('MINHA');
    expect(applyPalavrasPower(s, 'dica')).toBe(s);
  });

  it('shuffles the same letters into a new order', () => {
    const s = createPalavras(1, 11);
    const t = applyPalavrasPower(s, 'embaralhar');
    expect([...t.pool].sort()).toEqual([...s.pool].sort());
    expect(t.spins).toBe(1);
  });

  it('ends when the six words are found; pays 25 per word found by the player', () => {
    let s = createPalavras(1, 0);
    for (const { w } of ROUNDS[0].words.slice(0, 5)) s = submit(s, w);
    s = applyPalavrasPower(s, 'revelar-palavra');
    expect(isPalavrasOver(s)).toBe(true);
    const o = palavrasOutcome(s);
    expect(o.gems).toBe(5 * 25);
    expect(o.stars).toBe(2);
    // CAMINHOS (8 letters) was revealed: half points.
    expect(o.points).toBe((5 + 5 + 5 + 5 + 7) * 100 + 8 * 50);
    expect(applyPalavrasPower(s, 'dica')).toBe(s);
  });

  it('gives three stars without help', () => {
    let s = createPalavras(1, 3);
    for (const { w } of ROUNDS[0].words) s = submit(s, w);
    expect(palavrasOutcome(s)).toMatchObject({ stars: 3, gems: 150 });
  });
});
