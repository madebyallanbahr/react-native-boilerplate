import { router, useIsFocused } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { copy } from '@/copy/pt-BR';
import {
  Glossy,
  hubArt,
  IconButton,
  OutlinedText,
  radius,
  roles,
  space,
  Tappable,
  Wallet,
} from '@/design-system';
import { useMonetization } from '@/state/monetization';
import { useWallet } from '@/state/wallet';

/**
 * Hub top bar (section 03): wallet with the green "+", the "SEM ADS" seal (hidden once bought) and the
 * gold settings button.
 */
export function HubTopBar() {
  const gems = useWallet((s) => s.gems);
  const removeAds = useMonetization((s) => s.entitlements.removeAds);
  const premium = roles.popupTab.offer;
  // The tab on screen is where collected gems fly to (it stays so under a popup).
  const focused = useIsFocused();
  return (
    <View style={styles.row}>
      <Wallet amount={gems} onAdd={() => router.navigate('/loja')} target={focused} />
      <View style={styles.flex} />
      {!removeAds && (
        <Tappable
          onPress={() => router.push('/sem-anuncios')}
          height={hubArt.noAdsPill.h}
          accessibilityLabel={copy.removeAds.title}>
          {(pressed) => (
            <Glossy
              tone={premium}
              depth="chip"
              radius={radius.chip}
              pressed={pressed}
              contentStyle={styles.pill}>
              <OutlinedText variant="caption" outline={premium.s}>
                {copy.hub.noAds}
              </OutlinedText>
            </Glossy>
          )}
        </Tappable>
      )}
      <IconButton
        icon="settings"
        intent="purchase"
        round
        size="sm"
        onPress={() => router.push('/ajustes')}
        accessibilityLabel={copy.ds.settings}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  flex: { flex: 1 },
  pill: { height: hubArt.noAdsPill.h, paddingHorizontal: hubArt.noAdsPill.padX, justifyContent: 'center' },
});
