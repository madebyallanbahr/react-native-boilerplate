import type { ReactNode } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { component, hubArt, space } from '@/design-system';

import { HubTopBar } from './hub-top-bar';

/** Scroll scaffold of every hub tab: safe area, top bar, 14px edges, room for the bottom nav. */
export function HubScreen({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: insets.top + hubArt.screenTop,
          paddingBottom: insets.bottom + component.nav.h + space.xl,
        },
      ]}
      showsVerticalScrollIndicator={false}>
      <HubTopBar />
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingHorizontal: space.edge.screen, gap: space.rhythm.blockToBlock },
});
