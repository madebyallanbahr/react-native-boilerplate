import { StyleSheet, View } from 'react-native';

import { Glass } from '../primitives/glass';
import { Glossy } from '../primitives/glossy';
import { OutlinedText } from '../primitives/outlined-text';
import { component, primitives, state, type Trio } from '../tokens';
import { Tappable } from './tappable';

export type ChipProps = {
  label: string;
  selected?: boolean;
  /** Colour when selected: the category trio, or gold for "Todos". */
  tone?: Trio;
  onPress?: () => void;
};

/**
 * Category / filter chip (component.chip, section 03 hub). Selected: glossy in the category colour, rises 2px
 * and keeps its step. Idle: dark glass with a light edge.
 */
export function Chip({ label, selected, tone = primitives.gold, onPress }: ChipProps) {
  return (
    <Tappable onPress={onPress} height={component.chip.h} accessibilityLabel={label}>
      {(pressed) =>
        selected ? (
          <View style={!pressed && { transform: [{ translateY: state.selected.translateY }] }}>
            <Glossy
              tone={tone}
              depth="chip"
              radius={component.chip.r}
              pressed={pressed}
              contentStyle={styles.face}>
              <OutlinedText variant="caption" outline={tone.s} style={styles.text}>
                {label}
              </OutlinedText>
            </Glossy>
          </View>
        ) : (
          <Glass radius={component.chip.r} style={[styles.face, pressed && styles.sunk]}>
            <OutlinedText variant="caption" color={primitives.white} style={styles.text}>
              {label}
            </OutlinedText>
          </Glass>
        )
      }
    </Tappable>
  );
}

const styles = StyleSheet.create({
  face: {
    height: component.chip.h,
    paddingHorizontal: component.chip.px,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sunk: { transform: [{ translateY: component.chip.step }] },
  text: { fontSize: component.chip.font, textTransform: 'uppercase' },
});
