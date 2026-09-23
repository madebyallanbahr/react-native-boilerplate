import { economy } from '@/design-system/tokens';

/**
 * Economy data from the design (section 04 "Monetização", shop and AD_SPOTS), on top of `economy` tokens.
 * Values marked "not in design" are placeholders the team must confirm.
 */

/** Rewarded-ad placements and their caps (AD_SPOTS). */
export const AD_SPOTS = {
  /** End of match, before leaving: ×2 gems. */
  dobrar: { perDay: economy.caps.adDoublePerDay },
  /** Buy popup of an empty power: 1 use. */
  ajuda: { perDay: 5 },
  /** When moves run out: 5 moves. */
  continuar: { perMatch: 2, moves: 5 },
  /** Locked game card: 24 hours. */
  liberar: { perDay: 1, hours: 24 },
  /** Shop button: 50 gems. */
  gemas: { perDay: economy.caps.adsPerDay, gems: economy.sources.adReward },
} as const;

export type AdSpot = keyof typeof AD_SPOTS;

/** Store products. Prices are shown as the design writes them; the store SDK returns the real ones later. */
export const PRODUCTS = {
  sem_anuncios: { kind: 'removeAds', price: economy.prices.removeAds, gems: economy.sources.removeAds },
  pacote_inicial: {
    kind: 'starter',
    price: economy.prices.starterPack,
    gems: economy.sources.starterPack,
    hints: 5,
    discount: 50,
  },
  gemas_punhado: { kind: 'gems', price: economy.prices.gems1500, gems: 1500 },
  gemas_saco: { kind: 'gems', price: 'R$ 5,90', gems: 3500, bonus: 15 },
  gemas_bau: { kind: 'gems', price: economy.prices.gems6500, gems: 6500, bonus: 30 },
  gemas_cofre: { kind: 'gems', price: economy.prices.gems18000, gems: 18000, bonus: 60 },
} as const;

export type Sku = keyof typeof PRODUCTS;

/** Daily reward (section 03): day n pays n × 50 on days 1–6; day 7 doubles day 6. */
export const DAILY = { days: 7, step: economy.sources.dailyDay1to6[0] } as const;

/** Unlocking a locked game (section 04 "Regras"). */
export const UNLOCK = { gems: economy.sinks.unlockCartridge, adHours: AD_SPOTS.liberar.hours } as const;

/** Buy three uses of a power at once (SINKS "Três ajudas"). */
export const POWER_PACK = { uses: 3, gems: economy.sinks.boosterPack3 } as const;

/** Not in design: stock of each power a new player starts with, and XP needed per level. */
export const START = { gems: 300, powerStock: 2 } as const;
/** About one Palavras round (≈ 320 xp) per level. */
export const XP_PER_LEVEL = 300;
