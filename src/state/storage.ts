import { createJSONStorage } from 'zustand/middleware';

import { kv } from './kv';

/** Every store persists to the platform key-value store (`kv.ts` native, `kv.web.ts` web). */
export const kvStorage = createJSONStorage(() => kv);

/** Bump when a persisted shape changes, and add a `migrate` to the store. */
export const SAVE_VERSION = 1;
