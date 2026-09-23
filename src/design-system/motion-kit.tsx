import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { formatFull } from './format';
import { ease } from './motion';
import { OutlinedText, type OutlinedTextProps } from './primitives/outlined-text';
import { motion, motionArt } from './tokens';

/**
 * The motion catalog (design section 17) as small building blocks. Every one respects reduced motion:
 * with the system preference on, the move becomes a 120 ms opacity change (motion.rules.reducedMotion).
 */

/**
 * "Entrar em cena" (pop): .86 → 1.04 → 1 with one overshoot. For new pieces, opened cells and chips.
 * `delay` builds cascades (cells: motion.board.cellStagger per letter).
 */
export function PopIn({
  delay = 0,
  duration = motion.duration.pop,
  style,
  children,
}: {
  delay?: number;
  duration?: number;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}) {
  const reduced = useReducedMotion();
  const p = useSharedValue(0);
  useEffect(() => {
    p.value = withDelay(
      delay,
      withTiming(1, { duration: reduced ? motion.duration.reduced : duration, easing: ease('overshoot') }),
    );
    return () => cancelAnimation(p);
  }, [delay, duration, p, reduced]);
  const s = useAnimatedStyle(() =>
    reduced
      ? { opacity: p.value }
      : {
          opacity: Math.min(1, p.value * 3),
          transform: [{ scale: motion.pop.from + (motion.pop.to - motion.pop.from) * p.value }],
        },
  );
  return <Animated.View style={[style, s]}>{children}</Animated.View>;
}

/** "Recusa" (shake): a 400 ms side-to-side tremor every time `trigger` changes (never on network errors). */
export function Shake({
  trigger,
  style,
  children,
}: {
  trigger: unknown;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}) {
  const reduced = useReducedMotion();
  const x = useSharedValue(0);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (reduced || trigger == null || trigger === false) return;
    // ifShake keyframes: 0, −7, 6, −4, 3, 0 (px) over motion.duration.shake.
    const step = motion.duration.shake / 5;
    const t = (to: number) => withTiming(to, { duration: step, easing: ease('inOut') });
    x.value = withSequence(t(-7), t(6), t(-4), t(3), t(0));
  }, [trigger, reduced, x]);
  const s = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  return <Animated.View style={[style, s]}>{children}</Animated.View>;
}

/**
 * The HUD number counts up to its new value instead of jumping (correct-move chain, 260 ms: "o placar
 * conta"). Runs over motion.duration.count; reduced motion jumps straight to the value.
 */
export function CountUp({ value, ...text }: { value: number } & Omit<OutlinedTextProps, 'children'>) {
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    const start = from.current;
    from.current = value;
    if (reduced || start === value) {
      const id = requestAnimationFrame(() => setShown(value));
      return () => cancelAnimationFrame(id);
    }
    const t0 = Date.now();
    let id = 0;
    const tick = () => {
      const k = Math.min(1, (Date.now() - t0) / motion.duration.count);
      setShown(Math.round(start + (value - start) * (1 - Math.pow(1 - k, 3))));
      if (k < 1) id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [value, reduced]);
  return <OutlinedText {...text}>{formatFull(shown)}</OutlinedText>;
}

/**
 * A wallet number (correct-move chain): it counts to `value` instead of jumping, and pops when gems arrive.
 * A rise first waits motion.chain.coinFly so a gem flying to the wallet (`hold`, see coin-fly.tsx) can claim
 * it; the count and the pop then start when the gem lands. Spending shows at once. Use `pulse` on an
 * `Animated.View`.
 */
export function useWalletCount(value: number, hold = false) {
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(value);
  const at = useRef(value);
  const held = useRef(false);
  const s = useSharedValue(1);
  useEffect(() => {
    if (hold) {
      held.current = true;
      return;
    }
    const start = at.current;
    if (start === value) return;
    const rise = value > start;
    const wait = rise && !held.current ? motion.chain.coinFly : 0;
    held.current = false;
    let frame = 0;
    const set = (v: number) => {
      at.current = v;
      setShown(v);
    };
    const t = setTimeout(() => {
      if (reduced) return set(value);
      if (rise) {
        s.value = withSequence(
          withTiming(motion.pop.over + 0.06, { duration: motion.duration.press, easing: ease('out') }),
          withTiming(1, { duration: motion.duration.pop, easing: ease('overshoot') }),
        );
      }
      const t0 = Date.now();
      const tick = () => {
        const k = Math.min(1, (Date.now() - t0) / motion.duration.count);
        set(Math.round(start + (value - start) * (1 - Math.pow(1 - k, 3))));
        if (k < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }, wait);
    return () => {
      clearTimeout(t);
      cancelAnimationFrame(frame);
    };
  }, [value, hold, reduced, s]);
  const pulse = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  return { shown, pulse };
}

/** Rotation that animates to `deg` (the Palavras plate spins 180° on every shuffle, 500 ms). */
export function useSpin(deg: number, duration: number) {
  const reduced = useReducedMotion();
  const r = useSharedValue(deg);
  useEffect(() => {
    r.value = reduced ? deg : withTiming(deg, { duration, easing: ease('inOut') });
  }, [deg, duration, reduced, r]);
  return useAnimatedStyle(() => ({ transform: [{ rotate: `${r.value}deg` }] }));
}

/**
 * "Brilho passando" (ifShine): a white band crosses the piece, then rests, every motion.duration.shine. Only
 * on the featured purchase or claim while it waits; place it inside a clipped face (Glossy). Idle loop: it
 * stops while pressed (`active` false) and never runs with reduced motion.
 */
export function ShineSweep({ active = true }: { active?: boolean }) {
  const reduced = useReducedMotion();
  const [w, setW] = useState(0);
  const p = useSharedValue(0);
  const on = active && !reduced && w > 0;
  useEffect(() => {
    if (!on) return;
    const { travel } = motionArt.shine;
    const period = motion.duration.shine;
    p.value = 0;
    p.value = withRepeat(
      withSequence(
        withTiming(1, { duration: period * travel, easing: ease('inOut') }),
        withDelay(period * (1 - travel), withTiming(0, { duration: 0 })),
      ),
      -1,
    );
    return () => cancelAnimation(p);
  }, [on, p]);
  const { band, from, to, color } = motionArt.shine;
  const bw = w * band;
  const s = useAnimatedStyle(() => ({ transform: [{ translateX: bw * (from + (to - from) * p.value) }] }));
  return (
    <View
      style={StyleSheet.absoluteFill}
      pointerEvents="none"
      onLayout={(e) => setW(e.nativeEvent.layout.width)}>
      {on && (
        <Animated.View style={[styles.band, { width: bw }, s]}>
          <LinearGradient
            colors={['transparent', color, 'transparent']}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  band: { position: 'absolute', top: 0, bottom: 0, left: 0 },
});
