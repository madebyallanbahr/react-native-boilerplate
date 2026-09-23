import { StyleSheet, View } from 'react-native';

import { Glass } from '../primitives/glass';
import { Glossy } from '../primitives/glossy';
import { Icon, type IconName } from '../primitives/icon';
import { component, primitives, radius, space, surfaceArt } from '../tokens';
import { Tappable } from './tappable';

export type NavItem = { key: string; icon: IconName; label: string };

export type BottomNavProps = {
  items: NavItem[];
  active: string;
  /** The raised green button in the middle (Jogar). */
  centerKey: string;
  onSelect: (key: string) => void;
};

/**
 * Bottom nav (component.nav, section 03): dark glass pill; the centre item is a big green button,
 * the active item a gold circle, idle items a soft lilac icon.
 */
export function BottomNav({ items, active, centerKey, onSelect }: BottomNavProps) {
  const n = component.nav;
  return (
    <Glass radius={radius.chip} style={styles.bar}>
      {items.map((it) => {
        const center = it.key === centerKey;
        const on = it.key === active;
        const size = center ? n.center - 4 : n.item - 8;
        const iconSize = Math.round(size * 0.52);
        return (
          <Tappable
            key={it.key}
            onPress={() => onSelect(it.key)}
            width={size}
            height={size}
            accessibilityLabel={it.label}>
            {(pressed) =>
              center || on ? (
                <Glossy
                  tone={center ? primitives.green : primitives.gold}
                  depth="chip"
                  step={center ? 4 : 3}
                  radius={radius.chip}
                  pressed={pressed}
                  contentStyle={[styles.item, { width: size, height: size }]}>
                  <Icon
                    name={it.icon}
                    size={iconSize}
                    outline={center ? primitives.green.s : primitives.gold.s}
                  />
                </Glossy>
              ) : (
                <View style={[styles.item, { width: size, height: size }]}>
                  <Icon name={it.icon} size={iconSize} color={surfaceArt.navIdle} />
                </View>
              )
            }
          </Tappable>
        );
      })}
    </Glass>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: space.inset.card,
    paddingBottom: space.inset.card + 2,
    boxShadow: `inset 0 2px 0 ${primitives.glass.shine}, 0 6px 12px rgba(0,0,0,.4)`,
  },
  item: { alignItems: 'center', justifyContent: 'center' },
});
