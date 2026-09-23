import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Glossy } from '../primitives/glossy';
import { Icon, type IconName } from '../primitives/icon';
import { OutlinedText } from '../primitives/outlined-text';
import { component, pieceArt, roles, semantic, space, type Trio } from '../tokens';
import { Tappable } from './tappable';

export type ListRowProps = {
  title: string;
  subtitle?: string;
  icon?: IconName;
  /** Colour of the icon block (e.g. the feedback type or category). */
  iconTone?: Trio;
  trailing?: ReactNode;
  onPress?: () => void;
};

/** List row (component.listRow): cream, 44px, optional icon block on the left and a trailing slot. */
export function ListRow({ title, subtitle, icon, iconTone = roles.info, trailing, onPress }: ListRowProps) {
  const r = component.listRow;
  const body = (pressed: boolean) => (
    <Glossy tone={roles.material.cream} depth="chip" radius={r.r} pressed={pressed} contentStyle={styles.row}>
      {icon && (
        <Glossy
          tone={iconTone}
          depth="chip"
          step={0}
          radius={component.iconBtn.r - 2}
          contentStyle={styles.iconBox}>
          <Icon name={icon} size={pieceArt.listIcon.glyph} outline={iconTone.s} />
        </Glossy>
      )}
      <View style={styles.text}>
        <OutlinedText variant="small" style={{ fontSize: r.font }} numberOfLines={1}>
          {title}
        </OutlinedText>
        {subtitle && (
          <OutlinedText variant="caption" color={semantic.text.onCreamSoft} numberOfLines={1}>
            {subtitle}
          </OutlinedText>
        )}
      </View>
      {trailing}
    </Glossy>
  );

  if (!onPress) return body(false);
  return (
    <Tappable onPress={onPress} height={r.h} accessibilityLabel={title}>
      {body}
    </Tappable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: component.listRow.h,
    paddingHorizontal: component.listRow.px,
    flexDirection: 'row',
    alignItems: 'center',
    gap: component.listRow.gap,
  },
  iconBox: {
    width: pieceArt.listIcon.size,
    height: pieceArt.listIcon.size,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1, paddingVertical: space.xxs },
});
