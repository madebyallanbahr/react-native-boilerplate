/**
 * Values that the design draws in markup but that are not in theme.js (section 13).
 * Each group names where it comes from in docs/design so it can be re-checked on a design import.
 */

/** Gem art — MatchHud.dc.html wallet gem + v2 section 09 "Gema" (five sides, waist at 37 %). */
export const gemArt = {
  outline: '#A85400',
  body: ['#FFE79A', '#FFB100', '#E07A00'],
  bodyStops: [0, 0.52, 1],
  table: '#FFF3C4',
  crownLight: 'rgba(255,255,255,.16)',
  crownShade: 'rgba(122,59,0,.22)',
  girdle: 'rgba(255,255,255,.55)',
  sparkle: '#FFFFFF',
  /** Outer silhouette in % of the box (x y pairs). */
  silhouette: [24, 3, 76, 3, 99, 37, 50, 98, 1, 37],
  waist: 37,
} as const;

/** Level/progress fill — MatchHud.dc.html (green trio with a lighter top). */
export const progressArt = {
  fill: ['#A6F24F', '#68D317', '#4FA80F'],
  fillStops: [0, 0.55, 1],
  track: 'rgba(0,0,0,.3)',
  trackInset: 'inset 0 2px 3px rgba(0,0,0,.4)',
  fillShine: 'inset 0 2px 0 rgba(255,255,255,.55)',
} as const;

/** Soft drop shadow that goes with every step (section 02, "Profundidade"). */
export const dropShadow = {
  chip: '0 4px 6px rgba(0,0,0,.25)',
  button: '0 8px 10px rgba(0,0,0,.25)',
  card: '0 8px 10px rgba(0,0,0,.25)',
  panel: '0 16px 24px rgba(0,0,0,.3)',
  phone: '0 24px 40px rgba(0,0,0,.3)',
} as const;
