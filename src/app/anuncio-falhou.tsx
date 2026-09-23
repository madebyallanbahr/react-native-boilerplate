import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { copy } from '@/copy/pt-BR';
import { gameById } from '@/cartridges/catalog';
import { adForGems, unlockGameWithAd, type AdOutcome } from '@/economy/actions';
import { AD_SPOTS } from '@/economy/config';
import { showToast } from '@/ui/toast';
import { AdFailedPopup } from '@/ui/ad-failed-popup';
import { goBackOrHub } from '@/ui/leave';

/** Rewarded ads a popup can retry by name (`/anuncio-falhou?acao=gemas`). */
const RETRY: Record<string, (jogo?: string) => { run: () => Promise<AdOutcome>; done: string }> = {
  gemas: () => ({ run: adForGems, done: copy.shop.adGems(AD_SPOTS.gemas.gems) }),
  liberar: (jogo) => ({
    run: () => unlockGameWithAd(jogo ?? ''),
    done: copy.unlock.done(gameById(jogo ?? '')?.name ?? ''),
  }),
};

/** Route form of "O anúncio não carregou", for ads started outside the match (shop, locked game). */
export default function AnuncioFalhou() {
  const { acao, jogo } = useLocalSearchParams<{ acao?: string; jogo?: string }>();
  const [busy, setBusy] = useState(false);
  const retry = acao && RETRY[acao] ? RETRY[acao](jogo) : undefined;

  const again = async () => {
    if (!retry) return goBackOrHub();
    setBusy(true);
    const r = await retry.run();
    setBusy(false);
    if (r === 'rewarded') {
      goBackOrHub();
      showToast(retry.done);
    }
  };

  return <AdFailedPopup onRetry={again} onClose={goBackOrHub} busy={busy} />;
}
