import { StyleSheet, View } from 'react-native';

import { copy } from '@/copy/pt-BR';

import { Glossy } from '../primitives/glossy';
import { Icon, type IconName } from '../primitives/icon';
import { OutlinedText } from '../primitives/outlined-text';
import { component, layout, pct, pieceArt, roles, semantic, space, stroke, surfaceArt } from '../tokens';
import { Button } from './button';
import { Tag } from './tag';

export type FeaturedCardProps = {
  title: string;
  subtitle: string;
  icon: IconName;
  cta: string;
  onPress: () => void;
  /** Only when this is the one thing ready to tap on the screen (one glow per screen). */
  glow?: boolean;
};

/**
 * Hub hero, "EM DESTAQUE" (section 03): crimson body with gold edge, the game art floating on the right,
 * title, one line and a green action.
 */
export function FeaturedCard({ title, subtitle, icon, cta, onPress, glow }: FeaturedCardProps) {
  const art = pieceArt.heroArt;
  const ink = roles.rail.s;
  return (
    <Glossy
      tone={surfaceArt.hero}
      depth="card"
      step={pieceArt.heroStep}
      radius={component.panel.r}
      contentStyle={styles.body}>
      <View style={[styles.art, { width: art, height: art }]}>
        <Icon name={icon} size={Math.round(art * pct(component.iconBtn.icon))} outline={ink} />
      </View>
      <Tag label={copy.ds.featured} kind="featured" />
      <OutlinedText variant="title" outline={ink} step={1} style={styles.title} numberOfLines={2}>
        {title}
      </OutlinedText>
      <OutlinedText variant="small" color={semantic.text.onApp} style={styles.subtitle}>
        {subtitle}
      </OutlinedText>
      <Button label={cta} size="md" glow={glow} onPress={onPress} style={styles.cta} />
    </Glossy>
  );
}

const styles = StyleSheet.create({
  body: { padding: pieceArt.heroPad, minHeight: layout.hub.heroHeight, gap: space.xxs },
  art: {
    position: 'absolute',
    right: pieceArt.heroPad,
    top: pieceArt.heroPad,
    borderRadius: component.card.r,
    borderWidth: stroke.border,
    borderColor: surfaceArt.artWell.edge,
    backgroundColor: surfaceArt.artWell.fill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { maxWidth: component.cardWide.w, marginTop: space.xxs },
  subtitle: { maxWidth: component.cardWide.w },
  cta: { alignSelf: 'flex-start', marginTop: space.xs },
});
