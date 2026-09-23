import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { bevel, depth, dropShadow, radius as radii, stroke, type DepthName, type Trio } from '../tokens';

export type GlossyProps = {
  tone: Trio;
  /** Step height + soft shadow, from `depth`. */
  depth?: DepthName;
  /** Overrides the step from `depth` (component tokens carry their own, e.g. booster 4). */
  step?: number;
  /** Step colour when the design uses a different tone than the border (hub hero, booster rail). */
  stepColor?: string;
  radius?: number;
  pressed?: boolean;
  /** Disabled pieces lose shine and step (state.disabled). */
  flat?: boolean;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  children?: ReactNode;
};

/**
 * The glossy surface (design section 02): vertical gradient L → B (55 %) → S, top shine,
 * bottom shade, 2px border in S, solid step under the piece and a soft drop shadow.
 * Pressed sinks by the step height and hides the step.
 */
export function Glossy({
  tone,
  depth: depthName = 'button',
  step: stepOverride,
  stepColor,
  radius = radii.button,
  pressed = false,
  flat = false,
  style,
  contentStyle,
  children,
}: GlossyProps) {
  const step = flat ? 0 : (stepOverride ?? depth[depthName].step);
  const lift = pressed || flat ? 'none' : `0 ${step}px 0 ${stepColor ?? tone.s}, ${dropShadow[depthName]}`;

  return (
    <View
      style={[
        { borderRadius: radius, boxShadow: lift, marginBottom: step },
        pressed && { transform: [{ translateY: step }] },
        style,
      ]}>
      <View style={[styles.face, { borderRadius: radius, borderColor: tone.s, borderWidth: stroke.border }]}>
        <LinearGradient
          colors={[tone.l, tone.b, tone.s]}
          locations={bevel.gradientStops}
          style={StyleSheet.absoluteFill}
        />
        {!flat && <View style={styles.shine} />}
        <View style={styles.base} />
        {/* No flexGrow here: on native (Yoga) it lets the piece grow to all the height available (popups). */}
        <View style={contentStyle}>{children}</View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  face: { overflow: 'hidden' },
  shine: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: bevel.shineHeight,
    backgroundColor: `rgba(255,255,255,${bevel.shineAlpha})`,
  },
  base: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: bevel.baseHeight,
    backgroundColor: `rgba(0,0,0,${bevel.baseAlpha})`,
  },
});
