import { StyleSheet, View } from 'react-native';

import { Glass } from '../primitives/glass';
import { Glossy } from '../primitives/glossy';
import { Icon, type IconName } from '../primitives/icon';
import { component, hit, pct, pieceArt, radius, roles, space, surfaceArt } from '../tokens';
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
        const size = center ? hit.button : hit.tab;
        const iconSize = Math.round(size * pct(n.icon));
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
                  tone={center ? roles.nav.center : roles.nav.active}
                  depth="chip"
                  step={center ? component.iconBtn.step : component.chip.step}
                  radius={radius.chip}
                  pressed={pressed}
                  contentStyle={[styles.item, { width: size, height: size }]}>
                  <Icon
                    name={it.icon}
                    size={iconSize}
                    outline={center ? roles.nav.center.s : roles.nav.active.s}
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
    boxShadow: `inset 0 2px 0 ${roles.glass.shine}, ${pieceArt.navShadow}`,
  },
  item: { alignItems: 'center', justifyContent: 'center' },
});
