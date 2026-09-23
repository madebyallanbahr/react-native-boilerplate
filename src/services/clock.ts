import type { DayKey } from '@/economy/rules';

/**
 * Server time. The daily reward checks the date on the server (section 04 "O que precisa de rede") so that
 * changing the phone clock does not pay twice. Mocked with the device clock until there is a backend.
 */
export interface ClockService {
  now(): Promise<number>;
}

export const deviceClock: ClockService = { now: async () => Date.now() };

let current: ClockService = deviceClock;
export function setClockService(s: ClockService) {
  current = s;
}

export const serverNow = () => current.now();

/** Local calendar day of a timestamp, `YYYY-MM-DD`. */
export function dayKey(t: number): DayKey {
  const d = new Date(t);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export const serverToday = async () => dayKey(await serverNow());
