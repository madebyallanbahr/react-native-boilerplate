import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import type { RatingAsk } from '@/services/feedback';

import { kvStorage, SAVE_VERSION } from './storage';

type FeedbackState = RatingAsk & {
  /** The rating prompt was shown for this version, at this many total wins. */
  markAsked: (version: string, wins: number) => void;
};

/** When the rating prompt last showed (section 16: after three wins, once per version). */
export const useFeedback = create<FeedbackState>()(
  persist(
    (set) => ({
      askedVersion: null,
      winsAtAsk: 0,
      markAsked: (version, wins) => set({ askedVersion: version, winsAtAsk: wins }),
    }),
    { name: 'idleforge.feedback', storage: kvStorage, version: SAVE_VERSION },
  ),
);
