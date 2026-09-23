---
name: cartridge
description: Create or change a game (cartridge) in the IdleForge hub — the CartridgeDefinition contract, pure game logic with tests, the board component, HUD slots, powers and economy hooks. Use when adding a new game, changing the rules of Palavras or Números, adding a power/booster, or registering a game in the hub.
---

# Building a cartridge

A cartridge only brings **rules, board, category colour and its own icons**. The HUD, booster bar, pause, popups and end of match come from `src/shell/`. See `docs/design/v2.dc.html` section 01 (layers), 05 (booster bar, boards), 07 (Palavras) and 08 (Números).

## Entry criteria (all five, or it does not ship)

1. A match takes up to 3 minutes and can be played with one hand.
2. The rules fit in one sentence, with no long tutorial.
3. Runs with the connection checked at launch, with no account and no login.
4. Has a natural paid power (hint, extra life, undo).
5. Fits the glossy look with 3D-overpaint pieces and no characters.

Not allowed: multiplayer, online ranking, long matches, a game-specific currency.

## Folder

```
src/cartridges/<id>/
  index.ts          export default definition: CartridgeDefinition
  logic.ts          pure state + reducer, no React, no RN imports
  logic.test.ts     jest tests for every rule
  Board.tsx         the board, draws state and dispatches actions
  data/             levels, word lists, seeds
```

Register it in `src/cartridges/registry.ts`. `<id>` is the pt-BR category or game slug used in `/partida/<id>`.

## Contract (`src/cartridges/types.ts`)

```ts
interface CartridgeDefinition<S, A> {
  id: string;
  name: string;                    // shown on screen ("Palavras")
  category: CategoryId;            // 'palavras' | 'numeros' | 'logica' | 'reflexo' | 'cartas'
  icon: LucideIconName;            // icon.category[category] unless the game has its own
  powers: PowerId[];               // max 4, taken from the shared POWERS library
  createGame(level: number, seed: number): S;
  reduce(state: S, action: A): S;
  applyPower(state: S, power: PowerId): S;   // returns the same state if the power had no effect
  hudSlots(state: S, ctx: HudCtx): [HudSlot, HudSlot, HudSlot];
  isOver(state: S): boolean;
  result(state: S): { points: number; stars: 0 | 1 | 2 | 3; gems: number; xp: number };
  Board: React.ComponentType<{ state: S; dispatch: (a: A) => void }>;
}
```

## HUD slots

- Always three slots. The **first slot is always the player's** (points or gems) with `ink: 'player'`.
- Labels are uppercase, 10px. The value uses `ink: 'player' | 'soft' | 'cat'`.
- The cartridge chooses only the tone (its category) and the three label/value pairs. Never a fourth slot, a loose icon or an extra bar.

## Powers

- The shared library lives in `src/cartridges/powers.ts`: revelar letra (cyan, 50), dica (gold, 120), revelar palavra (purple, 400), desfazer (cyan, 80), embaralhar (green, 100), bomba (red, 150), tempo extra (orange, 120), jogada extra (green, 40).
- Colour and icon never change between games. A new power needs a Lucide icon and an entry in the library first.
- The shell handles stock, pricing and purchase: with stock it spends one; at zero it opens the buy popup (gems or ad). A power is **never disabled**.
- The price rises by `economy.sinks.escalation` (20) for each use in the same match and resets next match. That logic belongs to `src/economy/rules.ts`, not to the cartridge.
- A move or power with no effect never costs anything. `applyPower` returns the same state object and the shell refunds.

## Board rules

- Use `component.*` sizes (`wordDiamond`, `numTile`, `tile`, `socket`). An empty cell is the shared **socket**: sunken, 6px dot, no step.
- Gestures use `react-native-gesture-handler` (Pan/Tap). Every gesture responds in under 200 ms.
- Reactions use the motion presets from the `game-feel` skill with the durations listed in the design. No new curves just because the game is different.
- Front-facing only: no isometric projection on the board.

## Order of work

1. `logic.ts` + `logic.test.ts` (run `npm test`).
2. `index.ts` with `hudSlots`, `result`, `powers`.
3. `Board.tsx`, checked in `/partida/<id>` on web and on a device.
4. Register the game, add its card to the hub data, then run the `design-reviewer` agent.
