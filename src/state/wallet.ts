import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { START } from '@/economy/config';

import { kvStorage, SAVE_VERSION } from './storage';

/** The single gem wallet shared by every game. Only `src/economy/actions.ts` calls `set`. */
type WalletState = { gems: number; set: (gems: number) => void };

export const useWallet = create<WalletState>()(
  persist(
    (set) => ({
      gems: START.gems,
      set: (gems) => set({ gems: Math.max(0, Math.floor(gems)) }),
    }),
    { name: 'idleforge.wallet', storage: kvStorage, version: SAVE_VERSION },
  ),
);
