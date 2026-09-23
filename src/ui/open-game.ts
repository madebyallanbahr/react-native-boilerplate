import { router } from 'expo-router';

import type { CatalogGame } from '@/cartridges/catalog';
import { isGameUnlocked } from '@/economy/actions';

/**
 * Opening a game from any hub card: "Em breve" does nothing, a locked game opens the unlock popup
 * (ad for 24 h or 800 gems), everything else goes to the match.
 */
export async function openGame(game: CatalogGame) {
  if (!game.playable) return;
  if (game.locked && !(await isGameUnlocked(game.id))) {
    router.push({ pathname: '/liberar', params: { jogo: game.id } });
    return;
  }
  router.push({ pathname: '/partida/[jogo]', params: { jogo: game.id } });
}
