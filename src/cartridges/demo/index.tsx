import { copy } from '@/copy/pt-BR';
import { formatFull } from '@/design-system';

import type { CartridgeDefinition } from '../types';
import { DemoBoard } from './Board';
import {
  applyDemoPower,
  continueDemo,
  createDemo,
  DEMO,
  demoOutcome,
  demoOver,
  reduceDemo,
  type DemoAction,
  type DemoState,
} from './logic';

/** Dev-only generic match (section 06 "Partida genérica": PONTOS · META · JOGADAS). */
export const demo: CartridgeDefinition<DemoState, DemoAction> = {
  id: 'demo',
  category: 'logica',
  powers: ['dica', 'bomba', 'jogada-extra', 'embaralhar'],
  powerLevels: { embaralhar: 50 },
  createGame: createDemo,
  reduce: reduceDemo,
  applyPower: applyDemoPower,
  hudSlots: (s) => [
    { label: copy.hud.points, val: formatFull(s.points), ink: 'player' },
    { label: copy.hud.goal, val: copy.demo.goals[s.goal], ink: 'cat' },
    { label: copy.hud.moves, val: String(s.moves), ink: 'cat' },
  ],
  isOver: demoOver,
  outcome: demoOutcome,
  continueWith: continueDemo,
  Board: DemoBoard,
};

export { DEMO };
