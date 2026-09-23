---
name: game-feel
description: Add motion, sound effects, music and haptics to IdleForge the way the design specifies — the 10-move motion catalog, the correct-move chain, reduced motion, audio buses and ducking. Use when animating anything, adding feedback to a tap or a reward, adding a sound or vibration, or when something "feels flat".
---

# Game feel

Source: `docs/design/v2.dc.html` sections 12 (Som & FX) and 17 (Movimento), tokens `motion`, `audio`, `state`.
For general motion principles, the global `motion-design` skill applies. This skill wins where they differ.

## Motion catalog (Reanimated presets in `src/design-system/motion/`)

| key | name | duration | easing | when |
| --- | --- | --- | --- | --- |
| press | Afundar | 180 ms | ease-out | every tap; the step disappears and the sound plays on the same frame |
| pop | Entrar em cena | 320 ms | overshoot `(.34,1.56,.64,1)` | badge, reward, new piece: .86 → 1.04 → 1 |
| panel | Painel subir | 280 ms | `(.34,1.4,.64,1)` | popup and shop, rises from the bottom |
| float | Número flutuante | 1000 ms | ease-out | points gained, rises 72px and fades before the HUD |
| coin | Gema para a carteira | 800 ms | `(.4,0,.2,1)` | reward collected; the wallet pops when it lands |
| shake | Recusa | 400 ms | ease-in-out | invalid move, not enough gems. Never for network errors |
| toast | Aviso no topo | 2400 ms | ease-out | short confirmation: down, hold 2 s, up |
| fill | Barra enchendo | 900 ms | `(.2,.7,.3,1)` | progress and stars, after the screen settles |
| sweep | Brilho passando | 1200 ms | ease-in-out | featured purchase, repeats every 2.6 s |
| bob | Respiro | 2600 ms | ease-in-out | mascot and chest waiting, 6px loop |

Board extras: `cell` (360 ms, 45 ms stagger), `chip` (170 ms), `ring` (idle 2400 ms), `rise` (760 ms).

## Rules

- One overshoot per move, never a double bounce, no long springs, never rotate a piece.
- Response under 400 ms. Tap, select and tab changes take 90–320 ms. Only rewards take longer.
- Entrances have direction: panels rise, notices drop, gems fly to the wallet.
- Loops only while idle (bob, sweep, ring). They stop at the first touch.
- One animation per element at a time. A glow waits for the entrance to finish.
- Reduced motion (`AccessibilityInfo.isReduceMotionEnabled` / Reanimated `useReducedMotion`): everything becomes a 120 ms opacity change.
- Never animate the entrance of body text or a whole list. Never make the player wait for a reward animation.

## Correct-move chain (`useJuice().correct(...)`)

0 ms tap sinks 5px + sound → 90 ms piece pops 1.04 + float number → 260 ms HUD counts up (never jumps) → 420 ms gem flies to the wallet (800 ms) → 900 ms wallet pops. The whole chain ends under 1.8 s and the steps run in sequence, never together.

## Sound (`src/services/audio.ts`)

API: `registerSounds({ tap: require(...), … })`, `playSfx(name)`, `setMusic(source)`, `duckMusic(on)` (popups), `silenceForAd(on)` (ads), `unlockAudio()` (first tap — already wired by `bootServices()` through `setTapFeedback`). Buses follow the Ajustes toggles automatically. Volumes come from `audioArt.volume`.


- Effects: `tap`, `confirm`, `gem`, `correct`, `error`, `levelup`, `whoosh` (popup), `lock`. WAV 44.1 kHz/16-bit, loaded at startup, none longer than 400 ms.
- Music: hub (marimba/ukulele, 100 BPM, 60 s loop), calm games (70 BPM, 90 s), fast games (128 BPM, 45 s). OGG/M4A 128 kbps mono.
- Three buses (music −16, sfx −10, voice −12), each with its own toggle in Ajustes.
- Every tap has a sound. One sound per event, never two effects on the same frame.
- Music ducks −6 dB while a popup is open and recovers in 300 ms. Silent during ads.
- Nothing plays before the player's first tap or while the app is in the background. Audio from another app pauses the music but keeps the effects.

## Haptics (`src/services/haptics`)

Only on correct (light), error (medium) and level up (success). Respect the Vibração toggle.
