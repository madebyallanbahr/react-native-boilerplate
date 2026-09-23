import Constants from 'expo-constants';
import * as Device from 'expo-device';
import { Platform } from 'react-native';

/** The app version from app.json (works in Expo Go, dev builds and web). */
export const appVersion = (): string => Constants.expoConfig?.version ?? '0.0.0';

/** "Pixel 7 · Android 14" — sent with a bug report, never typed by the player (section 16). */
export function deviceLabel(): string {
  const os = Device.osName ? `${Device.osName} ${Device.osVersion ?? ''}`.trim() : Platform.OS;
  const model = Device.modelName ?? Device.brand;
  return model ? `${model} · ${os}` : os;
}
