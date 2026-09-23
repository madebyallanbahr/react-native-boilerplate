import { depth, primitives, semantic } from './theme';

export * from './theme';
export * from './extra';

/** A colour trio: l = gradient top, b = base at 55 %, s = shade (gradient end, border, step, text outline). */
export type Trio = { readonly l: string; readonly b: string; readonly s: string };

type TrioKeys<T> = { [K in keyof T]: T[K] extends Trio ? K : never }[keyof T];
export type TrioName = TrioKeys<typeof primitives>;
export type CategoryId = keyof typeof semantic.category;
export type ActionIntent = keyof typeof semantic.action;
export type DepthName = keyof typeof depth;

export const categories = Object.keys(semantic.category) as CategoryId[];

export function trio(name: TrioName): Trio {
  return primitives[name];
}

/** Reads a percentage token ("56%") as a fraction (0.56). */
export function pct(token: string): number {
  return parseFloat(token) / 100;
}
