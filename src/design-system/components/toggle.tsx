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
import { component, motion, pieceArt, radius, roles, space, stroke } from '../tokens';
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
  const tone = value ? roles.toggle.on : roles.toggle.off;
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
    <Glossy
      tone={roles.material.wood}
      depth="chip"
      step={component.iconBtn.step}
      radius={radius.chip}
      contentStyle={styles.row}>
      <OutlinedText variant="label" outline={roles.material.wood.s} style={styles.rowLabel}>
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
    boxShadow: pieceArt.toggle.trackInset,
  },
  knob: {
    position: 'absolute',
    left: pieceArt.toggle.knobInset,
    backgroundColor: roles.material.cream.l,
    borderWidth: stroke.border,
    borderColor: roles.material.cream.s,
    boxShadow: `0 ${space.hair}px 0 ${roles.material.cream.s}`,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: space.inset.chip[0],
    paddingLeft: pieceArt.toggle.rowPadL,
    paddingRight: pieceArt.toggle.rowPadR,
  },
  rowLabel: { fontSize: pieceArt.toggle.rowFont, textTransform: 'none' },
});
