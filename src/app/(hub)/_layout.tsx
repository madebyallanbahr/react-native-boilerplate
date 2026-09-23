import { router, Slot, usePathname, type Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { featuredGame } from '@/cartridges/catalog';
import { copy } from '@/copy/pt-BR';
import { BottomNav, hubArt, space, type NavItem } from '@/design-system';
import { dayKey, serverNow } from '@/services/clock';
import { useProgress } from '@/state/progress';
import { HubBackground } from '@/ui/hub-background';

const TABS: (NavItem & { href: Href })[] = [
  { key: 'hub', icon: 'house', label: copy.nav.hub, href: '/' },
  { key: 'biblioteca', icon: 'layout-grid', label: copy.nav.biblioteca, href: '/biblioteca' },
  { key: 'jogar', icon: 'gamepad-2', label: copy.nav.jogar, href: '/' },
  { key: 'loja', icon: 'shopping-bag', label: copy.nav.loja, href: '/loja' },
  { key: 'perfil', icon: 'user', label: copy.nav.perfil, href: '/perfil' },
];

/**
 * Hub shell (section 03): the gradient background, the current tab and the floating bottom nav.
 * The centre button resumes the last game played (or today's featured game).
 */
export default function HubLayout() {
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const lastGame = useProgress((s) => s.lastGame);
  const active = TABS.find((t) => t.href !== '/' && pathname.startsWith(String(t.href)))?.key ?? 'hub';

  const select = async (key: string) => {
    if (key === 'jogar') {
      // Same server clock as the hub's featured card.
      const id = lastGame ?? featuredGame(dayKey(await serverNow()))?.id;
      if (!id) return;
      router.push({ pathname: '/partida/[jogo]', params: { jogo: id } });
      return;
    }
    const tab = TABS.find((t) => t.key === key);
    if (tab && key !== active) router.navigate(tab.href);
  };

  return (
    <View style={styles.root}>
      <HubBackground />
      <Slot />
      <View style={[styles.nav, { bottom: insets.bottom + hubArt.navBottom }]}>
        <BottomNav items={TABS} active={active} centerKey="jogar" onSelect={select} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  nav: { position: 'absolute', left: space.edge.screen, right: space.edge.screen },
});
