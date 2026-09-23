const group = (n: number) => String(Math.trunc(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

const short = (n: number, unit: number, suffix: string) => {
  const v = Math.floor((n / unit) * 10) / 10;
  return (Number.isInteger(v) ? String(v) : v.toFixed(1)) + suffix;
};

/**
 * Numbers as the design writes them: "2.840" below ten thousand, then "12.5K" and "3.4M" (section 02).
 * Rounds down so the wallet never shows more than the player has.
 */
export function formatCompact(n: number): string {
  const sign = n < 0 ? '−' : '';
  const a = Math.abs(n);
  if (a < 10_000) return sign + group(a);
  if (a < 1_000_000) return sign + short(a, 1_000, 'K');
  return sign + short(a, 1_000_000, 'M');
}

/** Full number with the pt-BR thousands dot: 18000 → "18.000". */
export function formatFull(n: number): string {
  return (n < 0 ? '−' : '') + group(Math.abs(n));
}
