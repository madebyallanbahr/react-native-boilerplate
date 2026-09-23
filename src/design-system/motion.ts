import { Easing, type EasingFunction } from 'react-native-reanimated';

import { motion } from './tokens';

const KEYWORDS: Record<string, [number, number, number, number]> = {
  ease: [0.25, 0.1, 0.25, 1],
  'ease-in': [0.42, 0, 1, 1],
  'ease-out': [0, 0, 0.58, 1],
  'ease-in-out': [0.42, 0, 0.58, 1],
};

/** Turns a CSS easing from `motion.easing` ("ease-out", "cubic-bezier(.34,1.56,.64,1)") into a Reanimated easing. */
export function cssEasing(css: string): EasingFunction {
  const k = KEYWORDS[css];
  if (k) return Easing.bezier(...k).factory();
  const m = /cubic-bezier\(([^)]+)\)/.exec(css);
  if (!m) return Easing.linear;
  const [a, b, c, d] = m[1].split(',').map(Number);
  return Easing.bezier(a, b, c, d).factory();
}

type EasingName = Exclude<keyof typeof motion.easing, 'spring'>;

/** Reanimated easing for a named token: `ease('fill')`, `ease('overshoot')`. */
export function ease(name: EasingName): EasingFunction {
  return cssEasing(motion.easing[name]);
}
