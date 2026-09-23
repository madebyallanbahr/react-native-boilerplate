import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import {
  AD_CAPS_START,
  DAILY_START,
  ENTITLEMENTS_START,
  INTERSTITIAL_START,
  type AdCapsState,
  type DailyState,
  type Entitlements,
  type InterstitialState,
  type Unlocks,
} from '@/economy/rules';

import { kvStorage, SAVE_VERSION } from './storage';

/**
 * Everything the economy rules track between sessions: purchases, unlocked games, daily reward, ad caps
 * and the interstitial cadence. Only `src/economy/actions.ts` writes here.
 */
type MonetizationState = {
  entitlements: Entitlements;
  unlocks: Unlocks;
  daily: DailyState;
  adCaps: AdCapsState;
  interstitial: InterstitialState;
  /** Version of the app in which the rating prompt was shown (once per version). */
  ratedVersion: string | null;
  patch: (p: Partial<Omit<MonetizationState, 'patch'>>) => void;
};

export const useMonetization = create<MonetizationState>()(
  persist(
    (set) => ({
      entitlements: ENTITLEMENTS_START,
      unlocks: {},
      daily: DAILY_START,
      adCaps: AD_CAPS_START,
      interstitial: INTERSTITIAL_START,
      ratedVersion: null,
      patch: (p) => set(p),
    }),
    { name: 'idleforge.monetization', storage: kvStorage, version: SAVE_VERSION },
  ),
);
