import { router, useRootNavigationState } from 'expo-router';
import { useEffect, useState, type ReactNode } from 'react';
import { AppState, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { copy } from '@/copy/pt-BR';
import { Button, OutlinedText, ProgressBar, roles, semantic, space } from '@/design-system';
import { checkNet, connectWithRetry, NET, onNetChange, sleep } from '@/services/net';
import { useMonetization } from '@/state/monetization';

import { HubBackground } from './hub-background';
import { Mascot } from './mascot';

type Status = 'checking' | 'online' | 'offline';

/**
 * Connection gate (section 04 "Conexão obrigatória"):
 * 1. Opening: waits for the check (2 s) and retries 2/4/8 s on the splash.
 * 2. No answer: the gate — mascot, "Sem conexão", one sentence, one button. The hub does not open.
 * 3. Network drops mid-match: the match goes on; the gate appears when the player is back in the hub.
 * Checks again whenever the app returns from the background.
 */
export function NetGate({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>('checking');
  const [progress, setProgress] = useState(0);
  const [dropped, setDropped] = useState(false);
  const [busy, setBusy] = useState(false);
  // A match anywhere in the stack (even under Ajustes or "Faltam gemas") keeps playing through a drop.
  const inMatch = useRootNavigationState()?.routes?.some((r) => r.name.startsWith('partida')) ?? false;

  useEffect(() => {
    let alive = true;
    connectWithRetry(checkNet, { onAttempt: (a) => alive && setProgress(a.attempt / a.total) }).then((ok) => {
      if (!alive) return;
      setProgress(1);
      setStatus(ok ? 'online' : 'offline');
    });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    // NetInfo reports short "offline" blips (iOS does it right after launch). A drop only counts when a new
    // check, a moment later, still fails.
    let alive = true;
    const confirmDrop = () =>
      sleep(NET.retryDelaysMs[0])
        .then(checkNet)
        .then((ok) => alive && !ok && setDropped(true));
    const stop = onNetChange((online) => {
      if (!online) confirmDrop();
    });
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') checkNet().then((ok) => !ok && confirmDrop());
    });
    return () => {
      alive = false;
      stop();
      sub.remove();
    };
  }, []);

  const retry = async () => {
    setBusy(true);
    const ok = await checkNet();
    setBusy(false);
    if (ok) {
      setDropped(false);
      setStatus('online');
    }
  };

  // A drop during a match waits for the way back to the hub; the app stays mounted under the gate.
  const gate = status === 'offline' || (status === 'online' && dropped && !inMatch);
  return (
    <View style={styles.root}>
      {status === 'online' && children}
      {status === 'checking' && <Opening progress={progress} />}
      {gate && <Gate busy={busy} onRetry={retry} />}
    </View>
  );
}

function Opening({ progress }: { progress: number }) {
  return (
    <View style={[StyleSheet.absoluteFill, styles.center]}>
      <HubBackground />
      <Mascot />
      <OutlinedText variant="display" outline={roles.appDeep} step={3}>
        {copy.app.name}
      </OutlinedText>
      <View style={styles.bar}>
        <ProgressBar value={Math.max(0.15, progress)} variant="thin" />
      </View>
    </View>
  );
}

function Gate({ busy, onRetry }: { busy: boolean; onRetry: () => void }) {
  const removeAds = useMonetization((s) => s.entitlements.removeAds);
  const insets = useSafeAreaInsets();

  // Popups are native modals on iOS and draw above any JS view, this gate included: close them first.
  useEffect(() => {
    if (router.canDismiss()) router.dismissAll();
  }, []);
  return (
    <View style={[StyleSheet.absoluteFill, styles.center, { paddingBottom: insets.bottom + space.xl }]}>
      <HubBackground />
      <Mascot />
      <OutlinedText variant="title" outline={roles.appDeep} style={styles.text}>
        {copy.gate.title}
      </OutlinedText>
      <OutlinedText variant="body" color={semantic.text.onApp} style={styles.text}>
        {removeAds ? copy.gate.bodyShort : copy.gate.body}
      </OutlinedText>
      <Button label={copy.gate.retry} size="xl" loading={busy} onPress={onRetry} glow={!busy} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  center: { alignItems: 'center', justifyContent: 'center', gap: space.lg, padding: space.xl },
  bar: { alignSelf: 'stretch', marginHorizontal: space.xxl },
  text: { textAlign: 'center' },
});
