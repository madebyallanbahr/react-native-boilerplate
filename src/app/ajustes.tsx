import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { copy } from '@/copy/pt-BR';
import { Button, ListRow, OutlinedText, roles, space, Tappable, ToggleRow } from '@/design-system';
import { resetSave, restorePurchases } from '@/economy/actions';
import { useSettings } from '@/state/settings';
import { PopupScreen } from '@/ui/popup-screen';
import { showToast } from '@/ui/toast';

/**
 * Settings (section 06 "Ajustes"): music / effects / vibration toggles, language, support, erase save
 * (with a confirmation step) and "Restaurar compras · version".
 */
export default function Ajustes() {
  const s = useSettings();
  const [confirm, setConfirm] = useState(false);

  if (confirm) {
    return (
      <PopupScreen
        title={copy.settings.eraseSave}
        intent="warning"
        primary={{
          label: copy.settings.eraseConfirm,
          intent: 'danger',
          onPress: () => {
            resetSave();
            router.back();
          },
        }}
        secondary={{ label: copy.settings.eraseKeep, onPress: () => setConfirm(false) }}>
        <OutlinedText variant="small" style={styles.center}>
          {copy.settings.eraseBody}
        </OutlinedText>
      </PopupScreen>
    );
  }

  return (
    <PopupScreen title={copy.settings.title} intent="info">
      <View style={styles.stack}>
        <ToggleRow label={copy.settings.music} value={s.music} onChange={() => s.toggle('music')} />
        <ToggleRow label={copy.settings.sound} value={s.sound} onChange={() => s.toggle('sound')} />
        <ToggleRow label={copy.settings.haptic} value={s.haptic} onChange={() => s.toggle('haptic')} />
        <ListRow
          title={copy.settings.language}
          subtitle={copy.settings.languageValue}
          icon="languages"
          iconTone={roles.info}
        />
        <Button
          label={copy.settings.eraseSave}
          intent="danger"
          size="sm"
          fullWidth
          onPress={() => setConfirm(true)}
        />
        <Tappable
          accessibilityLabel={copy.settings.restore(copy.app.version)}
          onPress={async () => {
            await restorePurchases();
            showToast(copy.settings.restored);
          }}>
          {() => (
            <OutlinedText variant="caption" color={roles.ink.soft} style={styles.center}>
              {copy.settings.restore(copy.app.version)}
            </OutlinedText>
          )}
        </Tappable>
      </View>
    </PopupScreen>
  );
}

const styles = StyleSheet.create({
  stack: { alignSelf: 'stretch', gap: space.xs },
  center: { textAlign: 'center' },
});
