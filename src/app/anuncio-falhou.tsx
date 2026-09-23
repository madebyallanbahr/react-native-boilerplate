import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { copy } from '@/copy/pt-BR';
import { OutlinedText } from '@/design-system';
import { adForGems, type AdOutcome } from '@/economy/actions';
import { AD_SPOTS } from '@/economy/config';
import { showToast } from '@/ui/toast';
import { PopupScreen } from '@/ui/popup-screen';

/** Rewarded ads a popup can retry by name (`/anuncio-falhou?acao=gemas`). */
const RETRY: Record<string, { run: () => Promise<AdOutcome>; done: string }> = {
  gemas: { run: adForGems, done: copy.shop.adGems(AD_SPOTS.gemas.gems) },
};

/**
 * "O anúncio não carregou" (section 06): the reward stays saved, nothing was charged, the player can try
 * again or leave. Never blames the player.
 */
export default function AnuncioFalhou() {
  const { acao } = useLocalSearchParams<{ acao?: string }>();
  const [busy, setBusy] = useState(false);
  const retry = acao ? RETRY[acao] : undefined;

  const again = async () => {
    if (!retry) return router.back();
    setBusy(true);
    const r = await retry.run();
    setBusy(false);
    if (r === 'rewarded') {
      router.back();
      showToast(retry.done);
    }
  };

  return (
    <PopupScreen
      title={copy.adFailed.title}
      intent="info"
      primary={{ label: copy.adFailed.retry, intent: 'ad', onPress: again, loading: busy }}
      secondary={{ label: copy.adFailed.later, onPress: () => router.back() }}>
      <OutlinedText variant="small" style={{ textAlign: 'center' }}>
        {copy.adFailed.body}
      </OutlinedText>
    </PopupScreen>
  );
}
