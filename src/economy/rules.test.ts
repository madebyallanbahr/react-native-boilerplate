import { describe, expect, it } from '@jest/globals';

import { POWERS } from '@/cartridges/powers';

import {
  AD_CAPS_START,
  DAILY_START,
  ENTITLEMENTS_START,
  INTERSTITIAL_START,
  adAvailable,
  adsLeft,
  addDays,
  afterMatch,
  applyPurchase,
  canBuy,
  claimDaily,
  dailyReward,
  dailyStatus,
  interstitialShown,
  isUnlocked,
  levelFromXp,
  levelProgress,
  matchWinGems,
  powerPrice,
  recordAd,
  shouldOfferRemoveAds,
  shouldShowInterstitial,
  spend,
  unlockWithAd,
  unlockWithGems,
} from './rules';

const DAY = '2026-09-23';

describe('spend', () => {
  it('takes gems or reports what is missing', () => {
    expect(spend(200, 120)).toEqual({ ok: true, balance: 80 });
    expect(spend(80, 120)).toEqual({ ok: false, missing: 40 });
    expect(spend(120, 120)).toEqual({ ok: true, balance: 0 });
  });
});

describe('powerPrice', () => {
  it('escalates +20 per use in the match for escalating powers', () => {
    const letra = POWERS['revelar-letra'];
    expect([0, 1, 2].map((u) => powerPrice(letra, u))).toEqual([50, 70, 90]);
  });

  it('keeps Dica fixed at 120 and Revelar palavra at 400 (section 07)', () => {
    expect(powerPrice(POWERS.dica, 3)).toBe(120);
    expect(powerPrice(POWERS['revelar-palavra'], 2)).toBe(400);
  });
});

describe('matchWinGems', () => {
  it('pays 40 per star within 40–120', () => {
    expect([0, 1, 2, 3].map((s) => matchWinGems(s as 0 | 1 | 2 | 3))).toEqual([0, 40, 80, 120]);
  });
});

describe('daily reward', () => {
  it('pays 50..300 on days 1–6 and doubles on day 7', () => {
    expect([1, 2, 3, 4, 5, 6, 7].map(dailyReward)).toEqual([50, 100, 150, 200, 250, 300, 600]);
  });

  it('starts at day 1 and can be claimed once per day', () => {
    const first = claimDaily(DAILY_START, DAY);
    expect(first).toEqual({ state: { lastClaim: DAY, streak: 1 }, reward: 50 });
    expect(claimDaily(first!.state, DAY)).toBeNull();
    expect(dailyStatus(first!.state, DAY)).toEqual({ canClaim: false, day: 1, reward: 50 });
  });

  it('continues the streak on consecutive days and resets after a missed day', () => {
    let s = claimDaily(DAILY_START, DAY)!.state;
    s = claimDaily(s, addDays(DAY, 1))!.state;
    expect(s.streak).toBe(2);
    expect(dailyStatus(s, addDays(DAY, 3)).day).toBe(1);
  });

  it('starts a new cycle after day 7', () => {
    let s = DAILY_START;
    for (let i = 0; i < 7; i++) s = claimDaily(s, addDays(DAY, i))!.state;
    expect(s.streak).toBe(7);
    expect(dailyStatus(s, addDays(DAY, 7)).day).toBe(1);
  });
});

describe('ad caps', () => {
  it('limits gems-for-ad to 5 per day and resets the next day', () => {
    let s = AD_CAPS_START;
    for (let i = 0; i < 5; i++) {
      expect(adAvailable(s, 'gemas', DAY)).toBe(true);
      s = recordAd(s, 'gemas', DAY);
    }
    expect(adAvailable(s, 'gemas', DAY)).toBe(false);
    expect(adsLeft(s, 'gemas', DAY)).toBe(0);
    expect(adAvailable(s, 'gemas', addDays(DAY, 1))).toBe(true);
  });

  it('keeps separate counters per spot', () => {
    const s = recordAd(recordAd(AD_CAPS_START, 'dobrar', DAY), 'dobrar', DAY);
    expect(adsLeft(s, 'dobrar', DAY)).toBe(1);
    expect(adsLeft(s, 'gemas', DAY)).toBe(5);
  });

  it('caps "continuar" per match, not per day', () => {
    expect(adAvailable(AD_CAPS_START, 'continuar', DAY, 1)).toBe(true);
    expect(adAvailable(AD_CAPS_START, 'continuar', DAY, 2)).toBe(false);
  });
});

describe('interstitial', () => {
  const t0 = 1_000_000;

  it('waits for 3 matches and 2 minutes between ads', () => {
    let s = INTERSTITIAL_START;
    s = afterMatch(afterMatch(s));
    expect(shouldShowInterstitial(s, t0, false)).toBe(false);
    s = afterMatch(s);
    expect(shouldShowInterstitial(s, t0, false)).toBe(true);
    s = interstitialShown(s, t0);
    s = afterMatch(afterMatch(afterMatch(s)));
    expect(shouldShowInterstitial(s, t0 + 60_000, false)).toBe(false);
    expect(shouldShowInterstitial(s, t0 + 120_000, false)).toBe(true);
  });

  it('never shows to players who removed ads', () => {
    const s = afterMatch(afterMatch(afterMatch(INTERSTITIAL_START)));
    expect(shouldShowInterstitial(s, t0, true)).toBe(false);
  });

  it('offers "Sem anúncios" after the third interstitial', () => {
    let s = INTERSTITIAL_START;
    for (let i = 0; i < 3; i++) s = interstitialShown(s, t0 + i);
    expect(shouldOfferRemoveAds(s)).toBe(true);
  });
});

describe('locked games', () => {
  const now = 5_000;
  it('opens for 24 hours with an ad', () => {
    const u = unlockWithAd({}, 'reflexo', now);
    expect(isUnlocked(u, 'reflexo', now + 23 * 3600_000)).toBe(true);
    expect(isUnlocked(u, 'reflexo', now + 24 * 3600_000)).toBe(false);
  });

  it('opens for good with 800 gems', () => {
    expect(unlockWithGems(700, {}, 'reflexo')).toEqual({ ok: false, missing: 100 });
    const r = unlockWithGems(1000, {}, 'reflexo');
    expect(r.ok && r.balance).toBe(200);
    expect(r.ok && isUnlocked(r.unlocks, 'reflexo', Number.MAX_SAFE_INTEGER)).toBe(true);
  });
});

describe('purchases', () => {
  it('"Sem anúncios" gives 200 gems once', () => {
    const g = applyPurchase('sem_anuncios', ENTITLEMENTS_START);
    expect(g).toEqual({ gems: 200, hints: 0, entitlements: { removeAds: true, starterPack: false } });
    expect(canBuy('sem_anuncios', g.entitlements)).toBe(false);
  });

  it('starter pack gives 1.500 gems and 5 hints once; gem packs are repeatable', () => {
    const g = applyPurchase('pacote_inicial', ENTITLEMENTS_START);
    expect(g.gems).toBe(1500);
    expect(g.hints).toBe(5);
    expect(canBuy('pacote_inicial', g.entitlements)).toBe(false);
    expect(canBuy('gemas_cofre', g.entitlements)).toBe(true);
    expect(applyPurchase('gemas_cofre', g.entitlements).gems).toBe(18000);
  });
});

describe('levels', () => {
  it('derives level and progress from xp', () => {
    expect(levelFromXp(0)).toBe(1);
    expect(levelFromXp(650)).toBe(3);
    expect(levelProgress(450)).toBe(0.5);
  });
});
