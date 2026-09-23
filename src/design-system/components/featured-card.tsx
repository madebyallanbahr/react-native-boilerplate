import { StyleSheet, View } from 'react-native';

import { Icon, type IconName } from '../primitives/icon';
import { Glossy } from '../primitives/glossy';
import { OutlinedText } from '../primitives/outlined-text';
import { component, layout, primitives, space, surfaceArt } from '../tokens';
import { Button } from './button';
import { Tag } from './tag';

export type FeaturedCardProps = {
  title: string;
  subtitle: string;
  icon: IconName;
  cta: string;
  onPress: () => void;
};

/**
 * Hub hero, "EM DESTAQUE" (section 03): crimson body with gold edge, the game art floating on the right,
 * title, one line and the screen's single green action.
 */
export function FeaturedCard({ title, subtitle, icon, cta, onPress }: FeaturedCardProps) {
  const t = surfaceArt.hero;
  const art = layout.hub.heroHeight - 62;
  return (
    <Glossy tone={t} depth="card" step={6} radius={component.panel.r} contentStyle={styles.body}>
      <View style={[styles.art, { width: art, height: art }]}>
        <Icon name={icon} size={Math.round(art * 0.56)} outline={primitives.crimson.s} />
      </View>
      <Tag label="EM DESTAQUE" kind="featured" />
      <OutlinedText
        variant="title"
        outline={primitives.crimson.s}
        step={1}
        style={styles.title}
        numberOfLines={2}>
        {title}
      </OutlinedText>
      <OutlinedText variant="small" color={primitives.cream.l} style={styles.subtitle}>
        {subtitle}
      </OutlinedText>
      <Button label={cta} size="md" glow onPress={onPress} style={styles.cta} />
    </Glossy>
  );
}

const styles = StyleSheet.create({
  body: { padding: space.md - 2, minHeight: layout.hub.heroHeight, gap: space.xxs },
  art: {
    position: 'absolute',
    right: space.md - 2,
    top: space.md - 2,
    borderRadius: component.card.r + 2,
    borderWidth: 2,
    borderColor: surfaceArt.artWell.edge,
    backgroundColor: surfaceArt.artWell.fill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { maxWidth: component.cardWide.w, marginTop: space.xxs },
  subtitle: { maxWidth: component.cardWide.w },
  cta: { alignSelf: 'flex-start', marginTop: space.xs },
});
