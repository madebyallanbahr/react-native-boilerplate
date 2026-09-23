import { router, useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { copy } from '@/copy/pt-BR';
import {
  flyGems,
  formatFull,
  GemIcon,
  Glossy,
  hubArt,
  motion,
  OutlinedText,
  radius,
  roles,
  space,
} from '@/design-system';
import { claimDaily, dailyStatus } from '@/economy/actions';
import { DAILY } from '@/economy/config';
import { dailyReward, type DailyStatus } from '@/economy/rules';
import { haptic } from '@/services/haptics';
import { playSfx } from '@/services/audio';
import { Mascot } from '@/ui/mascot';
import { PopupScreen } from '@/ui/popup-screen';
import { showToast } from '@/ui/toast';

/**
 * Daily reward (section 03): seven days, today in gold, claimed days in green, the rest in cream; day 7
 * doubles and spans the row. The date comes from the server clock.
 */
export default function Diaria() {
  const [status, setStatus] = useState<DailyStatus | null>(null);
  const [busy, setBusy] = useState(false);
  const todayCell = useRef<View>(null);

  useFocusEffect(
    useCallback(() => {
      dailyStatus().then(setStatus);
    }, []),
  );

  const claim = async () => {
    setBusy(true);
    const gems = await claimDaily();
    setBusy(false);
    if (gems == null) return;
    playSfx('gem');
    haptic('levelup');
    showToast(copy.daily.claimed(gems));
    // Measured before the popup closes; flies once it has closed, to the hub wallet.
    await flyGems(todayCell, { delay: motion.chain.coinFly });
    router.back();
  };

  const today = status?.day ?? 1;
  const claimedUpTo = status ? (status.canClaim ? status.day - 1 : status.day) : 0;

  return (
    <PopupScreen
      title={copy.daily.title}
      intent="daily"
      primary={
        status?.canClaim
          ? { label: copy.daily.claim, onPress: claim, loading: busy, shine: true }
          : { label: copy.daily.tomorrow, intent: 'disabled', onPress: () => router.back() }
      }>
      <Mascot size={hubArt.mascot / 2} />
      <OutlinedText variant="small" style={styles.center}>
        {copy.daily.body}
      </OutlinedText>
      <View style={styles.grid}>
        {Array.from({ length: DAILY.days }, (_, i) => {
          const day = i + 1;
          const done = day <= claimedUpTo;
          const isToday = status?.canClaim && day === today;
          const tone = isToday ? roles.popupTab.reward : done ? roles.popupTab.success : roles.material.cream;
          const onColor = isToday || done;
          return (
            <Glossy
              key={day}
              tone={tone}
              depth="chip"
              radius={radius.slot}
              style={day === DAILY.days ? styles.wide : styles.cell}
              contentStyle={styles.cellBody}>
              <OutlinedText
                variant="micro"
                outline={onColor ? tone.s : undefined}
                color={onColor ? undefined : roles.ink.soft}>
                {copy.daily.day(day)}
              </OutlinedText>
              <View ref={isToday ? todayCell : undefined} collapsable={false}>
                <GemIcon size="sm" />
              </View>
              <OutlinedText
                variant="caption"
                outline={onColor ? tone.s : undefined}
                color={onColor ? undefined : roles.ink.strong}>
                {formatFull(dailyReward(day))}
              </OutlinedText>
            </Glossy>
          );
        })}
      </View>
    </PopupScreen>
  );
}

const styles = StyleSheet.create({
  center: { textAlign: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs, justifyContent: 'center' },
  cell: { width: hubArt.dailyCell },
  wide: { width: hubArt.dailyCell * 3 + space.xs * 2 },
  cellBody: { alignItems: 'center', paddingVertical: space.xxs, gap: space.hair },
});
