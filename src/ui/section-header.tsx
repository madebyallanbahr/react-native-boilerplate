import { StyleSheet, View } from 'react-native';

import { font, hubArt, OutlinedText, semantic, space } from '@/design-system';

/** Hub section title with an optional count on the right (section 03 "Populares · 8 jogos"). */
export function SectionHeader({ title, trailing }: { title: string; trailing?: string }) {
  return (
    <View style={styles.row}>
      <OutlinedText variant="title" color={semantic.text.onColor} style={styles.title}>
        {title}
      </OutlinedText>
      {trailing && (
        <OutlinedText variant="caption" color={semantic.text.onAppSoft}>
          {trailing}
        </OutlinedText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginBottom: space.xs,
  },
  title: { fontSize: hubArt.sectionTitle, lineHeight: hubArt.sectionTitle * font.lineHeight.snug },
});
