import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { Glossy } from '../primitives/glossy';
import { Icon } from '../primitives/icon';
import { OutlinedText } from '../primitives/outlined-text';
import { component, pieceArt, semantic, stroke } from '../tokens';

export type BadgeKind = 'stock' | 'empty' | 'locked';

/**
 * Counter badge (component.badge): blue with stock, a green "+" at zero (opens the buy popup),
 * gray with a lock when the slot is locked. Sits at the bottom-right corner of a slot (`offset` −7).
 */
export function Badge({
  count,
  kind,
  style,
}: {
  count?: number;
  kind?: BadgeKind;
  style?: StyleProp<ViewStyle>;
}) {
  const k: BadgeKind = kind ?? (count ? 'stock' : 'empty');
  const tone = semantic.counter[k];
  return (
    <View style={style} pointerEvents="none">
      <Glossy
        tone={tone}
        depth="chip"
        step={pieceArt.badge.step}
        radius={component.badge.r}
        contentStyle={styles.face}>
        {k === 'locked' ? (
          <Icon name="lock" size={component.badge.font + 1} outline={tone.s} />
        ) : (
          <OutlinedText
            variant="caption"
            outline={tone.s}
            outlineWidth={component.badge.stroke}
            style={styles.text}>
            {k === 'empty' ? '+' : String(count)}
          </OutlinedText>
        )}
      </Glossy>
    </View>
  );
}

const styles = StyleSheet.create({
  face: {
    minWidth: component.badge.minW - stroke.border * 2,
    height: component.badge.h - stroke.border * 2,
    paddingHorizontal: component.badge.px,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { fontSize: component.badge.font, lineHeight: component.badge.h - stroke.border * 3 },
});
