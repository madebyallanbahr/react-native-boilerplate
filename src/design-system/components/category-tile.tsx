import { StyleSheet } from 'react-native';

import { Glossy } from '../primitives/glossy';
import { Icon, type IconName } from '../primitives/icon';
import { OutlinedText } from '../primitives/outlined-text';
import { component, hubArt, semantic, state, type CategoryId } from '../tokens';
import { Tappable } from './tappable';

export type CategoryTileProps = {
  category: CategoryId;
  icon: IconName;
  name: string;
  /** Second line, e.g. "5 jogos". */
  caption: string;
  selected?: boolean;
  onPress?: () => void;
};

/**
 * Category tile: a flat glossy block in the category colour with its icon, name and game count.
 * The app is flat 2D — this replaces the design's isometric showcase (section 03 "Vitrine isométrica").
 * Selected rises 2px (state.selected), like a chip.
 */
export function CategoryTile({ category, icon, name, caption, selected, onPress }: CategoryTileProps) {
  const tone = semantic.category[category];
  const t = hubArt.categoryTile;
  return (
    <Tappable onPress={onPress} accessibilityLabel={name} style={styles.flex}>
      {(pressed) => (
        <Glossy
          tone={tone}
          depth="card"
          radius={component.card.r}
          pressed={pressed}
          style={selected && !pressed && { transform: [{ translateY: state.selected.translateY }] }}
          contentStyle={[styles.body, { height: t.h, gap: t.gap / 2 }]}>
          <Icon name={icon} size={t.icon} outline={tone.s} />
          <OutlinedText variant="micro" outline={tone.s} numberOfLines={1} style={styles.name}>
            {name}
          </OutlinedText>
          <OutlinedText variant="caption" outline={tone.s} numberOfLines={1}>
            {caption}
          </OutlinedText>
        </Glossy>
      )}
    </Tappable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  body: { alignItems: 'center', justifyContent: 'center' },
  name: { letterSpacing: 0 },
});
