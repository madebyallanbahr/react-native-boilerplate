/**
 * Economy actions: the only place that changes gems, stock, purchases and caps. Each one applies a pure rule
 * from `rules.ts` to the stores and calls a service when it needs one. Screens call these and show the result;
 * they never compute gems themselves.
 */
import { POWERS, type PowerId } from '@/cartridges/powers';
import { ads, type RewardedResult } from '@/services/ads';
import { serverNow, dayKey } from '@/services/clock';
import { iap, type PurchaseResult } from '@/services/iap';
import { useInventory } from '@/state/inventory';
import { useMonetization } from '@/state/monetization';
import { useProgress } from '@/state/progress';
import { useWallet } from '@/state/wallet';

import { AD_SPOTS, POWER_PACK, type AdSpot, type Sku } from './config';
import * as rules from './rules';

const wallet = () => useWallet.getState();
const money = () => useMonetization.getState();

function addGems(n: number) {
  wallet().set(wallet().gems + n);
}

function trySpend(price: number): rules.SpendResult {
  const r = rules.spend(wallet().gems, price);
  if (r.ok) wallet().set(r.balance);
  return r;
}

// ---------- ads ----------

export type AdOutcome = RewardedResult | 'capped';

/** Shows a rewarded ad if the spot's cap allows it, and counts it only when the reward was earned. */
export async function watchAd(spot: AdSpot, matchUses = 0): Promise<AdOutcome> {
  const today = dayKey(await serverNow());
  if (!rules.adAvailable(money().adCaps, spot, today, matchUses)) return 'capped';
  const r = await ads.showRewarded(spot);
  if (r === 'rewarded') money().patch({ adCaps: rules.recordAd(money().adCaps, spot, today) });
  return r;
}

export async function adsLeftToday(spot: AdSpot): Promise<number> {
  return rules.adsLeft(money().adCaps, spot, dayKey(await serverNow()));
}

/** Shop button: 50 gems per ad, 5 per day. */
export async function adForGems(): Promise<AdOutcome> {
  const r = await watchAd('gemas');
  if (r === 'rewarded') addGems(AD_SPOTS.gemas.gems);
  return r;
}

// ---------- powers ----------

/** Uses one power from stock. False at zero: the shell opens the buy popup (a power is never disabled). */
export const takePower = (id: PowerId) => useInventory.getState().take(id);

/** Buys one use of a power with gems at the current (escalated) price and adds it to the stock. */
export function buyPowerUse(id: PowerId, usesThisMatch: number): rules.SpendResult {
  const r = trySpend(rules.powerPrice(POWERS[id], usesThisMatch));
  if (r.ok) useInventory.getState().add(id, 1);
  return r;
}

/** Three uses for 200 gems. */
export function buyPowerPack(id: PowerId): rules.SpendResult {
  const r = trySpend(POWER_PACK.gems);
  if (r.ok) useInventory.getState().add(id, POWER_PACK.uses);
  return r;
}

/** Gives back one use of a power that turned out to have no effect ("nada é gasto"). */
export function refundPower(id: PowerId) {
  useInventory.getState().add(id, 1);
}

/** One use for one rewarded ad. */
export async function adForPower(id: PowerId): Promise<AdOutcome> {
  const r = await watchAd('ajuda');
  if (r === 'rewarded') useInventory.getState().add(id, 1);
  return r;
}

// ---------- match ----------

/** What a finished match is worth; `gems` overrides the default 40-per-star pay (e.g. Palavras). */
export type MatchResult = { points: number; stars: 0 | 1 | 2 | 3; xp: number; gems?: number };

/**
 * Records a finished match: pays its gems (the game's own amount, or 40 per star), saves progress and
 * counts it towards the interstitial. Tells the end screen what was paid, whether to show an interstitial
 * on the way out, and whether the "×2" ad is still available today.
 */
export async function finishMatch(gameId: string, r: MatchResult) {
  const now = await serverNow();
  const gems = r.gems ?? rules.matchWinGems(r.stars);
  addGems(gems);
  useProgress.getState().record(gameId, { points: r.points, xp: r.xp, won: r.stars > 0, at: now });
  const interstitial = rules.afterMatch(money().interstitial);
  money().patch({ interstitial });
  return {
    gems,
    showInterstitial: rules.shouldShowInterstitial(interstitial, now, money().entitlements.removeAds),
    canDouble: gems > 0 && rules.adAvailable(money().adCaps, 'dobrar', dayKey(now)),
  };
}

/** "▶ ×2 GEMAS" on the end screen: the match gems are paid once more. Returns the new total. */
export async function doubleMatchGems(gems: number): Promise<{ outcome: AdOutcome; total: number }> {
  const outcome = await watchAd('dobrar');
  if (outcome !== 'rewarded') return { outcome, total: gems };
  const total = rules.doubled(gems);
  addGems(total - gems);
  return { outcome, total };
}

/** Shows the interstitial the end screen asked for. Returns true when "Sem anúncios" should be offered. */
export async function playInterstitial(): Promise<boolean> {
  const r = await ads.showInterstitial();
  if (r !== 'shown') return false;
  const interstitial = rules.interstitialShown(money().interstitial, await serverNow());
  money().patch({ interstitial });
  return rules.shouldOfferRemoveAds(interstitial);
}

// ---------- daily reward ----------

export async function dailyStatus() {
  return rules.dailyStatus(money().daily, dayKey(await serverNow()));
}

/** Claims today's reward with the server date. Null if already claimed today. */
export async function claimDaily(): Promise<number | null> {
  const r = rules.claimDaily(money().daily, dayKey(await serverNow()));
  if (!r) return null;
  money().patch({ daily: r.state });
  addGems(r.reward);
  return r.reward;
}

// ---------- locked games ----------

export async function isGameUnlocked(gameId: string) {
  return rules.isUnlocked(money().unlocks, gameId, await serverNow());
}

export async function unlockGameWithAd(gameId: string): Promise<AdOutcome> {
  const r = await watchAd('liberar');
  if (r === 'rewarded')
    money().patch({ unlocks: rules.unlockWithAd(money().unlocks, gameId, await serverNow()) });
  return r;
}

export function unlockGameWithGems(gameId: string): rules.SpendResult {
  const r = rules.unlockWithGems(wallet().gems, money().unlocks, gameId);
  if (!r.ok) return r;
  wallet().set(r.balance);
  money().patch({ unlocks: r.unlocks });
  return { ok: true, balance: r.balance };
}

// ---------- store ----------

export type BuyOutcome = PurchaseResult | 'owned';

export async function buy(sku: Sku): Promise<BuyOutcome> {
  if (!rules.canBuy(sku, money().entitlements)) return 'owned';
  const r = await iap.purchase(sku);
  if (r !== 'purchased') return r;
  const g = rules.applyPurchase(sku, money().entitlements);
  addGems(g.gems);
  if (g.hints) useInventory.getState().add('dica', g.hints);
  money().patch({ entitlements: g.entitlements });
  return r;
}

/** "Restaurar compras": re-applies owned one-time products without paying their gems twice. */
export async function restorePurchases(): Promise<Sku[]> {
  const owned = await iap.restore();
  let e = money().entitlements;
  for (const sku of owned) {
    if (sku === 'sem_anuncios') e = { ...e, removeAds: true };
    if (sku === 'pacote_inicial') e = { ...e, starterPack: true };
  }
  money().patch({ entitlements: e });
  return owned;
}

// ---------- settings ----------

/** "APAGAR SAVE": back to a fresh player, keeping purchases (they can be restored anyway). */
export function resetSave() {
  const { entitlements } = money();
  useWallet.persist.clearStorage();
  useInventory.persist.clearStorage();
  useProgress.persist.clearStorage();
  useWallet.setState(useWallet.getInitialState());
  useInventory.setState(useInventory.getInitialState());
  useProgress.setState(useProgress.getInitialState());
  useMonetization.setState({ ...useMonetization.getInitialState(), entitlements });
}
