import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { Glossy } from '../primitives/glossy';
import { OutlinedText } from '../primitives/outlined-text';
import { ease } from '../motion';
import { font, motion, motionArt, pieceArt, radius, semantic, type Trio } from '../tokens';

export type ToastKind = keyof typeof semantic.feedback;

/**
 * Short notice at the top (motion "toast"): drops in, holds two seconds, goes back up. Confirmation only —
 * never for errors that need an action.
 */
export function Toast({
  message,
  kind = 'success',
  onDone,
}: {
  message: string;
  kind?: ToastKind;
  onDone?: () => void;
}) {
  const tone: Trio = semantic.feedback[kind];
  const reduced = useReducedMotion();
  const p = useSharedValue(0);

  useEffect(() => {
    const total = motion.duration.toast;
    const edge = total * pieceArt.toast.edge;
    p.value = withSequence(
      withTiming(1, { duration: reduced ? motion.duration.reduced : edge, easing: ease('out') }),
      withDelay(
        total - edge * 2.5,
        withTiming(0, { duration: reduced ? motion.duration.reduced : edge * 1.5 }),
      ),
    );
    const t = setTimeout(() => onDone?.(), total);
    return () => clearTimeout(t);
  }, [message, onDone, p, reduced]);

  const s = useAnimatedStyle(() => ({
    opacity: p.value,
    transform: reduced ? [] : [{ translateY: (1 - p.value) * pieceArt.toast.lift }],
  }));

  return (
    <Animated.View style={[styles.wrap, s]} pointerEvents="none">
      <Glossy tone={tone} depth="chip" radius={radius.chip} contentStyle={styles.body}>
        <OutlinedText variant="label" outline={tone.s} style={styles.text}>
          {message}
        </OutlinedText>
      </Glossy>
    </Animated.View>
  );
}

/**
 * Floating number (motion "float"): the number gained rises 72px and fades in one second,
 * without touching the HUD. Mount it with a new `key` for every gain.
 */
export function FloatingNumber({
  value,
  kind = 'success',
  tone: toneOverride,
}: {
  value: string;
  kind?: ToastKind;
  /** A tone outside the feedback set (gems rise in gold: matchArt.gainTone). */
  tone?: Trio;
}) {
  const tone: Trio = toneOverride ?? semantic.feedback[kind];
  const reduced = useReducedMotion();
  const p = useSharedValue(0);

  useEffect(() => {
    p.value = withTiming(1, {
      duration: reduced ? motion.duration.reduced : motion.float.duration,
      easing: ease('out'),
    });
  }, [p, reduced]);

  const f = motionArt.floatFadeIn;
  const s = useAnimatedStyle(() => ({
    opacity: p.value < f ? p.value / f : 1 - (p.value - f) / (1 - f),
    transform: reduced ? [] : [{ translateY: p.value * motion.float.distance }],
  }));

  return (
    <Animated.View style={[styles.float, s]} pointerEvents="none">
      <Glossy tone={tone} depth="chip" radius={radius.chip} contentStyle={styles.floatBody}>
        <OutlinedText variant="counter" outline={tone.s} style={styles.floatText}>
          {value}
        </OutlinedText>
      </Glossy>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignSelf: 'center' },
  body: { paddingHorizontal: pieceArt.toast.padX, paddingVertical: pieceArt.toast.padY },
  text: { fontSize: font.size.small, textTransform: 'none' },
  float: { position: 'absolute', alignSelf: 'center' },
  floatBody: { paddingHorizontal: pieceArt.float.padX, paddingVertical: pieceArt.float.padY },
  floatText: { fontSize: pieceArt.float.font, lineHeight: pieceArt.float.lineHeight },
});
