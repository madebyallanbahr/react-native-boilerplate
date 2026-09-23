import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { create } from 'zustand';

import { space, Toast, type ToastKind } from '@/design-system';

type ToastState = { key: number; message: string | null; kind: ToastKind };

const useToastStore = create<ToastState>(() => ({ key: 0, message: null, kind: 'success' }));

/** Short confirmation at the top ("Compra concluída", "+50 gemas"). Never for errors that need an action. */
export function showToast(message: string, kind: ToastKind = 'success') {
  useToastStore.setState((s) => ({ key: s.key + 1, message, kind }));
}

export function ToastHost() {
  const { key, message, kind } = useToastStore();
  const insets = useSafeAreaInsets();
  if (!message) return null;
  return (
    <View pointerEvents="none" style={[styles.host, { top: insets.top + space.xs }]}>
      <Toast
        key={key}
        message={message}
        kind={kind}
        onDone={() => useToastStore.setState({ message: null })}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  host: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
});
