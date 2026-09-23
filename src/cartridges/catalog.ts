import { copy } from '@/copy/pt-BR';
import type { IconName } from '@/design-system/primitives/icon';
import type { CategoryId } from '@/design-system/tokens';

import { getCartridge } from './registry';

/**
 * The games the hub lists (design section 03 `GAMES` + section 09 cartridge icons). A game is `playable`
 * exactly when its cartridge is registered in `registry.ts`; the rest show as "Em breve" until their update
 * ships. `locked` games open with an ad (24 h) or 800 gems. In development the `demo` cartridge is listed too.
 */
export type CatalogGame = {
  id: string;
  name: string;
  category: CategoryId;
  icon: IconName;
  playable: boolean;
  locked?: boolean;
  isNew?: boolean;
};

const GAMES: Omit<CatalogGame, 'playable'>[] = [
  {
    id: 'palavras',
    name: copy.games.palavras,
    category: 'palavras',
    icon: 'whole-word',
    isNew: true,
  },
  { id: 'numeros', name: copy.games.numeros, category: 'numeros', icon: 'layout-grid' },
  { id: 'sudoku', name: copy.games.sudoku, category: 'logica', icon: 'grid-3x3' },
  {
    id: 'reflexo',
    name: copy.games.reflexo,
    category: 'reflexo',
    icon: 'zap',
    locked: true,
  },
  { id: 'paciencia', name: copy.games.paciencia, category: 'cartas', icon: 'spade' },
  { id: 'memoria', name: copy.games.memoria, category: 'logica', icon: 'copy' },
  { id: 'cruzadas', name: copy.games.cruzadas, category: 'palavras', icon: 'table-2' },
  {
    id: 'kakuro',
    name: copy.games.kakuro,
    category: 'numeros',
    icon: 'layers',
    locked: true,
  },
];

/** Dev-only: the reference cartridge, so the match shell can be played on a device (`/partida/demo`). */
const DEV_GAMES: Omit<CatalogGame, 'playable'>[] = __DEV__
  ? [{ id: 'demo', name: copy.games.demo, category: 'logica', icon: 'puzzle', isNew: true }]
  : [];

export const CATALOG: CatalogGame[] = [...DEV_GAMES, ...GAMES].map((g) => ({
  ...g,
  playable: getCartridge(g.id) != null,
}));

export const CATEGORY_NAMES: Record<CategoryId, string> = copy.categories;

export const gameById = (id: string) => CATALOG.find((g) => g.id === id);

/** The featured game rotates daily among the playable ones (null while no game has shipped yet). */
export function featuredGame(day: string): CatalogGame | null {
  const playable = CATALOG.filter((g) => g.playable);
  if (playable.length === 0) return null;
  const n = [...day].reduce((a, c) => a + c.charCodeAt(0), 0);
  return playable[n % playable.length];
}
