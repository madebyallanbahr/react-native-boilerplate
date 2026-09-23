import type { IconName } from '@/design-system/primitives/icon';
import type { CategoryId } from '@/design-system/tokens';

/**
 * The games the hub lists (design section 03 `GAMES` + section 09 cartridge icons). A game is `playable`
 * once its cartridge is registered in `registry.ts`; the rest show as "Em breve" until their update ships.
 * `locked` games open with an ad (24 h) or 800 gems.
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

export const CATALOG: CatalogGame[] = [
  { id: 'palavras', name: 'Palavras', category: 'palavras', icon: 'whole-word', playable: true, isNew: true },
  { id: 'numeros', name: '2048', category: 'numeros', icon: 'layout-grid', playable: true },
  { id: 'sudoku', name: 'Sudoku', category: 'logica', icon: 'grid-3x3', playable: false },
  { id: 'reflexo', name: 'Reflexo', category: 'reflexo', icon: 'zap', playable: false, locked: true },
  { id: 'paciencia', name: 'Paciência', category: 'cartas', icon: 'spade', playable: false },
  { id: 'memoria', name: 'Memória', category: 'logica', icon: 'copy', playable: false },
  { id: 'cruzadas', name: 'Cruzadas', category: 'palavras', icon: 'table-2', playable: false },
  { id: 'kakuro', name: 'Kakuro', category: 'numeros', icon: 'layers', playable: false, locked: true },
];

export const CATEGORY_NAMES: Record<CategoryId, string> = {
  palavras: 'Palavras',
  numeros: 'Números',
  logica: 'Lógica',
  reflexo: 'Reflexo',
  cartas: 'Cartas',
};

export const gameById = (id: string) => CATALOG.find((g) => g.id === id);

/** The featured game rotates daily among the playable ones. */
export function featuredGame(day: string): CatalogGame {
  const playable = CATALOG.filter((g) => g.playable);
  const n = [...day].reduce((a, c) => a + c.charCodeAt(0), 0);
  return playable[n % playable.length];
}
