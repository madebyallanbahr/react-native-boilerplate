import { LinearGradient } from 'expo-linear-gradient';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { ease } from '../motion';
import { Icon } from '../primitives/icon';
import { OutlinedText } from '../primitives/outlined-text';
import { component, hudArt, motion, progressArt, roles, semantic, stroke, surfaceArt } from '../tokens';

/** Fill that grows to `value` with the `fill` move (900 ms) after the screen settles (`panel`). */
function useFill(value: number): SharedValue<number> {
  const v = Math.max(0, Math.min(1, value));
  const reduced = useReducedMotion();
  const w = useSharedValue(reduced ? v : 0);
  useEffect(() => {
    w.value = reduced
      ? v
      : withDelay(
          motion.duration.panel,
          withTiming(v, { duration: motion.duration.fill, easing: ease('fill') }),
        );
  }, [v, reduced, w]);
  return w;
}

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

/** Progress bar (section 05): dark capsule and a shiny fill. */
export function ProgressBar({ value, label, variant = 'level', stars }: ProgressBarProps) {
  const w = useFill(value);
  const fill = useAnimatedStyle(() => ({ width: `${w.value * 100}%` }));
  const gold = semantic.action.purchase;
  const cyan = semantic.action.ad;

  if (variant === 'thin') {
    const m = component.progress.thin;
    return (
      <View style={[styles.thin, { height: m.h, padding: m.inner - 1 }]}>
        <Animated.View style={[styles.fill, fill]}>
          <LinearGradient
            colors={[cyan.l, component.wordDiamond.trace.color]}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
      </View>
    );
  }

  const m = component.progress;
  return (
    <View style={styles.levelWrap}>
      <View
        style={[
          styles.level,
          { height: m.h, padding: m.inner - 1, borderColor: gold.s, boxShadow: `0 3px 0 ${gold.s}` },
        ]}>
        <LinearGradient colors={[gold.b, gold.s]} style={StyleSheet.absoluteFill} />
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
            <OutlinedText variant="micro" outline={roles.material.wood.s} outlineWidth={stroke.textSmall}>
              {label}
            </OutlinedText>
          </View>
        )}
      </View>
      {stars?.map((at) => {
        const lit = value >= at;
        return (
          <View key={at} style={[styles.star, { left: `${at * 100}%` }]} pointerEvents="none">
            <Icon
              name="star"
              size={Math.round(m.star * 0.62)}
              outline={lit ? gold.s : roles.material.wood.s}
              color={lit ? gold.l : roles.ink.soft}
            />
          </View>
        );
      })}
    </View>
  );
}

/** The level bar inside the HUD top bar (MatchHud.dc.html): 14px, dark track, green fill. */
export function HudLevelBar({ value }: { value: number }) {
  const w = useFill(value);
  const fill = useAnimatedStyle(() => ({ width: `${w.value * 100}%` }));
  return (
    <View style={styles.hudTrack}>
      <Animated.View style={[styles.fill, fill]}>
        <LinearGradient
          colors={progressArt.fill}
          locations={progressArt.fillStops}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  levelWrap: { justifyContent: 'center' },
  level: {
    borderRadius: component.progress.r,
    borderWidth: stroke.border,
    overflow: 'hidden',
  },
  levelInner: {
    flex: 1,
    borderRadius: component.progress.r,
    backgroundColor: roles.material.wood.s,
    overflow: 'hidden',
  },
  thin: {
    borderRadius: component.progress.r,
    backgroundColor: surfaceArt.track,
    borderWidth: stroke.border,
    borderColor: surfaceArt.trackEdge,
  },
  hudTrack: {
    height: hudArt.level.barH,
    padding: hudArt.level.barPad,
    borderRadius: component.progress.r,
    backgroundColor: progressArt.track,
    boxShadow: progressArt.trackInset,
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
