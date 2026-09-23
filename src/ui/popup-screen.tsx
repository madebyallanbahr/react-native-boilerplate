import { useEffect, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { ease, hubArt, motion, Popup, space, type PopupProps } from '@/design-system';
import { copy } from '@/copy/pt-BR';
import { duckMusic, playSfx } from '@/services/audio';

import { goBackOrHub } from './leave';

/**
 * A popup route: dark scrim + the Popup rising from below with the "panel" move (280 ms, one overshoot).
 * Music ducks while it is open and the popup plays the "whoosh" sound. Tapping the scrim or the X goes back.
 */
export function PopupScreen({
  onClose,
  dismissOnScrim = true,
  showClose = true,
  backdrop,
  children,
  ...popup
}: Omit<PopupProps, 'onClose'> & {
  onClose?: () => void;
  /** False when the design has no X (end of match: the exits are HUB and OUTRO JOGO). */
  showClose?: boolean;
  /** Art between the scrim and the popup, centred (end-of-match rays). */
  backdrop?: ReactNode;
  /** False for decisions that must not be lost to a stray tap (continue, end of match). */
  dismissOnScrim?: boolean;
  children: ReactNode;
}) {
  const reduced = useReducedMotion();
  const p = useSharedValue(0);
  const close = onClose ?? goBackOrHub;

  useEffect(() => {
    playSfx('whoosh');
    duckMusic(true);
    p.value = withTiming(1, {
      duration: reduced ? motion.duration.reduced : motion.duration.panel,
      easing: ease('panel'),
    });
    return () => duckMusic(false);
  }, [p, reduced]);

  const panel = useAnimatedStyle(() => ({
    opacity: Math.min(1, p.value * 2),
    transform: reduced
      ? []
      : [
          { translateY: (1 - p.value) * hubArt.panelFrom.y },
          { scale: hubArt.panelFrom.scale + (1 - hubArt.panelFrom.scale) * p.value },
        ],
  }));
  const scrim = useAnimatedStyle(() => ({ opacity: Math.min(1, p.value * 2) }));

  return (
    <View style={styles.root}>
      <Animated.View style={[StyleSheet.absoluteFill, styles.scrim, scrim]}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={dismissOnScrim ? close : undefined}
          accessibilityLabel={copy.ds.close}
        />
      </Animated.View>
      {backdrop && (
        <View style={styles.backdrop} pointerEvents="none">
          {backdrop}
        </View>
      )}
      <Animated.View style={panel}>
        <Popup {...popup} onClose={showClose ? close : undefined}>
          {children}
        </Popup>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: space.edge.screen },
  scrim: { backgroundColor: hubArt.scrim },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
