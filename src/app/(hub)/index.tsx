import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { CATALOG, CATEGORY_NAMES, featuredGame, type CatalogGame } from '@/cartridges/catalog';
import { copy } from '@/copy/pt-BR';
import {
  categories,
  Chip,
  FeaturedCard,
  GameCard,
  layout,
  OutlinedText,
  roles,
  semantic,
  space,
  type CategoryId,
  type GameCardState,
} from '@/design-system';
import { dailyStatus } from '@/economy/actions';
import { isUnlocked } from '@/economy/rules';
import { dayKey, serverNow } from '@/services/clock';
import { useMonetization } from '@/state/monetization';
import { gameLevel, useProgress } from '@/state/progress';
import { HubScreen } from '@/ui/hub-screen';
import { ResumeCard } from '@/ui/resume-card';
import { openGame } from '@/ui/open-game';
import { SectionHeader } from '@/ui/section-header';

type Filter = 'todos' | CategoryId;

/** The daily reward opens by itself once per session, when there is something to claim. */
let dailyShown = false;

/** Hub (section 03): featured card → category chips → game carousel → "Suas partidas". */
export default function Hub() {
  const [filter, setFilter] = useState<Filter>('todos');
  const games = useProgress((s) => s.games);
  const unlocks = useMonetization((s) => s.unlocks);
  // Server time (same clock as the economy): picks today's featured game and checks timed unlocks.
  const [now, setNow] = useState<number | null>(null);
  useFocusEffect(
    useCallback(() => {
      serverNow().then(setNow);
    }, []),
  );
  const featured = now == null ? null : featuredGame(dayKey(now));

  useEffect(() => {
    if (dailyShown) return;
    dailyStatus().then((s) => {
      if (s.canClaim && !dailyShown) {
        dailyShown = true;
        router.push('/diaria');
      }
    });
  }, []);

  const list = CATALOG.filter((g) => filter === 'todos' || g.category === filter);
  const recent = Object.entries(games)
    .sort(([, a], [, b]) => b.lastPlayedAt - a.lastPlayedAt)
    .map(([id, p]) => ({ game: CATALOG.find((g) => g.id === id), p }))
    .filter((x): x is { game: CatalogGame; p: (typeof games)[string] } => !!x.game);

  const stateOf = (g: CatalogGame): GameCardState => {
    if (!g.playable) return 'soon';
    if (g.locked && (now == null || !isUnlocked(unlocks, g.id, now))) return 'locked';
    return g.isNew ? 'new' : 'default';
  };

  return (
    <HubScreen>
      {featured && (
        <FeaturedCard
          title={featured.name}
          subtitle={copy.hub.featuredSubtitle}
          icon={featured.icon}
          cta={copy.hub.play}
          glow
          onPress={() => openGame(featured)}
        />
      )}

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        <Chip
          label={copy.hub.all}
          selected={filter === 'todos'}
          tone={roles.selected}
          onPress={() => setFilter('todos')}
        />
        {categories.map((c) => (
          <Chip
            key={c}
            label={CATEGORY_NAMES[c]}
            selected={filter === c}
            tone={semantic.category[c]}
            onPress={() => setFilter(c)}
          />
        ))}
      </ScrollView>

      <View>
        <SectionHeader
          title={filter === 'todos' ? copy.hub.popular : CATEGORY_NAMES[filter]}
          trailing={copy.hub.gamesCount(list.length)}
        />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.carousel}>
          {list.map((g) => (
            <GameCard
              key={g.id}
              name={g.name}
              category={g.category}
              icon={g.icon}
              state={stateOf(g)}
              veilLabel={copy.hub.watch}
              onPress={() => openGame(g)}
            />
          ))}
        </ScrollView>
      </View>

      <View>
        <SectionHeader title={copy.hub.yourMatches} />
        {recent.length === 0 ? (
          <OutlinedText variant="small" color={semantic.text.onAppSoft}>
            {copy.hub.noMatches}
          </OutlinedText>
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.carousel}>
            {recent.map(({ game, p }) => {
              const lv = gameLevel(p);
              return (
                <ResumeCard
                  key={game.id}
                  game={game}
                  level={lv.level}
                  pct={lv.pct}
                  onPress={() => openGame(game)}
                />
              );
            })}
          </ScrollView>
        )}
      </View>
    </HubScreen>
  );
}

const styles = StyleSheet.create({
  chips: { gap: layout.hub.chipGap, paddingVertical: space.xxs },
  carousel: { gap: layout.hub.cardGap, paddingTop: space.hair, paddingBottom: space.xs },
});
