import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';

import { demo } from '@/cartridges/demo';
import { DEMO, type DemoAction, type DemoState } from '@/cartridges/demo/logic';
import type { CartridgeDefinition } from '@/cartridges/types';
import { mockAdsConfig } from '@/services/ads';
import { mockIapConfig } from '@/services/iap';
import { useInventory } from '@/state/inventory';
import { useMonetization } from '@/state/monetization';
import { useProgress } from '@/state/progress';
import { useWallet } from '@/state/wallet';

import { useMatch } from './use-match';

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
jest.mock('@/services/audio', () => ({ playSfx: jest.fn(), silenceForAd: jest.fn(), duckMusic: jest.fn() }));
jest.mock('@/services/haptics', () => ({ haptic: jest.fn() }));
jest.mock('@/ui/toast', () => ({ showToast: jest.fn() }));

beforeEach(() => {
  mockAdsConfig.delayMs = 0;
  mockAdsConfig.next = null;
  mockIapConfig.delayMs = 0;
  useWallet.setState({ gems: 1000 });
  useInventory.setState(useInventory.getInitialState());
  useProgress.setState(useProgress.getInitialState());
  useMonetization.setState(useMonetization.getInitialState());
});

const setup = (def: CartridgeDefinition<DemoState, DemoAction> = demo) =>
  renderHook(() => useMatch<DemoState, DemoAction>('demo', def));

type Result = { current: ReturnType<typeof useMatch<DemoState, DemoAction>> };

async function playOut(result: Result) {
  for (let i = result.current.state.moves; i > 0; i--) {
    await act(async () => result.current.dispatch({ type: 'tap', index: 0 }));
  }
}

async function endMatch(result: Result) {
  await playOut(result);
  await act(async () => result.current.giveUp());
}

describe('match shell', () => {
  it('spends a power from stock; a locked power takes nothing', async () => {
    const { result } = await setup();
    const stock = useInventory.getState().stock;
    await act(async () => result.current.activatePower('jogada-extra'));
    expect(result.current.state.moves).toBe(DEMO.moves + DEMO.extraMoves);
    expect(useInventory.getState().stock['jogada-extra']).toBe(stock['jogada-extra'] - 1);

    // embaralhar is locked until level 50 in the demo.
    await act(async () => result.current.activatePower('embaralhar'));
    expect(useInventory.getState().stock.embaralhar).toBe(stock.embaralhar);
  });

  it('never charges for a power with no effect, even at zero stock', async () => {
    useInventory.getState().add('revelar-letra', -99);
    const { result } = await setup();
    await act(async () => result.current.activatePower('revelar-letra'));
    expect(result.current.buy).toBeNull();
    expect(useWallet.getState().gems).toBe(1000);
  });

  it('opens the buy popup at zero stock and raises the price by 20 per use', async () => {
    useInventory.getState().add('bomba', -99);
    const { result } = await setup();
    await act(async () => result.current.activatePower('bomba'));
    expect(result.current.buy).toMatchObject({ power: 'bomba', price: 150, adsLeft: 5 });
    await act(async () => void result.current.buyWithGems());
    expect(result.current.buy).toBeNull();
    expect(useWallet.getState().gems).toBe(850);
    await act(async () => result.current.activatePower('bomba'));
    expect(result.current.buy?.price).toBe(170);
  });

  it('reports the missing gems instead of charging', async () => {
    useInventory.getState().add('bomba', -99);
    useWallet.setState({ gems: 100 });
    const { result } = await setup();
    await act(async () => result.current.activatePower('bomba'));
    let missing: number | null = null;
    await act(async () => void (missing = result.current.buyWithGems()));
    expect(missing).toBe(50);
    expect(useWallet.getState().gems).toBe(100);
  });

  it('offers "continue" twice per match, then ends it and pays once', async () => {
    const { result } = await setup();
    for (let round = 0; round < 2; round++) {
      await playOut(result);
      expect(result.current.phase).toBe('continue');
      await act(async () => void (await result.current.continueWithAd()));
      expect(result.current.phase).toBe('playing');
    }
    await playOut(result);
    expect(result.current.phase).toBe('ended');
    const end = result.current.end!;
    expect(end.outcome.points).toBe(result.current.state.points);
    expect(useWallet.getState().gems).toBe(1000 + end.gems);
    expect(useProgress.getState().games.demo.played).toBe(1);
  });

  it('ignores "Encerrar" while the continue ad is loading (no double payout)', async () => {
    mockAdsConfig.delayMs = 20;
    const { result } = await setup();
    await playOut(result);
    let ad: Promise<unknown> = Promise.resolve();
    await act(async () => {
      ad = result.current.continueWithAd();
      result.current.giveUp();
    });
    await act(async () => void (await ad));
    expect(result.current.phase).toBe('playing');
    expect(useProgress.getState().games.demo).toBeUndefined();
  });

  it('doubles the paid gems once with the ×2 ad', async () => {
    // Fixed two-star outcome so the match always pays (80 gems).
    const { result } = await setup({ ...demo, outcome: () => ({ points: 1600, stars: 2, xp: 10 }) });
    await endMatch(result);
    const paid = result.current.end!.gems;
    expect(paid).toBeGreaterThan(0);
    await act(async () => void (await result.current.doubleGems()));
    expect(result.current.end).toMatchObject({ gems: paid * 2, doubled: true });
    expect(useWallet.getState().gems).toBe(1000 + paid * 2);
    await act(async () => void (await result.current.doubleGems()));
    expect(useWallet.getState().gems).toBe(1000 + paid * 2);
  });

  it('shows the interstitial when leaving the third match, never during play', async () => {
    const { result } = await setup();
    for (let i = 0; i < 3; i++) {
      await endMatch(result);
      let offer: boolean | null = null;
      await act(async () => void (offer = await result.current.leave()));
      expect(offer).toBe(false);
      expect(useMonetization.getState().interstitial.shown).toBe(i === 2 ? 1 : 0);
      await act(async () => result.current.restart());
    }
  });

  it('restarts a fresh match from the end screen', async () => {
    const { result } = await setup();
    await endMatch(result);
    expect(result.current.phase).toBe('ended');
    await act(async () => result.current.restart());
    expect(result.current.phase).toBe('playing');
    expect(result.current.state.moves).toBe(DEMO.moves);
  });
});
