import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { mockAdsConfig } from '@/services/ads';
import { mockIapConfig } from '@/services/iap';
import { setNetOverride } from '@/services/net';

import { Chip } from '../components/chip';
import { space } from '../tokens';

/** Dev switches for the mocked services, to walk through the failure screens (app-screen skill). */
export function DevServices({
  Section,
}: {
  Section: (p: { title: string; children: ReactNode }) => ReactNode;
}) {
  const [, force] = useState(0);
  const flip = (fn: () => void) => {
    fn();
    force((n) => n + 1);
  };
  return (
    <Section title="Serviços simulados">
      <View style={styles.wrap}>
        <Chip
          label="Próximo anúncio falha"
          selected={mockAdsConfig.next === 'failed'}
          onPress={() => flip(() => (mockAdsConfig.next = mockAdsConfig.next === 'failed' ? null : 'failed'))}
        />
        <Chip
          label="Próxima compra cancela"
          selected={mockIapConfig.next === 'cancelled'}
          onPress={() =>
            flip(() => (mockIapConfig.next = mockIapConfig.next === 'cancelled' ? null : 'cancelled'))
          }
        />
        <Chip label="Rede: cair" onPress={() => setNetOverride('offline')} />
        <Chip label="Rede: voltar" onPress={() => setNetOverride(null)} />
      </View>
    </Section>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs },
});
