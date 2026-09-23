import * as Haptics from 'expo-haptics';

import { audio } from '@/design-system/tokens';

/** Vibration only on correct, error and level up (section 12), respecting the Vibração toggle. */
export type HapticEvent = keyof typeof audio.haptic;

let enabled = true;
export function setHapticsEnabled(on: boolean) {
  enabled = on;
}

const STYLE = {
  light: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light),
  medium: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium),
  success: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
} as const;

export function haptic(event: HapticEvent) {
  if (!enabled) return;
  STYLE[audio.haptic[event]]().catch(() => {});
}
