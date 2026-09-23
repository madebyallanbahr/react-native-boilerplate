import { createAudioPlayer, setAudioModeAsync, type AudioPlayer, type AudioSource } from 'expo-audio';
import { AppState } from 'react-native';

import { audio as audioTokens, audioArt } from '@/design-system/tokens';

/**
 * Sound (section 12). Three buses with their own toggles, one sound per event, nothing before the
 * player's first tap or in the background, music ducks −6 dB under popups and is silent during ads.
 * The effect files arrive in the game-feel phase; until then `registerSounds` has nothing and play is a no-op.
 */
export type SfxName = keyof typeof audioTokens.sfx;

const sources: Partial<Record<SfxName, AudioSource>> = {};
const players: Partial<Record<SfxName, AudioPlayer>> = {};
let music: AudioPlayer | null = null;

const state = {
  unlocked: false,
  sfxOn: true,
  musicOn: true,
  ducked: false,
  silenced: false,
  lastSfxAt: 0,
};

const duckGain = Math.pow(10, audioTokens.duck.amount / 20);

/** Registers the effects and loads their players now, so the first tap already sounds (section 12). */
export function registerSounds(map: Partial<Record<SfxName, AudioSource>>) {
  Object.assign(sources, map);
  for (const [name, src] of Object.entries(map) as [SfxName, AudioSource][]) {
    if (src && !players[name]) players[name] = createAudioPlayer(src);
  }
}

export async function initAudio() {
  await setAudioModeAsync({
    interruptionMode: 'mixWithOthers',
    playsInSilentMode: false,
    shouldPlayInBackground: false,
  });
  AppState.addEventListener('change', (s) => {
    if (s === 'active') applyMusic();
    else music?.pause();
  });
}

/** Called on the first tap: before it, nothing plays. */
export function unlockAudio() {
  if (state.unlocked) return;
  state.unlocked = true;
  applyMusic();
}

export function setBuses({ sfx, music: m }: { sfx: boolean; music: boolean }) {
  state.sfxOn = sfx;
  state.musicOn = m;
  applyMusic();
}

export function playSfx(name: SfxName) {
  if (!state.unlocked || !state.sfxOn || state.silenced) return;
  const src = sources[name];
  if (!src) return;
  // One sound per event: never two effects in the same frame.
  const now = Date.now();
  if (now - state.lastSfxAt < 16) return;
  state.lastSfxAt = now;
  const p = (players[name] ??= createAudioPlayer(src));
  p.volume = audioArt.volume.sfx;
  p.seekTo(0);
  p.play();
}

export function setMusic(src: AudioSource | null) {
  music?.remove();
  music = src ? createAudioPlayer(src) : null;
  if (music) music.loop = true;
  applyMusic();
}

/** Popups duck the music by `audio.duck.amount` (−6 dB). */
export function duckMusic(on: boolean) {
  state.ducked = on;
  applyMusic();
}

/** Ads play in silence; the music comes back at the end. */
export function silenceForAd(on: boolean) {
  state.silenced = on;
  applyMusic();
}

function applyMusic() {
  if (!music) return;
  const play = state.unlocked && state.musicOn && !state.silenced && AppState.currentState === 'active';
  music.volume = audioArt.volume.music * (state.ducked ? duckGain : 1);
  if (play) music.play();
  else music.pause();
}
