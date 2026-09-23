/**
 * Key-value storage on web: localStorage. expo-sqlite on web is alpha and needs WASM + COEP/COOP headers,
 * which the dev/preview web build does not need for anything else. Every access is guarded because
 * storage can be blocked (private mode, disabled site data).
 */
const safe = <T>(fn: () => T, fallback: T): T => {
  try {
    return fn();
  } catch {
    return fallback;
  }
};

export const kv = {
  getItem: async (key: string) => safe(() => globalThis.localStorage?.getItem(key) ?? null, null),
  setItem: async (key: string, value: string) =>
    safe(() => globalThis.localStorage?.setItem(key, value), undefined),
  removeItem: async (key: string) => safe(() => globalThis.localStorage?.removeItem(key), undefined),
};
