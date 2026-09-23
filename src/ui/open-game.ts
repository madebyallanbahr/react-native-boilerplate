import { router } from 'expo-router';

import type { CatalogGame } from '@/cartridges/catalog';
import { unlockGameWithAd } from '@/economy/actions';
import { isUnlocked } from '@/economy/rules';
import { useMonetization } from '@/state/monetization';

import { showToast } from './toast';

/**
 * Opening a game from any hub card: "Em breve" does nothing, a locked game asks for the ad (24 h),
 * everything else goes to the match.
 */
export async function openGame(game: CatalogGame) {
  if (!game.playable) return;
  if (game.locked && !isUnlocked(useMonetization.getState().unlocks, game.id, Date.now())) {
    const r = await unlockGameWithAd(game.id);
    if (r === 'failed') router.push('/anuncio-falhou');
    if (r !== 'rewarded') return;
    showToast(game.name);
  }
  router.push({ pathname: '/partida/[jogo]', params: { jogo: game.id } });
}
