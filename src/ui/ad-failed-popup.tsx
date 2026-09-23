import { StyleSheet } from 'react-native';

import { copy } from '@/copy/pt-BR';
import { OutlinedText, roles } from '@/design-system';

import { PopupScreen } from './popup-screen';

/**
 * "O anúncio não carregou" (section 06): cyan "Anúncio" tab, the reward stays saved, nothing was charged;
 * TENTAR DE NOVO (green) or AGORA NÃO. Never blames the player. Used by the route and inside the match.
 */
export function AdFailedPopup({
  onRetry,
  onClose,
  busy,
}: {
  onRetry: () => void;
  onClose: () => void;
  busy?: boolean;
}) {
  return (
    <PopupScreen
      title={copy.adFailed.title}
      intent="info"
      onClose={onClose}
      primary={{ label: copy.adFailed.retry, onPress: onRetry, loading: busy }}
      secondary={{ label: copy.adFailed.later, onPress: onClose, disabled: busy }}>
      <OutlinedText variant="small" style={styles.center}>
        {copy.adFailed.body}
      </OutlinedText>
      <OutlinedText variant="caption" color={roles.ink.soft}>
        {copy.adFailed.nothingCharged}
      </OutlinedText>
    </PopupScreen>
  );
}

const styles = StyleSheet.create({
  center: { textAlign: 'center' },
});
