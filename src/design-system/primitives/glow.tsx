import { useEffect, type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { ease } from '../motion';
import { glow, motionArt } from '../tokens';

export type GlowKind = 'ready' | 'reward' | 'ad' | 'premium' | 'alert';

const alpha = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

export type GlowProps = {
  kind: GlowKind;
  radius: number;
  /** false when the piece is disabled or pressed: glow never shows there. */
  active?: boolean;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
};

/**
 * Marks what is ready to be tapped (section 02 "Brilho"). One per screen, in the piece's own colour,
 * two layers (short and strong + long and faint at 30 %), slow pulse, always behind the step.
 */
export function Glow({ kind, radius, active = true, style, children }: GlowProps) {
  const g = glow[kind];
  const reduced = useReducedMotion();
  const pulse = useSharedValue(1);

  useEffect(() => {
    if (!active || reduced) return;
    pulse.value = withRepeat(
      withTiming(motionArt.glowPulseMin, { duration: g.pulse / 2, easing: ease('inOut') }),
      -1,
      true,
    );
    return () => cancelAnimation(pulse);
  }, [active, reduced, g.pulse, pulse]);

  const halo = useAnimatedStyle(() => ({ opacity: pulse.value }));

  return (
    <View style={style}>
      {active && (
        <Animated.View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            {
              borderRadius: radius,
              boxShadow: `0 0 ${g.blur}px ${alpha(g.color, g.alpha)}, 0 0 ${g.blur * glow.farSpread}px ${alpha(g.color, glow.farAlpha)}`,
            },
            halo,
          ]}
        />
      )}
      {children}
    </View>
  );
}
