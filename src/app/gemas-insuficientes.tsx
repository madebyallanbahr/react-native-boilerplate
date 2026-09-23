import { router, useLocalSearchParams } from 'expo-router';

import { copy } from '@/copy/pt-BR';
import { GemIcon, OutlinedText } from '@/design-system';
import { PopupScreen } from '@/ui/popup-screen';

/** "Faltam gemas" (section 05 popup, warning): says how many are missing and opens the shop. */
export default function GemasInsuficientes() {
  const { faltam } = useLocalSearchParams<{ faltam?: string }>();
  const missing = Math.max(1, Number(faltam) || 1);
  return (
    <PopupScreen
      title={copy.lowGems.title}
      intent="warning"
      primary={{
        label: copy.lowGems.shop,
        intent: 'purchase',
        onPress: () => {
          router.back();
          router.navigate('/loja');
        },
      }}
      secondary={{ label: copy.lowGems.later, onPress: () => router.back() }}>
      <GemIcon size="lg" />
      <OutlinedText variant="small" style={{ textAlign: 'center' }}>
        {copy.lowGems.body(missing)}
      </OutlinedText>
    </PopupScreen>
  );
}
