import { LinearGradient } from 'expo-linear-gradient';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import { Icon } from '../primitives/icon';
import { OutlinedText } from '../primitives/outlined-text';
import { component, motion, primitives, progressArt, stroke, surfaceArt } from '../tokens';

export type ProgressBarProps = {
  /** 0..1 */
  value: number;
  /** Text centred on the bar, e.g. "NÍVEL 12 · 66%". Only on the `level` variant. */
  label?: string;
  /** level = gold capsule, dark inside, green fill (22px). thin = dark track, cyan fill (16px). */
  variant?: 'level' | 'thin';
  /** Star markers at these fractions (HUD goal bar); a star lights up when the fill passes it. */
  stars?: number[];
};

/**
 * Progress bar (section 05): dark capsule and a shiny fill that grows with `fill` (900 ms) after the screen settles.
 */
export function ProgressBar({ value, label, variant = 'level', stars }: ProgressBarProps) {
  const v = Math.max(0, Math.min(1, value));
  const reduced = useReducedMotion();
  const w = useSharedValue(reduced ? v : 0);

  useEffect(() => {
    w.value = reduced
      ? v
      : withDelay(
          motion.duration.panel,
          withTiming(v, { duration: motion.duration.fill, easing: Easing.bezier(0.2, 0.7, 0.3, 1) }),
        );
  }, [v, reduced, w]);

  const fill = useAnimatedStyle(() => ({ width: `${w.value * 100}%` }));

  if (variant === 'thin') {
    const m = component.progress.thin;
    return (
      <View style={[styles.thin, { height: m.h, padding: m.inner - 1 }]}>
        <Animated.View style={[styles.fill, fill]}>
          <LinearGradient
            colors={[primitives.cyan.l, component.wordDiamond.trace.color]}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
      </View>
    );
  }

  const m = component.progress;
  return (
    <View style={styles.levelWrap}>
      <View style={[styles.level, { height: m.h, padding: m.inner - 1 }]}>
        <LinearGradient colors={[primitives.gold.b, primitives.gold.s]} style={StyleSheet.absoluteFill} />
        <View style={styles.levelInner}>
          <Animated.View style={[styles.fill, fill]}>
            <LinearGradient
              colors={progressArt.fill}
              locations={progressArt.fillStops}
              style={StyleSheet.absoluteFill}
            />
          </Animated.View>
        </View>
        {label && (
          <View style={styles.center} pointerEvents="none">
            <OutlinedText variant="micro" outline={primitives.wood.s} outlineWidth={stroke.textSmall}>
              {label}
            </OutlinedText>
          </View>
        )}
      </View>
      {stars?.map((at) => (
        <View key={at} style={[styles.star, { left: `${at * 100}%` }]} pointerEvents="none">
          <Icon
            name="star"
            size={m.star * 0.62}
            outline={v >= at ? primitives.gold.s : primitives.wood.s}
            color={v >= at ? primitives.gold.l : primitives.ink.soft}
          />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  levelWrap: { justifyContent: 'center' },
  level: {
    borderRadius: component.progress.r,
    borderWidth: stroke.border,
    borderColor: primitives.gold.s,
    overflow: 'hidden',
    boxShadow: `0 3px 0 ${primitives.gold.s}`,
  },
  levelInner: {
    flex: 1,
    borderRadius: component.progress.r,
    backgroundColor: primitives.wood.s,
    overflow: 'hidden',
  },
  thin: {
    borderRadius: component.progress.r,
    backgroundColor: surfaceArt.track,
    borderWidth: stroke.border,
    borderColor: surfaceArt.trackEdge,
  },
  fill: {
    height: '100%',
    borderRadius: component.progress.r,
    overflow: 'hidden',
    boxShadow: progressArt.fillShine,
  },
  center: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  star: {
    position: 'absolute',
    marginLeft: -component.progress.star / 2,
    width: component.progress.star,
    alignItems: 'center',
  },
});
