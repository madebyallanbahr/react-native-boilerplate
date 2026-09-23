import { StyleSheet, View } from 'react-native';

import { copy } from '@/copy/pt-BR';

import { Glossy } from '../primitives/glossy';
import { Icon, type IconName } from '../primitives/icon';
import { OutlinedText } from '../primitives/outlined-text';
import {
  component,
  pieceArt,
  radius,
  roles,
  semantic,
  stroke,
  surfaceArt,
  type CategoryId,
  type Trio,
} from '../tokens';
import { Tag } from './tag';
import { Tappable } from './tappable';

/**
 * new / favorite show a seal; locked (unlock with an ad) / soon show a veil. The art keeps its size.
 */
export type GameCardState = 'default' | 'new' | 'favorite' | 'locked' | 'soon';

export type GameCardProps = {
  name: string;
  category: CategoryId;
  icon: IconName;
  state?: GameCardState;
  /** Veil button text for locked cards, e.g. "▶ ASSISTIR". */
  veilLabel?: string;
  onPress?: () => void;
  width?: number;
};

/** Game card (component.card, section 05): category colour, square art, name outlined in S. */
export function GameCard({
  name,
  category,
  icon,
  state = 'default',
  veilLabel,
  onPress,
  width = component.card.w,
}: GameCardProps) {
  const c = component.card;
  const tone: Trio = state === 'soon' ? roles.soon : semantic.category[category];
  const veil = state === 'locked' || state === 'soon';
  const seal = state === 'new' ? copy.ds.sealNew : state === 'favorite' ? copy.ds.sealFavorite : null;

  return (
    <View>
      <Tappable onPress={onPress} disabled={state === 'soon'} accessibilityLabel={name} style={{ width }}>
        {(pressed) => (
          <Glossy tone={tone} depth="card" radius={c.r} pressed={pressed} contentStyle={{ padding: c.pad }}>
            <View style={[styles.art, state === 'soon' && styles.dashed]}>
              <Icon
                name={state === 'soon' ? 'circle-help' : icon}
                size={Math.round((width - c.pad * 2) * pieceArt.cardIcon)}
                outline={tone.s}
              />
            </View>
            <OutlinedText variant="caption" outline={tone.s} style={styles.name} numberOfLines={1}>
              {name}
            </OutlinedText>
            {veil && (
              <View style={[styles.veil, { top: c.pad, left: c.pad, right: c.pad, aspectRatio: 1 }]}>
                {state === 'locked' && veilLabel && (
                  <Glossy
                    tone={semantic.action.ad}
                    depth="chip"
                    radius={radius.chip}
                    contentStyle={styles.veilChip}>
                    <OutlinedText
                      variant="micro"
                      outline={semantic.action.ad.s}
                      style={styles.veilText}
                      numberOfLines={1}>
                      {veilLabel}
                    </OutlinedText>
                  </Glossy>
                )}
              </View>
            )}
          </Glossy>
        )}
      </Tappable>
      {/* The seal sits outside the clipped face. */}
      {seal && <Tag label={seal} kind={state === 'new' ? 'new' : 'favorite'} style={styles.seal} />}
    </View>
  );
}

const styles = StyleSheet.create({
  art: {
    aspectRatio: 1,
    borderRadius: component.card.artRadius,
    borderWidth: stroke.border,
    borderColor: surfaceArt.artWell.edge,
    backgroundColor: surfaceArt.artWell.fill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dashed: { borderStyle: 'dashed' },
  name: { marginTop: component.card.gap, textAlign: 'center', fontSize: component.card.nameFont + 1 },
  veil: {
    position: 'absolute',
    borderRadius: component.card.artRadius,
    backgroundColor: surfaceArt.veil,
    alignItems: 'center',
    justifyContent: 'center',
  },
  veilChip: { paddingHorizontal: pieceArt.veil.padX, paddingVertical: pieceArt.veil.padY },
  veilText: { fontSize: pieceArt.veil.font, letterSpacing: 0 },
  seal: { position: 'absolute', ...pieceArt.cardSeal },
});
