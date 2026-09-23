import { describe, expect, it, jest } from '@jest/globals';

import { connectWithRetry, type Attempt } from './net';

// Hoisted above the imports by babel-jest.
jest.mock('@react-native-community/netinfo', () => ({ fetch: jest.fn(), addEventListener: jest.fn() }));

const instant = () => Promise.resolve();

describe('connectWithRetry', () => {
  it('connects on the first try without waiting', async () => {
    const waits: number[] = [];
    const ok = await connectWithRetry(async () => true, { wait: async (ms) => void waits.push(ms) });
    expect(ok).toBe(true);
    expect(waits).toEqual([]);
  });

  it('retries after 2, 4 and 8 seconds, then gives up (4 attempts)', async () => {
    const attempts: Attempt[] = [];
    let calls = 0;
    const ok = await connectWithRetry(
      async () => {
        calls++;
        return false;
      },
      { wait: instant, onAttempt: (a) => attempts.push(a) },
    );
    expect(ok).toBe(false);
    expect(calls).toBe(4);
    expect(attempts.map((a) => a.nextInMs)).toEqual([2000, 4000, 8000, null]);
  });

  it('succeeds on a later retry', async () => {
    let calls = 0;
    const ok = await connectWithRetry(async () => ++calls === 3, { wait: instant });
    expect(ok).toBe(true);
    expect(calls).toBe(3);
  });

  it('treats a failing check as offline', async () => {
    const ok = await connectWithRetry(() => Promise.reject(new Error('dns')), { wait: instant, delays: [] });
    expect(ok).toBe(false);
  });
});
