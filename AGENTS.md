# Expo HAS CHANGED

Read the exact versioned docs at https://docs.expo.dev/versions/v57.0.0/ before writing any code.
Use the `expo-docs` agent to look up an API without filling the main context.

# IdleForge

A hub of short casual games (React Native, Expo SDK 57, expo-router, TypeScript, React Compiler).
The hub is the product; each game is a **cartridge** that ships in an update.

The design source of truth is `docs/design/v2.dc.html` (17 sections) and `docs/design/MatchHud.dc.html`.
`docs/design/theme.reference.js` is the token file from section 13. Never guess a value that the design defines.

## Three layers

1. **Hub** — defines the look: featured card, category chips, game lists, wallet, daily reward, shop, settings.
2. **Match** (`src/shell/`) — HUD, booster bar, pause and end of match. Identical in every game.
3. **Game** (`src/cartridges/<id>/`) — only the rules, the board, the category colour and its own icons.

A game never draws its own HUD, popup, button or end screen. If it needs one, the hub or the match gets it.

## Vocabulary

- On screen (player-facing copy) use only **hub**, **jogo**, **gema**.
- Team words, fine in code and docs: **cartucho** (cartridge), **partida** (match), **tabuleiro** (board), **ajuda** (power/booster).
- Say "ajuda", never "booster" or "power-up" on screen. Say "gema", never "coin" or "moeda".

UI copy is pt-BR and lives in `src/copy/pt-BR.ts`. Route segments are pt-BR too (`/loja`, `/partida/palavras`).

## Hard rules

- Components read `component.*` / `semantic.*` from `@/design-system`. No loose hex values or magic numbers in screens.
- Every surface uses the glossy recipe: vertical gradient L→B→S, top shine, bottom shade, 2px border in S, solid step and soft shadow.
- Text on colour is white with a 2px outline in that colour's S tone. Never lower text opacity over art.
- No pure black outlines, no outline thicker than 2px. The only global dark is `#141634`.
- One green (primary) action per screen. Gold is for purchases, cyan for rewarded ads, red for close/danger.
- Minimum touch target is 48×48. The main button is 52–60px tall.
- Every tap responds: it sinks 5px, plays a sound and shows the number gained.
- One glow per screen, only on something ready to be tapped.
- **Flat 2D only — no isometric.** The design's isometric parts (section 02 "Isométrico", the hub showcase, the shop shelf, section 10 iso props and the `iso` tokens) are intentionally not implemented. Use flat glossy blocks and front-facing art instead.
- Economy lives in `src/economy/rules.ts` (pure functions) and `src/state/`. Screens never compute gems.
- Ads, purchases and the network are services behind interfaces in `src/services/`. They are mocked until the production phase.

## Skills and agents

| Task | Use |
| --- | --- |
| Token, component, icon, visual primitive | skill `design-system` |
| Screen, route, popup, navigation | skill `app-screen` |
| New game or change to a game | skill `cartridge` / agent `cartridge-builder` |
| Motion, sound, haptics | skill `game-feel` |
| Design changed in Claude Design | skill `design-import` |
| Review a diff against the design rules | agent `design-reviewer` |
| How to use an Expo API in SDK 57 | agent `expo-docs` |

## Checks before calling work done

`npm run typecheck`, `npm run lint`, `npm test`. For visual work, also open `/guia` or the screen with `npx expo start --web`.
