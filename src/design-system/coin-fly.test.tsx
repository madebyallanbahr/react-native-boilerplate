import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import type { View } from 'react-native';

import { flyGems, useGemTarget } from './coin-fly';
import { motion, motionArt } from './tokens';

/** A stand-in for a laid-out view: measureInWindow answers with a fixed box. */
const box = (x: number, y: number, w = 20, h = 20) =>
  ({ measureInWindow: (cb: (...n: number[]) => void) => cb(x, y, w, h) }) as unknown as View;
const unmeasured = () => ({ measureInWindow: () => {} }) as unknown as View;

beforeEach(() => {
  jest.useFakeTimers();
});
afterEach(() => {
  jest.useRealTimers();
});

describe('coin fly', () => {
  it('does nothing without a wallet on screen', async () => {
    const wallet = { current: box(300, 10) };
    const { result, unmount } = await renderHook(() => useGemTarget(wallet, false));
    await act(async () => {
      void flyGems(box(100, 400));
    });
    expect(result.current).toBe(false);
    await unmount();
  });

  it('holds the focused wallet until the gem lands', async () => {
    const wallet = { current: box(300, 10) };
    const { result, unmount } = await renderHook(() => useGemTarget(wallet, true));
    await act(async () => {
      void flyGems(box(100, 400));
    });
    expect(result.current).toBe(true);
    // No host mounted: the safety timer releases the wallet.
    await act(async () => jest.advanceTimersByTime(motion.duration.coinFly + motionArt.coin.safety));
    expect(result.current).toBe(false);
    await unmount();
  });

  it('sends the gem to the most recently focused wallet only', async () => {
    const hubWallet = { current: box(20, 10) };
    const matchWallet = { current: box(300, 10) };
    const hub = await renderHook(() => useGemTarget(hubWallet, true));
    const match = await renderHook(() => useGemTarget(matchWallet, true));
    await act(async () => {
      void flyGems(box(100, 400));
    });
    expect(match.result.current).toBe(true);
    expect(hub.result.current).toBe(false);
    // The match closes: the hub wallet is the target again.
    await match.unmount();
    await act(async () => jest.runOnlyPendingTimers());
    await act(async () => {
      void flyGems(box(100, 400));
    });
    expect(hub.result.current).toBe(true);
    await act(async () => jest.runOnlyPendingTimers());
    await hub.unmount();
  });

  it('releases the wallet when the source cannot be measured', async () => {
    const wallet = { current: box(300, 10) };
    const { result, unmount } = await renderHook(() => useGemTarget(wallet, true));
    await act(async () => {
      void flyGems(unmeasured(), { delay: motion.chain.coinFly });
    });
    expect(result.current).toBe(true);
    await act(async () =>
      jest.advanceTimersByTime(motion.chain.coinFly + motion.duration.coinFly + motionArt.coin.safety),
    );
    expect(result.current).toBe(false);
    await unmount();
  });
});
