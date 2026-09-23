import type { SfxName } from './audio';

/**
 * Placeholder effects generated from the design's synthesis specs by `scripts/make-sfx.py` (section 12).
 * Swap the files in assets/sfx for the final audio; the names follow `audio.sfx`.
 */
export const SOUNDS: Record<SfxName, number> = {
  tap: require('@/assets/sfx/tap.wav'),
  confirm: require('@/assets/sfx/confirm.wav'),
  gem: require('@/assets/sfx/gem.wav'),
  correct: require('@/assets/sfx/correct.wav'),
  error: require('@/assets/sfx/error.wav'),
  levelup: require('@/assets/sfx/levelup.wav'),
  whoosh: require('@/assets/sfx/whoosh.wav'),
  lock: require('@/assets/sfx/lock.wav'),
};
