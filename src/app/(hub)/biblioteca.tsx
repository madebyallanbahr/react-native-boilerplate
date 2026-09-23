import { useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { CATALOG, CATEGORY_NAMES } from '@/cartridges/catalog';
import { copy } from '@/copy/pt-BR';
import {
  categories,
  CategoryTile,
  GameCard,
  hubArt,
  icon,
  layout,
  space,
  type CategoryId,
} from '@/design-system';
import { HubScreen } from '@/ui/hub-screen';
import { openGame } from '@/ui/open-game';
import { SectionHeader } from '@/ui/section-header';

/**
 * Library: one flat tile per category (colour, icon, number of games) that filters the 3-column grid of
 * every game below. Flat 2D — the design's isometric showcase is intentionally not used.
 */
export default function Biblioteca() {
  const { width } = useWindowDimensions();
  const [filter, setFilter] = useState<CategoryId | null>(null);
  const cols = layout.hub.gridColumns;
  const cardW = Math.floor((width - space.edge.screen * 2 - layout.hub.cardGap * (cols - 1)) / cols);
  const list = CATALOG.filter((g) => !filter || g.category === filter);

  return (
    <HubScreen>
      <SectionHeader
        title={filter ? CATEGORY_NAMES[filter] : copy.library.title}
        trailing={copy.hub.gamesCount(list.length)}
      />
      <View style={styles.tiles}>
        {categories.map((c) => (
          <CategoryTile
            key={c}
            category={c}
            icon={icon.category[c]}
            name={CATEGORY_NAMES[c]}
            caption={copy.library.showcaseCount(CATALOG.filter((g) => g.category === c).length)}
            selected={filter === c}
            onPress={() => setFilter(filter === c ? null : c)}
          />
        ))}
      </View>
      <View style={styles.grid}>
        {list.map((g) => (
          <GameCard
            key={g.id}
            name={g.name}
            category={g.category}
            icon={g.icon}
            width={cardW}
            state={!g.playable ? 'soon' : g.isNew ? 'new' : 'default'}
            onPress={() => openGame(g)}
          />
        ))}
      </View>
    </HubScreen>
  );
}

const styles = StyleSheet.create({
  tiles: { flexDirection: 'row', gap: hubArt.categoryTile.gap },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: layout.hub.cardGap,
    rowGap: layout.hub.rowGap + space.xxs,
  },
});
