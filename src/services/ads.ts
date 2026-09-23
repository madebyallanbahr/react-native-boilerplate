import type { AdSpot } from '@/economy/config';

/**
 * Ads (section 04). Rewarded ads are always the player's choice, always cyan and always show the prize.
 * Interstitials only at the end of a match. Mocked until the production phase (AdMob through a dev build).
 */
export type RewardedResult = 'rewarded' | 'dismissed' | 'failed';

export interface AdsService {
  showRewarded(spot: AdSpot): Promise<RewardedResult>;
  showInterstitial(): Promise<'shown' | 'failed'>;
}

/** Dev knobs for the mock: make the next ad fail or be closed early. */
export const mockAdsConfig = { delayMs: 800, next: null as RewardedResult | null };

export const mockAds: AdsService = {
  async showRewarded() {
    await new Promise((r) => setTimeout(r, mockAdsConfig.delayMs));
    const r = mockAdsConfig.next ?? 'rewarded';
    mockAdsConfig.next = null;
    return r;
  },
  async showInterstitial() {
    await new Promise((r) => setTimeout(r, mockAdsConfig.delayMs));
    return 'shown';
  },
};

let current: AdsService = mockAds;
export const ads = {
  showRewarded: (spot: AdSpot) => current.showRewarded(spot),
  showInterstitial: () => current.showInterstitial(),
};
export function setAdsService(s: AdsService) {
  current = s;
}
