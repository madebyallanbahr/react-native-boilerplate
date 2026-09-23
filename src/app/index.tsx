import { StyleSheet, Text, View } from 'react-native';

// Placeholder until the hub lands (plan phase 5).
export default function Index() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>IdleForge</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#1E2145' },
  text: { color: '#FFF3DA', fontSize: 26, fontWeight: '800' },
});
