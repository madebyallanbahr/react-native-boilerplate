import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { levelFromXp, levelProgress } from '@/economy/rules';

import { kvStorage, SAVE_VERSION } from './storage';

export type GameProgress = { xp: number; best: number; played: number; won: number; lastPlayedAt: number };

type ProgressState = {
  games: Record<string, GameProgress>;
  /** The game the centre "Jogar" button resumes. */
  lastGame: string | null;
  record: (gameId: string, r: { points: number; xp: number; won: boolean; at: number }) => void;
};

const EMPTY: GameProgress = { xp: 0, best: 0, played: 0, won: 0, lastPlayedAt: 0 };

export const useProgress = create<ProgressState>()(
  persist(
    (set) => ({
      games: {},
      lastGame: null,
      record: (gameId, r) =>
        set((s) => {
          const g = s.games[gameId] ?? EMPTY;
          return {
            lastGame: gameId,
            games: {
              ...s.games,
              [gameId]: {
                xp: g.xp + r.xp,
                best: Math.max(g.best, r.points),
                played: g.played + 1,
                won: g.won + (r.won ? 1 : 0),
                lastPlayedAt: r.at,
              },
            },
          };
        }),
    }),
    { name: 'idleforge.progress', storage: kvStorage, version: SAVE_VERSION },
  ),
);

/** Derived values for screens: level and progress of one game. */
export function gameLevel(p: GameProgress | undefined) {
  const xp = p?.xp ?? 0;
  return { level: levelFromXp(xp), pct: levelProgress(xp), best: p?.best ?? 0 };
}

/** Total wins, for the rating prompt (after three wins, once per version). */
export const totalWins = (games: Record<string, GameProgress>) =>
  Object.values(games).reduce((n, g) => n + g.won, 0);
