import { copy } from '@/copy/pt-BR';

import type { CartridgeDefinition } from '../types';
import { PalavrasBoard } from './Board';
import {
  applyPalavrasPower,
  createPalavras,
  isPalavrasOver,
  palavrasOutcome,
  reducePalavras,
  roundOf,
  type PalavrasAction,
  type PalavrasState,
} from './logic';

/**
 * Palavras (design section 07), the first game of the hub. Category "palavras" (cyan). HUD: the player's
 * gems, words found "x de 6" and the level. Powers in the design's order: reveal letter, hint, shuffle,
 * reveal word. Pays 25 gems per word the player finds (not the default 40 per star).
 */
export const palavras: CartridgeDefinition<PalavrasState, PalavrasAction> = {
  id: 'palavras',
  category: 'palavras',
  powers: ['revelar-letra', 'dica', 'embaralhar', 'revelar-palavra'],
  createGame: createPalavras,
  reduce: reducePalavras,
  applyPower: applyPalavrasPower,
  hudSlots: (s, ctx) => [
    { label: copy.hud.gems, val: ctx.gems, ink: 'player' },
    { label: copy.hud.words, val: copy.hud.of(s.found.length, roundOf(s).words.length), ink: 'cat' },
    { label: copy.hud.level, val: String(ctx.level), ink: 'cat' },
  ],
  isOver: isPalavrasOver,
  outcome: palavrasOutcome,
  Board: PalavrasBoard,
};
