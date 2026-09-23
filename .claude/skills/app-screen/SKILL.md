---
name: app-screen
description: Add or change a screen, route or popup in the IdleForge expo-router app — hub tabs, modal popups, the connection gate, safe areas and wiring a screen to store state. Use when creating a page, adding navigation, changing the bottom nav, or when a screen shows gems, levels or prices.
---

# Screens and routes

Read the expo-router page for SDK 57 first (ask the `expo-docs` agent) when using an API you have not used in this repo.

## Route map

```
src/app/
  _layout.tsx            providers, fonts, splash, NetGate, root Stack
  (hub)/_layout.tsx      custom BottomNav: house · layout-grid · gamepad-2 (center, resumes last game) · shopping-bag · user
  (hub)/index.tsx        hub: featured card → category chips → game carousels → Suas partidas
  (hub)/biblioteca.tsx   flat category tiles (filter) + 3-column grid
  (hub)/loja.tsx         Sem anúncios on top, starter pack, 4 gem packs (flat cards, no iso shelf), gems for ads
  (hub)/perfil.tsx
  partida/[jogo].tsx     the match shell (src/shell/: useMatch + MatchScreen); loads the cartridge from src/cartridges/registry.ts
  diaria.tsx · sem-anuncios.tsx · ajustes.tsx · gemas-insuficientes.tsx · feedback.tsx   modal popups
  guia.tsx               dev-only design system showcase (__DEV__)
```

- Route segments are pt-BR because the player can see them.
- Leaving a screen: `goBackOrHub()` (src/ui/leave.ts), never a bare `router.back()` — a deep link has no history.
- Ad failures show `AdFailedPopup` (src/ui/ad-failed-popup.tsx) with a retry of the same action — inside the match, or the `/anuncio-falhou?acao=` route elsewhere. Never just a toast.
- In-screen popups (pause, power purchase, continue, end of match) are `PopupScreen` inside an absolute View. Decisions that must not be lost to a stray tap pass `dismissOnScrim={false}`.
- Popups are modal routes (`presentation: 'transparentModal'`) rendered with the `Popup` component: wood frame, a title tab coloured by intent, a red X outside the corner, and **one** primary button.

## Layout rules (section 05, grid)

- Screen edge 14px (`space.edge.screen`), 4-column grid, 10px gutter.
- Game card = 1.5 columns, featured card = 2.5 columns. Game lists use 3 columns with 14px between rows.
- Vertical rhythm comes from `space.rhythm`: title→body 6, body→content 16, content→rule 14, block→block 22.
- Use `useSafeAreaInsets()`. Full-screen HUD uses `max(10, insets.top)`.
- Background: `semantic` app bg (`#1E2145`) or the category scene in a match. Never plain white.

## State

- Read from the zustand stores in `src/state/` with selectors: `useWallet`, `useInventory`, `useProgress` (+ `gameLevel`, `totalWins`), `useMonetization` (entitlements, unlocks, daily, adCaps, interstitial), `useSettings`.
- Do **not** compute economy in a screen or write to those stores directly. Call an action from `src/economy/actions.ts` and show its result:
  `watchAd`, `adForGems`, `adForPower`, `buyPowerUse`, `buyPowerPack`, `takePower`, `finishMatch`, `doubleMatchGems`, `playInterstitial`, `dailyStatus`, `claimDaily`, `isGameUnlocked`, `unlockGameWithAd`, `unlockGameWithGems`, `buy`, `restorePurchases`, `resetSave`.
  Results are typed (`'rewarded' | 'dismissed' | 'failed' | 'capped'`, `{ ok, missing }`, `'purchased' | 'cancelled' | 'owned'`): every branch needs a UI state (e.g. `missing` → "Faltam gemas" popup, `failed` → "O anúncio não carregou").
- Services (`src/services/`) are mocks behind interfaces: `mockAdsConfig.next = 'failed'`, `mockIapConfig.next = 'cancelled'` and `setNetOverride('offline')` exercise the failure screens in dev.
- Persistence goes through `src/state/kv.ts` (SQLite kv-store on native) / `kv.web.ts` (localStorage on web). Never import `expo-sqlite` elsewhere: on web it needs WASM + COEP headers.
- Any gem amount shown on screen comes from `useWallet`. Prices come from `economy.prices` / `economy.sinks`.
- Copy comes from `src/copy/pt-BR.ts`, never inline strings.

## Monetization placement (section 04)

- Interstitial: only at the end of a match, max one every 3 matches or 2 minutes, X visible in 1 s. Never while playing or when opening a game. Skipped for `removeAds`.
- Rewarded ad: always cyan, always the player's choice, always shows the prize on the button (`▶ ×2 GEMAS`). Respect `economy.caps`.
- Only one real-money offer is promoted in the hub: Sem anúncios (R$ 14,90).

## Connection gate

`NetGate` wraps the app: checks at launch (2 s), retries 2/4/8 s on the splash, then shows the gate with the mascot, "Sem conexão", one sentence, and a single "TENTAR DE NOVO" button. No ads, shop or timer on the gate. A match in progress keeps going; the gate appears when the player returns to the hub.

## Checklist

1. One green action on the screen.
2. Every target ≥ 48px.
3. Loading, empty and error states use the mascot/empty illustrations, never a technical error.
4. Run `design-reviewer` on the diff.
