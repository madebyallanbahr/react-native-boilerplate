import { beforeEach, describe, expect, it, jest } from '@jest/globals';

import { mockAdsConfig } from '@/services/ads';
import { mockIapConfig } from '@/services/iap';
import { setClockService } from '@/services/clock';
import { useInventory } from '@/state/inventory';
import { useMonetization } from '@/state/monetization';
import { useProgress } from '@/state/progress';
import { useWallet } from '@/state/wallet';

import * as actions from './actions';

// Hoisted above the imports by babel-jest.
jest.mock('expo-sqlite/kv-store', () => {
  const mem = new Map<string, string>();
  return {
    __esModule: true,
    default: {
      getItem: async (k: string) => mem.get(k) ?? null,
      setItem: async (k: string, v: string) => void mem.set(k, v),
      removeItem: async (k: string) => void mem.delete(k),
    },
  };
});

let now = Date.parse('2026-09-23T12:00:00');

beforeEach(() => {
  mockAdsConfig.delayMs = 0;
  mockAdsConfig.next = null;
  mockIapConfig.delayMs = 0;
  mockIapConfig.next = null;
  now = Date.parse('2026-09-23T12:00:00');
  setClockService({ now: async () => now });
  useWallet.setState({ gems: 300 });
  useInventory.setState(useInventory.getInitialState());
  useProgress.setState(useProgress.getInitialState());
  useMonetization.setState(useMonetization.getInitialState());
});

describe('powers', () => {
  it('spends stock first and reports zero stock', () => {
    useInventory.getState().add('dica', -99);
    useInventory.getState().add('dica', 1);
    expect(actions.takePower('dica')).toBe(true);
    expect(actions.takePower('dica')).toBe(false);
  });

  it('buys one use at the escalated price', () => {
    const before = useInventory.getState().stock['revelar-letra'];
    expect(actions.buyPowerUse('revelar-letra', 2)).toEqual({ ok: true, balance: 210 });
    expect(useInventory.getState().stock['revelar-letra']).toBe(before + 1);
  });

  it('does not charge when there are not enough gems', () => {
    useWallet.setState({ gems: 100 });
    expect(actions.buyPowerUse('revelar-palavra', 0)).toEqual({ ok: false, missing: 300 });
    expect(useWallet.getState().gems).toBe(100);
  });

  it('gives one use for an ad and stops at the daily cap', async () => {
    for (let i = 0; i < 5; i++) expect(await actions.adForPower('bomba')).toBe('rewarded');
    expect(await actions.adForPower('bomba')).toBe('capped');
  });

  it('does not reward or count an ad that failed', async () => {
    mockAdsConfig.next = 'failed';
    const before = useWallet.getState().gems;
    expect(await actions.adForGems()).toBe('failed');
    expect(useWallet.getState().gems).toBe(before);
    expect(await actions.adsLeftToday('gemas')).toBe(5);
  });
});

describe('match', () => {
  it('pays the gems, saves progress and asks for an interstitial every third match', async () => {
    const r = { points: 1568, stars: 3 as const, xp: 60 };
    expect((await actions.finishMatch('palavras', r)).showInterstitial).toBe(false);
    expect((await actions.finishMatch('palavras', r)).showInterstitial).toBe(false);
    expect((await actions.finishMatch('palavras', r)).showInterstitial).toBe(true);
    expect(useWallet.getState().gems).toBe(300 + 360);
    expect(useProgress.getState().games.palavras).toMatchObject({ played: 3, won: 3, best: 1568, xp: 180 });
    expect(useProgress.getState().lastGame).toBe('palavras');
  });

  it("pays 40 per star by default, or the game's own amount", async () => {
    expect((await actions.finishMatch('demo', { points: 1, stars: 2, xp: 0 })).gems).toBe(80);
    expect((await actions.finishMatch('demo', { points: 1, stars: 1, xp: 0, gems: 150 })).gems).toBe(150);
    expect(useWallet.getState().gems).toBe(300 + 80 + 150);
  });

  it('doubles the match gems with an ad and returns the new total', async () => {
    expect(await actions.doubleMatchGems(80)).toEqual({ outcome: 'rewarded', total: 160 });
    expect(useWallet.getState().gems).toBe(380);
    mockAdsConfig.next = 'failed';
    expect(await actions.doubleMatchGems(80)).toEqual({ outcome: 'failed', total: 80 });
  });
});

describe('daily reward', () => {
  it('claims once per server day and continues the streak', async () => {
    expect(await actions.claimDaily()).toBe(50);
    expect(await actions.claimDaily()).toBeNull();
    now += 24 * 3600_000;
    expect(await actions.claimDaily()).toBe(100);
    expect(useWallet.getState().gems).toBe(450);
  });
});

describe('store', () => {
  it('"Sem anúncios" gives 200 gems once and turns interstitials off', async () => {
    expect(await actions.buy('sem_anuncios')).toBe('purchased');
    expect(useWallet.getState().gems).toBe(500);
    expect(await actions.buy('sem_anuncios')).toBe('owned');
    const r = { points: 1, stars: 0 as const, xp: 0 };
    for (let i = 0; i < 3; i++) await actions.finishMatch('numeros', r);
    expect((await actions.finishMatch('numeros', r)).showInterstitial).toBe(false);
  });

  it('starter pack gives 1.500 gems and 5 hints', async () => {
    const hints = useInventory.getState().stock.dica;
    await actions.buy('pacote_inicial');
    expect(useWallet.getState().gems).toBe(1800);
    expect(useInventory.getState().stock.dica).toBe(hints + 5);
  });

  it('a cancelled purchase changes nothing', async () => {
    mockIapConfig.next = 'cancelled';
    expect(await actions.buy('gemas_cofre')).toBe('cancelled');
    expect(useWallet.getState().gems).toBe(300);
  });
});

describe('locked games', () => {
  it('unlocks for 24 hours with an ad, or for good with 800 gems', async () => {
    await actions.unlockGameWithAd('reflexo');
    expect(await actions.isGameUnlocked('reflexo')).toBe(true);
    now += 25 * 3600_000;
    expect(await actions.isGameUnlocked('reflexo')).toBe(false);
    useWallet.setState({ gems: 900 });
    expect(actions.unlockGameWithGems('reflexo')).toEqual({ ok: true, balance: 100 });
    expect(await actions.isGameUnlocked('reflexo')).toBe(true);
  });
});

describe('reset save', () => {
  it('starts over but keeps purchases', async () => {
    await actions.buy('sem_anuncios');
    await actions.finishMatch('palavras', { points: 10, stars: 1, xp: 10 });
    actions.resetSave();
    expect(useWallet.getState().gems).toBe(300);
    expect(useProgress.getState().games).toEqual({});
    expect(useMonetization.getState().entitlements.removeAds).toBe(true);
  });
});
