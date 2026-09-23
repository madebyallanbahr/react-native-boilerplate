import type { Sku } from '@/economy/config';

/**
 * Store purchases (section 04). "Sem anúncios" is the only real-money offer promoted in the hub.
 * Mocked until the production phase (RevenueCat or expo-iap through a dev build).
 */
export type PurchaseResult = 'purchased' | 'cancelled' | 'failed';

export interface IapService {
  purchase(sku: Sku): Promise<PurchaseResult>;
  /** Non-consumables the store says the player owns ("Restaurar compras"). */
  restore(): Promise<Sku[]>;
}

export const mockIapConfig = { delayMs: 600, next: null as PurchaseResult | null };
const owned = new Set<Sku>();

export const mockIap: IapService = {
  async purchase(sku) {
    await new Promise((r) => setTimeout(r, mockIapConfig.delayMs));
    const r = mockIapConfig.next ?? 'purchased';
    mockIapConfig.next = null;
    if (r === 'purchased' && (sku === 'sem_anuncios' || sku === 'pacote_inicial')) owned.add(sku);
    return r;
  },
  async restore() {
    await new Promise((r) => setTimeout(r, mockIapConfig.delayMs));
    return [...owned];
  },
};

let current: IapService = mockIap;
export const iap = {
  purchase: (sku: Sku) => current.purchase(sku),
  restore: () => current.restore(),
};
export function setIapService(s: IapService) {
  current = s;
}
