import { StyleSheet, View } from 'react-native';

import type { CatalogGame } from '@/cartridges/catalog';
import { copy } from '@/copy/pt-BR';
import {
  component,
  Glossy,
  hubArt,
  Icon,
  icon,
  OutlinedText,
  ProgressBar,
  semantic,
  Tappable,
} from '@/design-system';

/** "Suas partidas" item (section 03): category card with the game's level and the bar to the next one. */
export function ResumeCard({
  game,
  level,
  pct,
  onPress,
}: {
  game: CatalogGame;
  level: number;
  pct: number;
  onPress: () => void;
}) {
  const tone = semantic.category[game.category];
  return (
    <Tappable onPress={onPress} accessibilityLabel={game.name} style={{ width: hubArt.resume.w }}>
      {(pressed) => (
        <Glossy
          tone={tone}
          depth="card"
          radius={component.card.r}
          pressed={pressed}
          contentStyle={styles.body}>
          <View style={styles.row}>
            <Icon name={game.icon} size={icon.sizes.sm} outline={tone.s} />
            <OutlinedText variant="caption" outline={tone.s} numberOfLines={1} style={styles.name}>
              {game.name}
            </OutlinedText>
          </View>
          <OutlinedText variant="micro" outline={tone.s}>
            {copy.ds.level(level)}
          </OutlinedText>
          <ProgressBar value={pct} variant="thin" />
        </Glossy>
      )}
    </Tappable>
  );
}

const styles = StyleSheet.create({
  body: { padding: hubArt.resume.pad, gap: hubArt.resume.gap },
  row: { flexDirection: 'row', alignItems: 'center', gap: hubArt.resume.iconGap },
  name: { flex: 1 },
});
