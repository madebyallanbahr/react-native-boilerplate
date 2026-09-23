import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { Glossy } from '../primitives/glossy';
import { OutlinedText } from '../primitives/outlined-text';
import { component, pieceArt, roles, semantic, space, stroke, type Trio } from '../tokens';

/**
 * Socket (component.socket): the empty cell shared by every board — sunken, with a dot in the middle that
 * tells the size of what is missing without revealing it. No step. Never dashed, never a ghost letter.
 */
export function Socket({
  size,
  radius = component.tile.r,
  style,
}: {
  size: number;
  radius?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const s = component.socket;
  const dot = Math.max(space.xxs, Math.round(size * pieceArt.tileDot));
  return (
    <View
      style={[
        styles.socket,
        {
          width: size,
          height: size,
          borderRadius: radius,
          borderColor: s.edge,
          boxShadow: `${s.inset}, ${s.lip}`,
        },
        style,
      ]}>
      <LinearGradient colors={s.fill} style={StyleSheet.absoluteFill} />
      <View style={{ width: dot, height: dot, borderRadius: dot / 2, backgroundColor: s.dot.color }} />
    </View>
  );
}

export type TileProps = {
  size: number;
  label: string;
  /** Tile colour; cream tiles use the brown ink, every other tone uses white outlined in S. */
  tone?: Trio;
  /** Font size; defaults to half the tile. */
  fontSize?: number;
  radius?: number;
  step?: number;
  style?: StyleProp<ViewStyle>;
};

/** Raised tile (component.tile): rises out of the socket with a step and the inner shine. */
export function Tile({
  size,
  label,
  tone = roles.material.cream,
  fontSize,
  radius = component.tile.r,
  step = component.numTile.cell.step,
  style,
}: TileProps) {
  const cream = tone === roles.material.cream;
  const fs = fontSize ?? Math.round(size * pieceArt.tileFont);
  return (
    <Glossy
      tone={tone}
      depth="chip"
      step={step}
      radius={radius}
      style={style}
      contentStyle={[styles.tile, { width: size, height: size }]}>
      <OutlinedText
        variant="counter"
        outline={cream ? undefined : tone.s}
        color={cream ? semantic.text.onCream : undefined}
        style={{ fontSize: fs, lineHeight: fs * 1.1 }}
        numberOfLines={1}>
        {label}
      </OutlinedText>
    </Glossy>
  );
}

const styles = StyleSheet.create({
  socket: { borderWidth: stroke.border, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  tile: { alignItems: 'center', justifyContent: 'center' },
});
