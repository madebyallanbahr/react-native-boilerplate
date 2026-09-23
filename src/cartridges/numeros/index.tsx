import { copy } from '@/copy/pt-BR';
import { formatCompact, formatFull } from '@/design-system';

import type { CartridgeDefinition } from '../types';
import { NumerosBoard } from './Board';
import {
  applyNumerosPower,
  createNumeros,
  isNumerosOver,
  isNumerosStuck,
  numerosOutcome,
  reduceNumeros,
  type NumerosAction,
  type NumerosState,
} from './logic';

/**
 * Números — "2048" in the hub (design section 08). Category "numeros" (gold). HUD: points (player),
 * record (soft) and the wallet (category ink). Powers in the design's order: undo, bomb, hint. Pays the
 * economy default (40 gems per star) at the end: merges pay points, not gems.
 */
export const numeros: CartridgeDefinition<NumerosState, NumerosAction> = {
  id: 'numeros',
  category: 'numeros',
  powers: ['desfazer', 'bomba', 'dica'],
  createGame: createNumeros,
  reduce: reduceNumeros,
  applyPower: applyNumerosPower,
  hudSlots: (s, ctx) => [
    { label: copy.hud.points, val: formatFull(s.score), ink: 'player' },
    { label: copy.hud.best, val: formatCompact(Math.max(ctx.best, s.score)), ink: 'soft' },
    { label: copy.hud.gems, val: ctx.gems, ink: 'cat' },
  ],
  isOver: isNumerosOver,
  isStuck: isNumerosStuck,
  outcome: numerosOutcome,
  Board: NumerosBoard,
};
