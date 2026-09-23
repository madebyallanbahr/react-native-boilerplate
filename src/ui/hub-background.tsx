import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet } from 'react-native';

import { hubArt } from '@/design-system';

/** The hub's vertical gradient (section 03 phone mocks). */
export function HubBackground() {
  return (
    <LinearGradient
      colors={hubArt.background}
      locations={hubArt.backgroundStops}
      style={StyleSheet.absoluteFill}
    />
  );
}
