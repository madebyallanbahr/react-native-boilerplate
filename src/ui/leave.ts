import { router } from 'expo-router';

/** Back to where the player came from, or to the hub when the screen was opened directly (deep link, web URL). */
export function goBackOrHub() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}
