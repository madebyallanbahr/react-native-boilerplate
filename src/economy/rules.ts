/**
 * Economy rules — pure functions only (no React, no stores, no services). Every gem that enters or
 * leaves the wallet goes through here. Source: design section 04 "Monetização" and `economy` tokens.
 */
import { economy } from '@/design-system/tokens';
import type { Power } from '@/cartridges/powers';

import { AD_SPOTS, DAILY, POWER_PACK, PRODUCTS, UNLOCK, XP_PER_LEVEL, type AdSpot, type Sku } from './config';

/** Calendar day as `YYYY-MM-DD`, taken from the server clock (see services/clock). */
export type DayKey = string;

const DAY_MS = 24 * 60 * 60 * 1000;

export function addDays(day: DayKey, n: number): DayKey {
  const t = Date.parse(`${day}T00:00:00Z`) + n * DAY_MS;
  return new Date(t).toISOString().slice(0, 10);
}

// ---------- gems ----------

export type SpendResult = { ok: true; balance: number } | { ok: false; missing: number };

/** Takes `price` gems from `balance`, or says how many are missing (the "Faltam gemas" popup). */
export function spend(balance: number, price: number): SpendResult {
  if (price < 0) throw new Error('price must be positive');
  return balance >= price ? { ok: true, balance: balance - price } : { ok: false, missing: price - balance };
}

// ---------- powers ----------

/**
 * Price of the next use of a power bought with gems. Escalating powers cost +20 per use in the same
 * match and reset next match (section 04). A power is never disabled: at zero stock the shell asks
 * for this price or an ad.
 */
export function powerPrice(power: Power, usesThisMatch: number): number {
  return power.escalates ? power.cost + economy.sinks.escalation * usesThisMatch : power.cost;
}

/** Three uses of any power for a fixed price ("Três ajudas"). */
export const powerPackPrice = () => POWER_PACK.gems;

// ---------- match ----------

/** A won match pays 40–120 gems: 40 per star (section 04 loop "A partida rende de 40 a 120 gemas"). */
export function matchWinGems(stars: 0 | 1 | 2 | 3): number {
  const [min, max] = economy.sources.matchWin;
  if (stars === 0) return 0;
  return Math.min(max, min * stars);
}

/** The end-of-match rewarded ad doubles the gems ("×2 gemas"). */
export const doubled = (gems: number) => gems * 2;

// ---------- daily reward ----------

export type DailyState = { lastClaim: DayKey | null; streak: number };
export const DAILY_START: DailyState = { lastClaim: null, streak: 0 };

/** Day n pays n × 50 on days 1–6; day 7 pays double of day 6 ("No sétimo dia a recompensa dobra"). */
export function dailyReward(day: number): number {
  return day < DAILY.days ? day * DAILY.step : 2 * (DAILY.days - 1) * DAILY.step;
}

export type DailyStatus = { canClaim: boolean; day: number; reward: number };

/**
 * Which day of the 7-day cycle the player is on. Claiming yesterday continues the streak; missing a day or
 * finishing day 7 starts again at day 1.
 */
export function dailyStatus(state: DailyState, today: DayKey): DailyStatus {
  if (state.lastClaim === today) {
    return { canClaim: false, day: state.streak, reward: dailyReward(state.streak) };
  }
  const continues = state.lastClaim === addDays(today, -1) && state.streak < DAILY.days;
  const day = continues ? state.streak + 1 : 1;
  return { canClaim: true, day, reward: dailyReward(day) };
}

export function claimDaily(state: DailyState, today: DayKey): { state: DailyState; reward: number } | null {
  const s = dailyStatus(state, today);
  if (!s.canClaim) return null;
  return { state: { lastClaim: today, streak: s.day }, reward: s.reward };
}

// ---------- ads ----------

export type AdCapsState = { day: DayKey | null; used: Partial<Record<AdSpot, number>> };
export const AD_CAPS_START: AdCapsState = { day: null, used: {} };

const usedToday = (s: AdCapsState, spot: AdSpot, today: DayKey) =>
  s.day === today ? (s.used[spot] ?? 0) : 0;

/** Whether a rewarded ad can be offered at this spot today. Per-match caps are checked with `matchUses`. */
export function adAvailable(s: AdCapsState, spot: AdSpot, today: DayKey, matchUses = 0): boolean {
  const cap = AD_SPOTS[spot];
  if ('perMatch' in cap) return matchUses < cap.perMatch;
  return usedToday(s, spot, today) < cap.perDay;
}

export function adsLeft(s: AdCapsState, spot: AdSpot, today: DayKey): number {
  const cap = AD_SPOTS[spot];
  return 'perDay' in cap ? Math.max(0, cap.perDay - usedToday(s, spot, today)) : Infinity;
}

export function recordAd(s: AdCapsState, spot: AdSpot, today: DayKey): AdCapsState {
  const used = s.day === today ? { ...s.used } : {};
  used[spot] = (used[spot] ?? 0) + 1;
  return { day: today, used };
}

// ---------- interstitial ----------

export type InterstitialState = { matchesSince: number; lastAt: number | null; shown: number };
export const INTERSTITIAL_START: InterstitialState = { matchesSince: 0, lastAt: null, shown: 0 };

/** Count a finished match. */
export const afterMatch = (s: InterstitialState): InterstitialState => ({
  ...s,
  matchesSince: s.matchesSince + 1,
});

/**
 * Interstitial only at the end of a match, at most one every 3 matches and never within 2 minutes of the
 * last one. Never for players who bought "Sem anúncios".
 */
export function shouldShowInterstitial(s: InterstitialState, now: number, removeAds: boolean): boolean {
  if (removeAds) return false;
  const every = economy.caps.interstitialEvery;
  const enoughMatches = s.matchesSince >= every.matches;
  const enoughTime = s.lastAt == null || now - s.lastAt >= every.minutes * 60_000;
  return enoughMatches && enoughTime;
}

export function interstitialShown(s: InterstitialState, now: number): InterstitialState {
  return { matchesSince: 0, lastAt: now, shown: s.shown + 1 };
}

/** The "Sem anúncios" offer pops once, right after the third interstitial (section 04). */
export const shouldOfferRemoveAds = (s: InterstitialState) => s.shown === 3;

// ---------- locked games ----------

export type Unlocks = Record<string, { forever: true } | { until: number }>;

export function isUnlocked(unlocks: Unlocks, gameId: string, now: number): boolean {
  const u = unlocks[gameId];
  if (!u) return false;
  return 'forever' in u || u.until > now;
}

/** One ad opens a locked game for 24 hours. */
export function unlockWithAd(unlocks: Unlocks, gameId: string, now: number): Unlocks {
  return { ...unlocks, [gameId]: { until: now + UNLOCK.adHours * 60 * 60 * 1000 } };
}

/** 800 gems open it for good. */
export function unlockWithGems(
  balance: number,
  unlocks: Unlocks,
  gameId: string,
): { ok: true; balance: number; unlocks: Unlocks } | { ok: false; missing: number } {
  const r = spend(balance, UNLOCK.gems);
  if (!r.ok) return r;
  return { ok: true, balance: r.balance, unlocks: { ...unlocks, [gameId]: { forever: true } } };
}

// ---------- purchases ----------

export type Entitlements = { removeAds: boolean; starterPack: boolean };
export const ENTITLEMENTS_START: Entitlements = { removeAds: false, starterPack: false };

/** One-time products can be bought once; gem packs any time. */
export function canBuy(sku: Sku, e: Entitlements): boolean {
  const kind = PRODUCTS[sku].kind;
  if (kind === 'removeAds') return !e.removeAds;
  if (kind === 'starter') return !e.starterPack;
  return true;
}

export type PurchaseGrant = { gems: number; hints: number; entitlements: Entitlements };

/** What a confirmed store purchase gives. */
export function applyPurchase(sku: Sku, e: Entitlements): PurchaseGrant {
  const p = PRODUCTS[sku];
  if (p.kind === 'removeAds') return { gems: p.gems, hints: 0, entitlements: { ...e, removeAds: true } };
  if (p.kind === 'starter')
    return { gems: p.gems, hints: p.hints, entitlements: { ...e, starterPack: true } };
  return { gems: p.gems, hints: 0, entitlements: e };
}

// ---------- progress ----------

/** Not in design: every level needs XP_PER_LEVEL xp. */
export const levelFromXp = (xp: number) => Math.floor(xp / XP_PER_LEVEL) + 1;
export const levelProgress = (xp: number) => (xp % XP_PER_LEVEL) / XP_PER_LEVEL;
