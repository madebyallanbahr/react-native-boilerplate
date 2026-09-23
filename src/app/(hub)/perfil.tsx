import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { CATALOG } from '@/cartridges/catalog';
import { copy } from '@/copy/pt-BR';
import { formatFull, ListRow, OutlinedText, Panel, roles, semantic, space } from '@/design-system';
import { gameLevel, totalWins, useProgress } from '@/state/progress';
import { HubScreen } from '@/ui/hub-screen';
import { SectionHeader } from '@/ui/section-header';

/** Profile: totals, then level and record of every game played. */
export default function Perfil() {
  const games = useProgress((s) => s.games);
  const played = Object.values(games).reduce((n, g) => n + g.played, 0);

  return (
    <HubScreen>
      <SectionHeader title={copy.profile.title} />
      <Panel material="cream" contentStyle={styles.stats}>
        <Stat label={copy.profile.wins} value={formatFull(totalWins(games))} />
        <Stat label={copy.profile.played} value={formatFull(played)} />
      </Panel>
      <View style={styles.list}>
        {CATALOG.filter((g) => games[g.id]).map((g) => {
          const lv = gameLevel(games[g.id]);
          return (
            <ListRow
              key={g.id}
              title={g.name}
              subtitle={copy.profile.gameLine(lv.level, formatFull(lv.best))}
              icon={g.icon}
              iconTone={semantic.category[g.category]}
            />
          );
        })}
        {__DEV__ && (
          <ListRow
            title={copy.dev.guide}
            subtitle={copy.dev.guideSub}
            icon="layout-dashboard"
            iconTone={roles.info}
            onPress={() => router.push('/guia')}
          />
        )}
        <ListRow
          title={copy.settings.title}
          icon="settings"
          iconTone={roles.material.wood}
          onPress={() => router.push('/ajustes')}
        />
      </View>
    </HubScreen>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <OutlinedText variant="counter" color={roles.ink.strong}>
        {value}
      </OutlinedText>
      <OutlinedText variant="micro" color={roles.ink.soft}>
        {label}
      </OutlinedText>
    </View>
  );
}

const styles = StyleSheet.create({
  stats: { flexDirection: 'row', justifyContent: 'space-around' },
  stat: { alignItems: 'center' },
  list: { gap: space.sm },
});
