import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { primitives, stroke } from '../tokens';

/**
 * Dark glass (section 02 "Materiais"): bars and pills over a scene — wallet, idle chips, bottom nav.
 * Gradient glass.top → glass.bottom, 2px light edge, soft inner shine at the top.
 */
export function Glass({
  radius,
  style,
  children,
}: {
  radius: number;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}) {
  return (
    <View
      style={[
        styles.box,
        { borderRadius: radius, boxShadow: `inset 0 2px 0 ${primitives.glass.shine}` },
        style,
      ]}>
      <LinearGradient
        colors={[primitives.glass.top, primitives.glass.bottom]}
        style={[StyleSheet.absoluteFill, { borderRadius: radius }]}
      />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderWidth: stroke.border, borderColor: primitives.glass.edge, overflow: 'hidden' },
});
