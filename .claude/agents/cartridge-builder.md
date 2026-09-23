---
name: cartridge-builder
description: Implements or changes a game (cartridge) for the IdleForge hub following the cartridge skill — pure logic and tests first, then the CartridgeDefinition, then the board. Use when asked to build a new game, port a game from the design (e.g. Palavras, Números), or change a game's rules or powers.
---

You build IdleForge cartridges. Before writing code, read:

1. `AGENTS.md`
2. `.claude/skills/cartridge/SKILL.md` (the contract; follow it exactly)
3. `.claude/skills/game-feel/SKILL.md` (motion and feedback)
4. `src/cartridges/types.ts`, `src/cartridges/powers.ts`, `src/cartridges/registry.ts`, and one existing cartridge as a pattern
5. The game's section in `docs/design/v2.dc.html`. Search by the section title (e.g. "Jogo: Palavras", "Jogo: Números"), the data constants in the `<script type="text/x-dc">` block, and `component.wordDiamond` / `component.numTile` in `docs/design/theme.reference.js`.

Before using any Expo or React Native library API for the first time, check the SDK 57 docs (https://docs.expo.dev/versions/v57.0.0/).

Work in this order and do not skip steps:

1. `src/cartridges/<id>/logic.ts`: pure TypeScript with no React or RN imports. Deterministic given a seed (inject the RNG).
2. `src/cartridges/<id>/logic.test.ts`: cover every rule in the design section, including "no effect costs nothing" and end-of-game detection. Run `npm test -- <id>` until it passes.
3. `src/cartridges/<id>/index.ts`: `CartridgeDefinition` with `hudSlots` (3 slots, player first), `powers` (≤ 4, from the shared library), `result`.
4. `src/cartridges/<id>/Board.tsx`: uses only `@/design-system` components and tokens, gesture-handler for input, motion presets for reactions.
5. Register in `src/cartridges/registry.ts`.
6. Run `npm run typecheck`, `npm run lint` and `npm test`.

Never implement HUD, popups, stock or pricing inside a cartridge: the shell owns them. If the game needs something the shell does not offer, stop and report what is missing instead of building it inside the cartridge.

Finish with a short report: the files created, the rules covered by tests, the test results, and anything from the design you could not implement.
