import { component, palavrasArt as A, stroke } from '@/design-system/tokens';

const D = component.wordDiamond;
const clamp = ([min, share, max]: readonly [number, number, number], v: number) =>
  Math.min(max, Math.max(min, share * v));

export type PalavrasLayout = {
  /** Answer rows in one column, or two when the screen is short. */
  columns: 1 | 2;
  cell: number;
  rowGap: number;
  panelPad: number;
  band: number;
  gap: number;
  /** Diamond side and letter size. */
  side: number;
  letter: number;
};

/** Smallest diamond whose letters still reach the 44px minimum touch size. */
export const MIN_SIDE = Math.ceil(D.letter.minHit / A.letterShare);

type Input = {
  /** Board width the shell gives. */
  width: number;
  /** Measured height between the HUD and the booster bar. */
  height: number;
  /** The device window, for the design's vw/dvh-based sizes. */
  screen: { width: number; height: number };
  words: string[];
  clue: boolean;
  clueHeight: number;
};

/**
 * Sizes the Palavras board to the space it has (design section 07 full-screen prototype: every size scales
 * with the viewport). When the rows leave too little height for a diamond with 44px letters, the rows go
 * in two columns (short words left, long words right).
 */
export function solvePalavras({ width, height, screen, words, clue, clueHeight }: Input): PalavrasLayout {
  const gap = clamp(A.gap, screen.height);
  const panelPad = clamp(A.panel.pad, screen.height);
  const rowGap = clamp(A.panel.rowGap, screen.height);
  const band = Math.max(A.band.min, Math.min(A.band.max, A.band.vh * screen.height));
  const cellMax = Math.max(
    A.cell.min,
    Math.min(A.cell.max, A.cell.vw * screen.width, A.cell.vh * screen.height),
  );
  const frame = panelPad * 2 + stroke.border * 2 + A.panel.step;

  const rowsHeight = (cols: 1 | 2, cell: number) => {
    const perCol = Math.ceil(words.length / cols);
    return perCol * (cell + D.cell.step) + (perCol - 1) * rowGap + frame;
  };
  const rowsWidth = (cols: 1 | 2, cell: number) => {
    const w = (list: string[]) => {
      const n = Math.max(...list.map((x) => x.length));
      return n * cell + (n - 1) * D.cell.gap;
    };
    if (cols === 1) return w(words) + frame - A.panel.step;
    const half = Math.ceil(words.length / 2);
    return w(words.slice(0, half)) + A.columnGap + w(words.slice(half)) + frame - A.panel.step;
  };
  const sideFor = (cols: 1 | 2, cell: number) => {
    const used = rowsHeight(cols, cell) + band + (clue ? clueHeight + gap : 0) + gap * 2;
    return Math.min(A.side.max, A.side.vh * screen.height, A.side.vw * screen.width, width, height - used);
  };

  // One column at the design size, shrinking the cells to fit the width.
  let cols: 1 | 2 = 1;
  let cell = cellMax;
  while (cell > A.cell.min && rowsWidth(1, cell) > width) cell -= 1;
  let side = sideFor(1, cell);

  if (side < MIN_SIDE) {
    // Two columns: half the rows, cells shrunk until both columns fit the width.
    let c2 = cellMax;
    while (c2 > A.cell.min && rowsWidth(2, c2) > width) c2 -= 1;
    const side2 = sideFor(2, c2);
    if (side2 > side) {
      cols = 2;
      cell = c2;
      side = side2;
    }
  }

  side = Math.floor(Math.max(side, D.letter.size * 3));
  return {
    columns: cols,
    cell: Math.floor(cell),
    rowGap,
    panelPad,
    band,
    gap,
    side,
    letter: Math.max(Math.round(side * A.letterShare), Math.min(D.letter.minHit, side * A.letterShare)),
  };
}
