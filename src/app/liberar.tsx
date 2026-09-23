import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { gameById } from '@/cartridges/catalog';
import { copy } from '@/copy/pt-BR';
import { formatFull, GemIcon, OutlinedText } from '@/design-system';
import { unlockGameWithAd, unlockGameWithGems } from '@/economy/actions';
import { UNLOCK } from '@/economy/config';
import { PopupScreen } from '@/ui/popup-screen';
import { showToast } from '@/ui/toast';

/**
 * Locked game (section 04 "Regras"): opens for 24 hours with a rewarded ad, or for good with 800 gems.
 * Ad failure → "O anúncio não carregou"; not enough gems → "Faltam gemas".
 */
export default function Liberar() {
  const { jogo } = useLocalSearchParams<{ jogo: string }>();
  const game = gameById(jogo);
  const [busy, setBusy] = useState(false);
  if (!game) return null;

  const play = () => {
    showToast(copy.unlock.done(game.name));
    router.replace({ pathname: '/partida/[jogo]', params: { jogo: game.id } });
  };

  const withAd = async () => {
    setBusy(true);
    const r = await unlockGameWithAd(game.id);
    setBusy(false);
    if (r === 'rewarded') play();
    if (r === 'failed')
      router.replace({ pathname: '/anuncio-falhou', params: { acao: 'liberar', jogo: game.id } });
    if (r === 'capped') showToast(copy.shop.adCapped, 'info');
  };

  const withGems = () => {
    const r = unlockGameWithGems(game.id);
    if (r.ok) play();
    else router.replace({ pathname: '/gemas-insuficientes', params: { faltam: String(r.missing) } });
  };

  return (
    <PopupScreen
      title={copy.unlock.title}
      intent="info"
      primary={{ label: copy.unlock.ad, intent: 'ad', onPress: withAd, loading: busy }}
      secondary={{ label: copy.unlock.gems(formatFull(UNLOCK.gems)), intent: 'purchase', onPress: withGems }}>
      <GemIcon size="lg" />
      <OutlinedText variant="small" style={{ textAlign: 'center' }}>
        {copy.unlock.body(game.name)}
      </OutlinedText>
    </PopupScreen>
  );
}
