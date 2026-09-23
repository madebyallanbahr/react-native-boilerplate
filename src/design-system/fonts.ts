import { Baloo2_700Bold } from '@expo-google-fonts/baloo-2/700Bold';
import { Baloo2_800ExtraBold } from '@expo-google-fonts/baloo-2/800ExtraBold';
import { JetBrainsMono_500Medium } from '@expo-google-fonts/jetbrains-mono/500Medium';
import { Nunito_700Bold } from '@expo-google-fonts/nunito/700Bold';
import { Nunito_800ExtraBold } from '@expo-google-fonts/nunito/800ExtraBold';
import { Nunito_900Black } from '@expo-google-fonts/nunito/900Black';

import { font } from './tokens';

/** Font files keyed by the family names used in `font.family`, ready for `useFonts`. */
export const fontAssets = {
  [font.family.display]: Baloo2_800ExtraBold,
  [font.family.displayBold]: Baloo2_700Bold,
  [font.family.ui]: Nunito_900Black,
  [font.family.body]: Nunito_700Bold,
  [font.family.bodyStrong]: Nunito_800ExtraBold,
  [font.family.mono]: JetBrainsMono_500Medium,
};
