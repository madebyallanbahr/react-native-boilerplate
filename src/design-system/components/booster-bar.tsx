import { StyleSheet, View } from 'react-native';

import { copy } from '@/copy/pt-BR';

import { Glossy } from '../primitives/glossy';
import { Icon, type IconName } from '../primitives/icon';
import { OutlinedText } from '../primitives/outlined-text';
import { boosterArt, component, layout, opacity, roles, type Trio } from '../tokens';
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
  /** Locked until the player reaches this level: shows the lock and the level that unlocks it. */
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
  const block = locked ? roles.material.stone : slot.tone;
  return (
    <Tappable
      onPress={onPress}
      width={b.slot}
      height={b.slot}
      accessibilityLabel={locked ? copy.ds.lockedA11y(slot.name, slot.lockedUntil!) : slot.name}>
      {(pressed) => (
        <View>
          <Glossy
            tone={roles.material.cream}
            depth="chip"
            step={boosterArt.slot.step}
            stepColor={roles.rail.s}
            radius={boosterArt.slot.r}
            pressed={pressed}
            contentStyle={[styles.slot, { width: b.slot, height: b.slot }, locked && styles.dim]}>
            <Glossy
              tone={block}
              depth="chip"
              step={0}
              radius={boosterArt.block.r}
              contentStyle={[styles.block, { width: b.icon, height: b.icon }]}>
              <Icon
                name={locked ? 'lock' : slot.icon}
                size={Math.round(b.icon * boosterArt.block.icon)}
                outline={block.s}
              />
            </Glossy>
            {locked && (
              <OutlinedText variant="micro" color={roles.ink.strong}>
                {copy.ds.levelShort(slot.lockedUntil!)}
              </OutlinedText>
            )}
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

/** Booster bar (section 05): up to four slots and the settings gear on a crimson rail with a gold step. */
export function BoosterBar({
  slots,
  onUse,
  onSettings,
}: {
  slots: BoosterSlotData[];
  onUse: (id: string) => void;
  onSettings: () => void;
}) {
  const rail = boosterArt.rail;
  return (
    <Glossy
      tone={roles.rail}
      depth="panel"
      step={rail.step}
      stepColor={rail.stepColor}
      radius={rail.r}
      contentStyle={[styles.bar, { padding: rail.pad, gap: rail.gap }]}>
      <IconButton
        icon="settings"
        intent="neutral"
        size="sm"
        onPress={onSettings}
        accessibilityLabel={copy.ds.settings}
      />
      {slots.slice(0, layout.booster.slots).map((s) => (
        <BoosterSlot key={s.id} slot={s} onPress={() => onUse(s.id)} />
      ))}
    </Glossy>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  slot: { alignItems: 'center', justifyContent: 'center' },
  dim: { opacity: opacity.veil },
  block: { alignItems: 'center', justifyContent: 'center' },
  badge: {
    position: 'absolute',
    right: component.badge.offset,
    bottom: component.badge.offset + boosterArt.slot.step,
  },
});
