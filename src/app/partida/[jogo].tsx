import { useLocalSearchParams } from 'expo-router';

import { getCartridge } from '@/cartridges/registry';
import { MatchNotFound, MatchScreen } from '@/shell/match-screen';

/** `/partida/<id>`: the shared match shell running the registered cartridge. */
export default function Partida() {
  const { jogo } = useLocalSearchParams<{ jogo: string }>();
  const def = getCartridge(jogo);
  if (!def) return <MatchNotFound gameId={jogo} />;
  // `key` gives each game a fresh controller when navigating between matches.
  return <MatchScreen key={jogo} gameId={jogo} def={def} />;
}
