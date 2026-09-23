import { StyleSheet, View } from 'react-native';

import { Glossy } from '../primitives/glossy';
import { OutlinedText } from '../primitives/outlined-text';
import { pieceArt, radius, roles, stroke, type Trio } from '../tokens';
import { Tappable } from './tappable';

export type SegmentOption<K extends string> = { key: K; label: string; tone: Trio };

/**
 * Segmented tabs on a popup (section 16 feedback form "BUG · JOGO · IDEIA"): equal glossy tabs; the chosen one
 * in its own colour with white outlined text, the others cream with dark ink.
 */
export function SegmentTabs<K extends string>({
  options,
  value,
  onChange,
}: {
  options: readonly SegmentOption<K>[];
  value: K;
  onChange: (key: K) => void;
}) {
  const s = pieceArt.segment;
  return (
    <View style={[styles.row, { gap: s.gap }]}>
      {options.map((o) => {
        const on = o.key === value;
        const tone = on ? o.tone : roles.material.cream;
        return (
          <Tappable
            key={o.key}
            onPress={() => onChange(o.key)}
            height={s.h}
            accessibilityLabel={o.label}
            style={styles.flex}>
            {(pressed) => (
              <Glossy
                tone={tone}
                depth="chip"
                step={s.step}
                radius={radius.slot}
                pressed={pressed}
                contentStyle={[styles.face, { height: s.h - stroke.border * 2 }]}>
                <OutlinedText
                  variant="caption"
                  outline={on ? tone.s : undefined}
                  color={on ? undefined : roles.ink.strong}
                  style={{ fontSize: s.font }}
                  numberOfLines={1}>
                  {o.label}
                </OutlinedText>
              </Glossy>
            )}
          </Tappable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignSelf: 'stretch' },
  flex: { flex: 1 },
  face: { alignItems: 'center', justifyContent: 'center' },
});
