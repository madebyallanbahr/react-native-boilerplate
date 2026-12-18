import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Pad } from '@/components/pad';
import { advance, route } from '@/game/track';

export default function Index() {
  const [step, setStep] = useState(0);
  const done = step === route.length;
  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.panel}>
          <Text style={styles.brand}>ESTAÇÃO / 01</Text>
          <Text accessibilityRole="header" style={styles.heading}>
            {done ? 'Sinal enviado' : 'Siga o sinal'}
          </Text>
          <Text style={styles.copy}>
            {done
              ? 'Sequência completa.'
              : 'Toque na ordem indicada. Um erro reinicia a sequência.'}
          </Text>
          <View
            style={styles.row}
            accessible
            accessibilityLabel={route.join(', ')}
          >
            {route.map((n, i) => (
              <Text key={n} style={[styles.note, i < step && styles.hit]}>
                {n}
              </Text>
            ))}
          </View>
          <Text accessibilityLiveRegion="polite" style={styles.copy}>
            {step} de {route.length}
          </Text>
          <View style={styles.row}>
            {done ? (
              <Pad label="Repetir" onPress={() => setStep(0)} />
            ) : (
              [1, 2, 3].map((n) => (
                <Pad
                  key={n}
                  label={String(n)}
                  onPress={() => setStep((previous) => advance(previous, n))}
                />
              ))
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#101e23' },
  body: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  panel: { width: '100%', maxWidth: 420, gap: 20 },
  brand: {
    color: '#c6f97a',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 3,
  },
  heading: {
    color: '#faf8eb',
    fontSize: 42,
    fontWeight: '800',
    letterSpacing: -1,
  },
  copy: { color: '#ccdada', fontSize: 18 },
  row: { flexDirection: 'row', gap: 12, flexWrap: 'wrap' },
  note: {
    fontSize: 36,
    color: '#faf8eb',
    textAlign: 'center',
    flexGrow: 1,
    paddingVertical: 30,
    minWidth: 64,
    borderBottomWidth: 4,
    borderColor: '#53676c',
  },
  hit: { borderColor: '#c6f97a', color: '#c6f97a' },
});
