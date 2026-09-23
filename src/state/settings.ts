import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { kvStorage, SAVE_VERSION } from './storage';

/** Ajustes: three audio/haptic toggles (section 12) and the language. */
export type Settings = { music: boolean; sound: boolean; haptic: boolean; language: 'pt-BR' };

type SettingsState = Settings & { toggle: (k: 'music' | 'sound' | 'haptic') => void };

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      music: true,
      sound: true,
      haptic: true,
      language: 'pt-BR',
      toggle: (k) => set((s) => ({ [k]: !s[k] }) as Partial<Settings>),
    }),
    { name: 'idleforge.settings', storage: kvStorage, version: SAVE_VERSION },
  ),
);
