import { LinearGradient } from 'expo-linear-gradient';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { Glossy } from '../primitives/glossy';
import { OutlinedText } from '../primitives/outlined-text';
import { component, motion, primitives, radius, space, stroke } from '../tokens';
import { Tappable } from './tappable';

export type ToggleProps = {
  value: boolean;
  onChange: (next: boolean) => void;
  small?: boolean;
  accessibilityLabel: string;
};

/** Toggle (component.toggle): green when on, gray when off, cream knob that slides in `motion.duration.knob`. */
export function Toggle({ value, onChange, small, accessibilityLabel }: ToggleProps) {
  const m = small ? component.toggle.sm : component.toggle;
  const tone = value ? primitives.green : primitives.gray;
  const reduced = useReducedMotion();
  const x = useSharedValue(value ? m.travel : 0);

  useEffect(() => {
    x.value = reduced
      ? value
        ? m.travel
        : 0
      : withTiming(value ? m.travel : 0, { duration: motion.duration.knob });
  }, [value, m.travel, reduced, x]);

  const knob = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));

  return (
    <Tappable
      onPress={() => onChange(!value)}
      width={m.w}
      height={m.h}
      accessibilityLabel={accessibilityLabel}>
      {() => (
        <View
          accessibilityRole="switch"
          accessibilityState={{ checked: value }}
          style={[styles.track, { width: m.w, height: m.h, borderColor: tone.s }]}>
          <LinearGradient colors={[tone.l, tone.b]} style={StyleSheet.absoluteFill} />
          <Animated.View
            style={[styles.knob, { width: m.knob, height: m.knob, borderRadius: m.knob / 2 }, knob]}
          />
        </View>
      )}
    </Tappable>
  );
}

/** Settings row (section 05): wood pill with the label on the left and the toggle on the right. */
export function ToggleRow({ label, ...toggle }: Omit<ToggleProps, 'accessibilityLabel'> & { label: string }) {
  return (
    <Glossy tone={primitives.wood} depth="chip" step={4} radius={radius.chip} contentStyle={styles.row}>
      <OutlinedText variant="label" outline={primitives.wood.s} style={styles.rowLabel}>
        {label}
      </OutlinedText>
      <Toggle {...toggle} accessibilityLabel={label} />
    </Glossy>
  );
}

const styles = StyleSheet.create({
  track: {
    borderRadius: component.toggle.r,
    borderWidth: stroke.border,
    overflow: 'hidden',
    justifyContent: 'center',
    boxShadow: 'inset 0 2px 0 rgba(255,255,255,.4), inset 0 -2px 0 rgba(0,0,0,.15)',
  },
  knob: {
    position: 'absolute',
    left: 2,
    backgroundColor: primitives.cream.l,
    borderWidth: stroke.border,
    borderColor: primitives.cream.s,
    boxShadow: `0 2px 0 ${primitives.cream.s}`,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: space.inset.chip[0],
    paddingLeft: space.md,
    paddingRight: space.xs,
  },
  rowLabel: { fontSize: component.button.md.font + 1, textTransform: 'none' },
});
