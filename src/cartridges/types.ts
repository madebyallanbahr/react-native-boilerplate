import type { ComponentType } from 'react';

import type { HudSlot } from '@/design-system/components/match-hud';
import type { CategoryId } from '@/design-system/tokens';

import type { PowerId } from './powers';

export type Stars = 0 | 1 | 2 | 3;

/** What a finished match is worth. `gems` overrides the default 40-per-star pay (e.g. Palavras pays per word). */
export type MatchOutcome = { points: number; stars: Stars; xp: number; gems?: number };

/** What the shell tells the HUD besides the game state. */
export type HudCtx = { gems: string; level: number; /** The player's record in this game. */ best: number };

/** Feedback the board asks the shell for; the shell plays sound, haptics and the floating number. */
export type BoardFeel = {
  /**
   * A correct move worth `amount`: correct sound, haptic and the floating number — green for points, gold
   * for gems (Palavras pays 25 per word).
   */
  correct: (amount: number, unit?: 'points' | 'gems') => void;
  /** A valid move that scores nothing (it may still spend a move): soft tap only. */
  miss: () => void;
  /** Something already done (a word found before): the "lock" sound, no cost, no error. */
  repeat: () => void;
  /** An invalid move: shake + error sound. It must never cost anything ("Jogada sem efeito nunca consome jogada"). */
  wrong: () => void;
};

/** Three plaques; the first is always the player's own number. */
export type HudSlots = readonly [HudSlot & { ink: 'player' }, HudSlot, HudSlot];

export type BoardProps<S, A> = {
  state: S;
  dispatch: (action: A) => void;
  feel: BoardFeel;
  /** Width available for the board (already capped by the shell). */
  width: number;
  /** Height available between the HUD and the booster bar (0 until measured). */
  height: number;
  /**
   * False under the pause, a popup, another screen or after the end: the board must ignore input
   * (gestures, keyboard) — the shell also mutes `feel` then.
   */
  active: boolean;
};

/**
 * A cartridge: only rules, board, category colour and its own icons (AGENTS.md, skill `cartridge`).
 * The shell owns HUD, booster bar, pause, popups, economy and the end of the match.
 */
export interface CartridgeDefinition<S = any, A = any> {
  id: string;
  category: CategoryId;
  /** At most four, from the shared library, in slot order. */
  powers: readonly PowerId[];
  /** Level at which a power slot unlocks (shows the lock until then). */
  powerLevels?: Partial<Record<PowerId, number>>;
  createGame(level: number, seed: number): S;
  reduce(state: S, action: A): S;
  /** Returns the same object when the power has no effect — the shell then refunds it. */
  applyPower(state: S, power: PowerId): S;
  hudSlots(state: S, ctx: HudCtx): HudSlots;
  isOver(state: S): boolean;
  /**
   * No move left, but a power could still save the match (Números: undo, bomb). The shell shows
   * "Sem jogada" with Encerrar instead of ending; `isOver` stays false.
   */
  isStuck?(state: S): boolean;
  outcome(state: S): MatchOutcome;
  /** When the match ended by running out of moves: the same state with `moves` more, or null if not possible. */
  continueWith?(state: S, moves: number): S | null;
  Board: ComponentType<BoardProps<S, A>>;
}

/** A fresh seed for a new match (kept out of render so the React Compiler stays pure). */
export function newSeed(): number {
  return Math.floor(Math.random() * 1e9);
}

/** Small deterministic RNG so a seed replays the same match (tests, bug reports). */
export function rng(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}
