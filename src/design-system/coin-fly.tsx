import { useEffect, useId, useSyncExternalStore, type RefObject } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { ease } from './motion';
import { GemIcon } from './primitives/gem';
import { component, motion, motionArt } from './tokens';

/**
 * "Gema para a carteira" (motion coin, design section 17): when a reward is collected a gem leaves the place
 * that paid it and flies to the wallet, which counts and pops when the gem lands. Three pieces:
 *
 * - `useGemTarget(gemRef, focused)` in a wallet — the most recently focused wallet is where gems land (the
 *   match HUD over the hub, the tab on screen among the hub tabs);
 * - `flyGems(from)` right after the economy pays — the wallet keeps its old number while the gem flies;
 * - `<CoinFlyHost />` once at the root, above the screens.
 */

type Target = { id: string; ref: RefObject<View | null> };
type Box = { x: number; y: number; w: number; h: number };
type Flight = { key: number; target: string; at?: { x: number; y: number; dx: number; dy: number } };

let targets: Target[] = [];
let flights: Flight[] = [];
let seq = 0;
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};
const setFlights = (next: Flight[]) => {
  flights = next;
  listeners.forEach((l) => l());
};
const land = (key: number) => {
  if (flights.some((f) => f.key === key)) setFlights(flights.filter((f) => f.key !== key));
};

function measure(v: View | null | undefined, done: (b: Box | null) => void) {
  if (!v) return done(null);
  v.measureInWindow((x, y, w, h) => done(w > 0 || h > 0 ? { x, y, w, h } : null));
}

/**
 * Makes a wallet the place where gems land while `focused` (it stays the target after losing focus to a popup
 * until another wallet is focused). `gem` is the wallet's gem view. Returns true while a gem flies to it.
 */
export function useGemTarget(gem: RefObject<View | null>, focused?: boolean) {
  const id = useId();
  useEffect(() => {
    if (!focused) return;
    targets = [...targets.filter((t) => t.id !== id), { id, ref: gem }];
  }, [focused, gem, id]);
  useEffect(
    () => () => {
      targets = targets.filter((t) => t.id !== id);
    },
    [id],
  );
  return useSyncExternalStore(subscribe, () => flights.some((f) => f.target === id));
}

/**
 * Sends a gem from `from` to the wallet. Call it right after the economy pays; the wallet waits for it.
 * `delay` follows the correct-move chain (motion.chain.coinFly) when the source is still entering or a popup
 * is closing. With no wallet on screen it does nothing.
 *
 * Resolves once the source is measured (at most motion.duration.press later): a popup that closes after
 * paying awaits it before `router.back()`, since a measurement can answer a tick later (web).
 */
export function flyGems(
  from: RefObject<View | null> | View | null,
  { delay = 0 }: { delay?: number } = {},
): Promise<void> {
  const target = targets.at(-1);
  const source = () => (from && 'current' in from ? from.current : from);
  if (!target || !source()) return Promise.resolve();
  const key = ++seq;
  setFlights([...flights, { key, target: target.id }]);
  // Never keep the wallet waiting for a gem that could not fly (source gone, nothing measured).
  setTimeout(() => land(key), delay + motion.duration.coinFly + motionArt.coin.safety);

  // Measured now (a closing popup's button is gone later) and again at take-off (an entering popup moved).
  let early: Box | null = null;
  const measured = new Promise<void>((resolve) => {
    measure(source(), (b) => {
      early = b;
      resolve();
    });
    setTimeout(resolve, motion.duration.press);
  });
  setTimeout(() => {
    measure(source(), (late) => {
      const s = late ?? early;
      measure(target.ref.current, (t) => {
        if (!s || !t) return land(key);
        const x = s.x + s.w / 2;
        const y = s.y + s.h / 2;
        const at = { x, y, dx: t.x + t.w / 2 - x, dy: t.y + t.h / 2 - y };
        setFlights(flights.map((f) => (f.key === key ? { ...f, at } : f)));
      });
    });
  }, delay);
  return measured;
}

/** Renders the gems in flight. Mount once at the root, after the screens. */
export function CoinFlyHost() {
  const list = useSyncExternalStore(subscribe, () => flights);
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {list.map((f) => f.at && <FlyingGem key={f.key} id={f.key} at={f.at} />)}
    </View>
  );
}

function FlyingGem({ id, at }: { id: number; at: NonNullable<Flight['at']> }) {
  const reduced = useReducedMotion();
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  useEffect(() => {
    const c = motionArt.coin;
    const total = reduced ? motion.duration.reduced : motion.duration.coinFly;
    if (reduced) {
      opacity.value = withTiming(0, { duration: total });
    } else {
      const e = ease('coin');
      const hop = { duration: total * c.hopAt, easing: e };
      const fly = { duration: total * (1 - c.hopAt), easing: e };
      x.value = withSequence(withTiming(c.hop.x, hop), withTiming(at.dx, fly));
      y.value = withSequence(withTiming(c.hop.y, hop), withTiming(at.dy, fly));
      scale.value = withSequence(withTiming(c.scaleHop, hop), withTiming(c.scaleEnd, fly));
      opacity.value = withTiming(0, { duration: total, easing: e });
    }
    const t = setTimeout(() => land(id), total);
    return () => clearTimeout(t);
  }, [at, id, opacity, reduced, scale, x, y]);

  const s = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateX: x.value }, { translateY: y.value }, { scale: scale.value }],
  }));
  const size = component.gem[motionArt.coin.gem];
  return (
    <Animated.View style={[styles.gem, { left: at.x - size / 2, top: at.y - size / 2 }, s]}>
      <GemIcon size={motionArt.coin.gem} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  gem: { position: 'absolute' },
});
