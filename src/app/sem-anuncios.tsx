import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { copy } from '@/copy/pt-BR';
import {
  component,
  flyGems,
  Glossy,
  hubArt,
  Icon,
  motion,
  OutlinedText,
  pct,
  roles,
  space,
} from '@/design-system';
import { buy } from '@/economy/actions';
import { PRODUCTS } from '@/economy/config';
import { useMonetization } from '@/state/monetization';
import { PopupScreen } from '@/ui/popup-screen';
import { showToast } from '@/ui/toast';

/** "Sem anúncios · R$ 14,90" (section 06): one-time payment, every game, 200 gems; restorable. */
export default function SemAnuncios() {
  const owned = useMonetization((s) => s.entitlements.removeAds);
  const [busy, setBusy] = useState(false);
  const icon = useRef<View>(null);
  const premium = roles.popupTab.offer;

  const purchase = async () => {
    setBusy(true);
    const r = await buy('sem_anuncios');
    setBusy(false);
    if (r === 'purchased' || r === 'owned') {
      showToast(copy.shop.thanks);
      // The bundled gems fly to the hub wallet once the popup has closed.
      if (r === 'purchased') await flyGems(icon, { delay: motion.chain.coinFly });
      router.back();
    }
    if (r === 'cancelled') showToast(copy.shop.cancelled, 'info');
    if (r === 'failed') showToast(copy.shop.failed, 'warning');
  };

  return (
    <PopupScreen
      title={copy.removeAds.title}
      intent="offer"
      primary={
        owned
          ? { label: copy.shop.owned, intent: 'disabled', onPress: () => router.back() }
          : {
              label: PRODUCTS.sem_anuncios.price,
              intent: 'premium',
              onPress: purchase,
              loading: busy,
              shine: true,
            }
      }>
      <Glossy tone={premium} depth="chip" radius={component.iconBtn.r} contentStyle={styles.icon}>
        <View ref={icon} collapsable={false}>
          <Icon
            name="infinity"
            size={Math.round(component.iconBtn.lg * pct(component.iconBtn.icon))}
            outline={premium.s}
          />
        </View>
      </Glossy>
      <View style={styles.perks}>
        {copy.removeAds.perks.map((p) => (
          <View key={p} style={styles.perk}>
            <Icon name="circle-check" size={hubArt.checkIcon} color={roles.popupTab.success.s} />
            <OutlinedText variant="small" style={styles.flex}>
              {p}
            </OutlinedText>
          </View>
        ))}
      </View>
      <OutlinedText variant="caption" color={roles.ink.soft}>
        {copy.removeAds.note}
      </OutlinedText>
    </PopupScreen>
  );
}

const styles = StyleSheet.create({
  icon: {
    width: component.iconBtn.lg,
    height: component.iconBtn.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  perks: { alignSelf: 'stretch', gap: space.xs },
  perk: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  flex: { flex: 1 },
});
