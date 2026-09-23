import { setTapFeedback } from '@/design-system/feedback';
import { useSettings } from '@/state/settings';

import { initAudio, playSfx, registerSounds, setBuses, unlockAudio } from './audio';
import { feedbackQueue } from './feedback-queue';
import { setHapticsEnabled } from './haptics';
import { Platform } from 'react-native';

import { onNetChange, setNetOverride } from './net';
import { SOUNDS } from './sounds';

let booted = false;

/**
 * Wires the services to the app once, at startup (root layout):
 * - every tap unlocks audio on first touch and plays `tap` (section 02: "Todo toque responde");
 * - the Ajustes toggles drive the audio buses and haptics;
 * - queued feedback leaves when the network comes back.
 */
export function bootServices() {
  if (booted) return;
  booted = true;

  // Dev only, web: `?offline=1` opens straight into the connection gate (QA of section 04).
  if (__DEV__ && Platform.OS === 'web' && /[?&]offline=1/.test(globalThis.location?.search ?? '')) {
    setNetOverride('offline');
  }

  initAudio().catch(() => {});
  registerSounds(SOUNDS);
  setTapFeedback(() => {
    unlockAudio();
    playSfx('tap');
  });

  const apply = (s: { music: boolean; sound: boolean; haptic: boolean }) => {
    setBuses({ music: s.music, sfx: s.sound });
    setHapticsEnabled(s.haptic);
  };
  apply(useSettings.getState());
  useSettings.subscribe(apply);

  onNetChange((online) => {
    if (online) feedbackQueue.flush().catch(() => {});
  });
  feedbackQueue.flush().catch(() => {});
}
