import { StyleSheet, View } from 'react-native';

import { Glossy } from '../primitives/glossy';
import { Icon, type IconName } from '../primitives/icon';
import { component, layout, primitives, type Trio } from '../tokens';
import { Badge } from './badge';
import { IconButton } from './icon-button';
import { Tappable } from './tappable';

export type BoosterSlotData = {
  id: string;
  icon: IconName;
  /** The power's fixed colour — the same in every game. */
  tone: Trio;
  /** Stock count; 0 shows the green "+", which opens the buy popup (a power is never disabled). */
  count: number;
  /** Locked until the player reaches this level: shows the lock and dims the slot. */
  lockedUntil?: number;
  name: string;
};

/**
 * Booster slot (component.booster): cream slot of 54px with the power's colour block (30px) and the counter
 * at the bottom-right. Locked slots stay tappable so the shell can say which level unlocks them.
 */
export function BoosterSlot({ slot, onPress }: { slot: BoosterSlotData; onPress: () => void }) {
  const b = component.booster;
  const locked = slot.lockedUntil != null;
  return (
    <Tappable onPress={onPress} width={b.slot} height={b.slot} accessibilityLabel={slot.name}>
      {(pressed) => (
        <View style={locked && styles.locked}>
          <Glossy
            tone={primitives.cream}
            depth="chip"
            step={b.step - 1}
            radius={b.r + 2}
            pressed={pressed}
            contentStyle={[styles.slot, { width: b.slot, height: b.slot }]}>
            <Glossy
              tone={slot.tone}
              depth="chip"
              step={0}
              radius={b.r - 2}
              contentStyle={[styles.block, { width: b.icon, height: b.icon }]}>
              <Icon name={slot.icon} size={Math.round(b.icon * 0.6)} outline={slot.tone.s} />
            </Glossy>
          </Glossy>
          <Badge
            count={slot.count}
            kind={locked ? 'locked' : slot.count > 0 ? 'stock' : 'empty'}
            style={styles.badge}
          />
        </View>
      )}
    </Tappable>
  );
}

/** Booster bar (section 05): up to four slots and the settings gear on a crimson rail. */
export function BoosterBar({
  slots,
  onUse,
  onSettings,
}: {
  slots: BoosterSlotData[];
  onUse: (id: string) => void;
  onSettings: () => void;
}) {
  const bar = layout.booster;
  return (
    <Glossy
      tone={primitives.crimson}
      depth="panel"
      step={6}
      radius={component.panel.r}
      contentStyle={[styles.bar, { padding: bar.pad + 2, gap: bar.gap + 2 }]}>
      <IconButton
        icon="settings"
        intent="neutral"
        size="sm"
        onPress={onSettings}
        accessibilityLabel="Ajustes"
      />
      {slots.slice(0, bar.slots).map((s) => (
        <BoosterSlot key={s.id} slot={s} onPress={() => onUse(s.id)} />
      ))}
    </Glossy>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  slot: { alignItems: 'center', justifyContent: 'center' },
  block: { alignItems: 'center', justifyContent: 'center' },
  badge: {
    position: 'absolute',
    right: component.badge.offset,
    bottom: component.badge.offset + component.booster.step,
  },
  locked: { opacity: 0.55 },
});
