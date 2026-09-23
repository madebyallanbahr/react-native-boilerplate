import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { gameById } from '@/cartridges/catalog';
import { Button, MatchHud, OutlinedText, semantic, space } from '@/design-system';
import { HubBackground } from '@/ui/hub-background';

/** Placeholder until the match shell lands (plan phase 6). Keeps the centre "Jogar" button navigable. */
export default function Partida() {
  const { jogo } = useLocalSearchParams<{ jogo: string }>();
  const game = gameById(jogo);
  return (
    <View style={styles.root}>
      <HubBackground />
      <MatchHud
        tone={game?.category ?? 'palavras'}
        safeTop
        topBar
        onPause={() => router.back()}
        slots={[
          { label: 'PONTOS', val: '0' },
          { label: 'META', val: '—', ink: 'cat' },
          { label: 'JOGADAS', val: '—', ink: 'cat' },
        ]}
      />
      <View style={styles.center}>
        <OutlinedText variant="title" color={semantic.text.onApp}>
          {game?.name ?? jogo}
        </OutlinedText>
        <Button label="Hub" intent="secondary" onPress={() => router.back()} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.lg },
});
