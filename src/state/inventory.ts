import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { POWER_IDS, type PowerId } from '@/cartridges/powers';
import { START } from '@/economy/config';

import { kvStorage, SAVE_VERSION } from './storage';

/** Stock of each power, shared by every game (the blue counter of the booster bar). */
type InventoryState = {
  stock: Record<PowerId, number>;
  add: (id: PowerId, n: number) => void;
  /** Takes one use if there is stock. Returns false at zero (the shell then opens the buy popup). */
  take: (id: PowerId) => boolean;
};

const initial = Object.fromEntries(POWER_IDS.map((id) => [id, START.powerStock])) as Record<PowerId, number>;

export const useInventory = create<InventoryState>()(
  persist(
    (set, get) => ({
      stock: initial,
      add: (id, n) => set((s) => ({ stock: { ...s.stock, [id]: Math.max(0, (s.stock[id] ?? 0) + n) } })),
      take: (id) => {
        if ((get().stock[id] ?? 0) <= 0) return false;
        get().add(id, -1);
        return true;
      },
    }),
    { name: 'idleforge.inventory', storage: kvStorage, version: SAVE_VERSION },
  ),
);
