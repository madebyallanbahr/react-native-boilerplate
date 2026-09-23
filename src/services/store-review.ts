import * as Linking from 'expo-linking';
import * as StoreReview from 'expo-store-review';
import { Platform } from 'react-native';

/**
 * A 4 or 5 rating opens the app store (section 16). The player just tapped a star, so this opens the store's
 * review page (`storeUrl()` from app.json `ios.appStoreUrl` / `android.playStoreUrl`) — Apple asks not to call
 * the native prompt from a button. The native prompt is the fallback while the store URLs are not set.
 * Resolves false when nothing could open (web, no store yet): the screen just thanks the player.
 */
export async function openStoreReview(): Promise<boolean> {
  const url = StoreReview.storeUrl();
  if (url) {
    const param = Platform.OS === 'ios' ? 'action=write-review' : 'showAllReviews=true';
    await Linking.openURL(`${url}${url.includes('?') ? '&' : '?'}${param}`);
    return true;
  }
  if (Platform.OS !== 'web' && (await StoreReview.isAvailableAsync())) {
    await StoreReview.requestReview();
    return true;
  }
  return false;
}
