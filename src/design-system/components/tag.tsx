import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { Glossy } from '../primitives/glossy';
import { OutlinedText } from '../primitives/outlined-text';
import { component, pieceArt, roles } from '../tokens';

/** new = pink "NOVO", discount = red "−50%", favorite = gold "★", featured = gold "EM DESTAQUE". */
export type TagKind = 'new' | 'discount' | 'favorite' | 'featured';

const TONES = roles.tag;

/** Small seal (component.tag): 18px high, radius 8, tilted −4° except the "EM DESTAQUE" label. */
export function Tag({
  label,
  kind = 'new',
  style,
}: {
  label: string;
  kind?: TagKind;
  style?: StyleProp<ViewStyle>;
}) {
  const tone = TONES[kind];
  const tilt = kind === 'featured' ? 0 : component.tag.rotate;
  return (
    <View style={[{ transform: [{ rotate: `${tilt}deg` }] }, styles.self, style]} pointerEvents="none">
      <Glossy
        tone={tone}
        depth="chip"
        step={component.tag.step}
        radius={component.tag.r}
        contentStyle={styles.face}>
        <OutlinedText variant="micro" outline={tone.s} style={styles.text}>
          {label}
        </OutlinedText>
      </Glossy>
    </View>
  );
}

const styles = StyleSheet.create({
  self: { alignSelf: 'flex-start' },
  face: { height: component.tag.h, paddingHorizontal: pieceArt.tag.padX, justifyContent: 'center' },
  text: { fontSize: component.tag.font, lineHeight: pieceArt.tag.lineHeight },
});
