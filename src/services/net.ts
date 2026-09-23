import NetInfo from '@react-native-community/netinfo';

/**
 * Connection gate (section 04 "Conexão obrigatória"): the app does not open without network, because ads
 * are the main revenue. Check at launch within 2 s, retry 2/4/8 s on the splash, then show the gate.
 * Runs again when the app returns from the background.
 */
export const NET = { timeoutMs: 2000, retryDelaysMs: [2000, 4000, 8000] } as const;

export type NetCheck = () => Promise<boolean>;
export type Attempt = { attempt: number; total: number; nextInMs: number | null };

export const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** Resolves false if `p` fails or takes longer than `ms`. Always on the real clock. */
function withTimeout(p: Promise<boolean>, ms: number): Promise<boolean> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<boolean>((r) => {
    timer = setTimeout(() => r(false), ms);
  });
  return Promise.race([p.catch(() => false), timeout]).finally(() => clearTimeout(timer));
}

/** Tries `check` once plus one retry per delay. Resolves true as soon as one attempt succeeds. */
export async function connectWithRetry(
  check: NetCheck,
  opts: {
    delays?: readonly number[];
    timeoutMs?: number;
    wait?: (ms: number) => Promise<void>;
    onAttempt?: (a: Attempt) => void;
  } = {},
): Promise<boolean> {
  const delays = opts.delays ?? NET.retryDelaysMs;
  const wait = opts.wait ?? sleep;
  const total = delays.length + 1;
  for (let i = 0; i < total; i++) {
    const next = i < delays.length ? delays[i] : null;
    const ok = await withTimeout(check(), opts.timeoutMs ?? NET.timeoutMs);
    if (ok) return true;
    opts.onAttempt?.({ attempt: i + 1, total, nextInMs: next });
    if (next != null) await wait(next);
  }
  return false;
}

/** Dev override to exercise the gate without turning off the network. */
let override: 'online' | 'offline' | null = null;
const listeners = new Set<(online: boolean) => void>();
export function setNetOverride(mode: 'online' | 'offline' | null) {
  override = mode;
  if (mode) listeners.forEach((l) => l(mode === 'online'));
  else checkNet().then((ok) => listeners.forEach((l) => l(ok)));
}

/** Real check through NetInfo: connected and the internet is not known to be unreachable. */
export const checkNet: NetCheck = async () => {
  if (override) return override === 'online';
  const s = await NetInfo.fetch();
  return !!s.isConnected && s.isInternetReachable !== false;
};

export function onNetChange(cb: (online: boolean) => void): () => void {
  listeners.add(cb);
  const stop = NetInfo.addEventListener((st) =>
    cb(override ? override === 'online' : !!st.isConnected && st.isInternetReachable !== false),
  );
  return () => {
    listeners.delete(cb);
    stop();
  };
}
