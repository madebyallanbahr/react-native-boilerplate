---
name: design-system
description: Add or change a token, component, icon or visual primitive in the IdleForge glossy design system. Use when building UI, adding a reusable component, introducing a colour/size/shadow, adjusting spacing or typography, or when a screen needs a visual piece that does not exist yet.
---

# IdleForge design system

Everything visual lives in `src/design-system/` and is re-exported from `@/design-system`.
Source of truth: `docs/design/v2.dc.html` sections 02 (Fundamentos), 05 (Componentes), 09 (Iconografia), 13 (Tokens).
Raw token file from the design: `docs/design/theme.reference.js`.

## Token layers

```
tokens/theme.ts   mechanical port of docs/design/theme.reference.js, same keys and values, `as const`:
                  primitives (trios {l,b,s}, ink, app, glass, overlay) → semantic (action, category, surface,
                  feedback, counter, tile, numTile, text) → component (button.lg.h, booster.slot, popup.r …),
                  plus stroke, radius, depth, bevel, space, hit, font, motion, icon, layout, state, texture,
                  glow, iso, opacity, border, audio, economy
tokens/extra.ts   values the design draws in markup but theme.js lacks, each with its design section:
                  roles (UI roles with no semantic key: popupTab, tag, material, toggle, nav, rail, ink…),
                  hudArt, popupArt, boosterArt, pieceArt (markup measures), gemArt, progressArt,
                  surfaceArt, dropShadow, motionArt
tokens/index.ts   types: Trio, TrioName, CategoryId, ActionIntent, DepthName
```

- A component reads the **highest** layer that fits: `component` → `semantic` / `roles` → never `primitives`.
  Only `tokens/` and the material primitive `Glass` read `primitives`.
- Percent tokens (`component.iconBtn.icon = '56%'`) are read with `pct()`. Easings come from `ease('fill')` in
  `src/design-system/motion.ts`, which converts `motion.easing.*` to Reanimated.
- Player-facing strings (labels, a11y labels, seals) come from `@/copy/pt-BR` (`copy.ds.*`), never inline.
- Never write a hex or a raw number in a component or screen. If the value is missing, add it to `extra.ts` with the design section in a comment. Change `theme.ts` only through the `design-import` skill.

## Primitives (`src/design-system/primitives/`)

`Glossy` (surface + step, `pressed`, `flat`), `OutlinedText` (variants display/title/counter/label/body/small/caption/micro, `outline`, `step`), `Icon` (Lucide map, `outline` for on-colour), `GemIcon` (xs/sm/md/lg), `Texture` (paper/wood/stone), `Glow` (ready/reward/ad/premium/alert). `formatCompact` / `formatFull` for numbers.

Step and soft shadow use RN `boxShadow` strings (New Architecture); the gradient uses `expo-linear-gradient`.

Native gotchas (verified on iPhone):
- Never put `flex: 1` / `flexGrow` on the inside of a self-sized piece (e.g. Glossy's content). In Yoga, unlike CSS, a growing child inside a parent limited by the available height (a centred popup, a horizontal ScrollView) grows to that whole height. Only grow along a row, or inside a parent with a fixed size.
- Web screenshots do not prove native layout: check popups and horizontal lists on a device.

Web gotchas (verified in `/guia`):
- A bare `<Svg>` is not positioned on web, so an absolute sibling (a gradient fill) paints over it. Wrap every react-native-svg drawing in a `View` (as `Icon` and `GemIcon` do).
- SVG gradient/pattern ids are document-global on web: build them with `useId()`.
- In style arrays, `padding` after `paddingTop` overrides it. Put the shorthand first.

Components (`src/design-system/components/`): `Tappable` (48px hit area + tap sound via `setTapFeedback`), `Button`, `IconButton`, `Chip`, `Badge`, `Tag`, `Toggle`/`ToggleRow`, `ProgressBar`, `Field`, `ListRow`, `Wallet`, `Panel`, `Popup` (one `primary` + optional `secondary`, stacked), `GameCard`, `CategoryTile`, `FeaturedCard`, `MatchHud`, `BoosterBar`/`BoosterSlot`, `Socket`/`Tile`, `BottomNav`, `Toast`, `FloatingNumber`. The dev showcase is `src/design-system/showcase/components-showcase.tsx`, mounted in `/guia`.

Tests import `describe/it/expect` from `@jest/globals` (TypeScript 6 does not load global test types).
- A new colour is always a **trio** `{ l, b, s }`. L is the gradient top, B sits at 55 %, S closes the gradient and is the border, step and text outline.

## The glossy recipe (every surface)

`Glossy` implements `glossy()` from the reference file:

1. `LinearGradient` 180°, `[L, B, S]` at `[0, .55, 1]`
2. top shine, 3px, white at 50 %
3. bottom shade, 3px, black at 15 %
4. 2px border in S
5. solid step under the piece (`depth.*.step`: chip 3, button/card 5, panel/popup 8) plus soft shadow `0 8 10 rgba(0,0,0,.25)`

Pressed: `translateY(step)` and hide the step. Disabled: gray trio, no shine, no step, no sound.

## Text

- `OutlinedText` stacks four `textShadow` copies (see `outline()`), because RN has one shadow per `Text`.
- Families: Baloo 2 ExtraBold for display, titles and numbers; Nunito Black for labels (uppercase), Nunito Bold for body.
- Six steps only (`font.style`): display 44, title 26, label 18/14, body 16, small 13, caption 11. Body never under 13.
- On colour: white + 2px outline in S. On cream: `semantic.text.onCream` (#5A3312). Never use opacity on text.
- Big numbers are abbreviated (1.2K, 3.4M) with `formatCompact`.

## Flat 2D, no isometric

The app is flat 2D. Do not build isometric boxes, 2:1 projections or three-face props, even where the design shows them (section 02 "Isométrico", hub showcase, shop shelf, section 10 iso props). The `iso` and `texture.isoGrid` tokens stay in `theme.ts` only because it mirrors the design file — never read them. Where the design uses an isometric piece, use a flat glossy block (`CategoryTile`, `Panel`, `GemIcon`) instead.

## Materials, textures and glow

- Materials: cream = content, wood = popup frame, stone = panels, dark glass = bars over a scene.
- Cream goes inside wood, never the other way round.
- Texture (`texture.*`) only on panel, frame, board and background. Max 8 % opacity, one per surface. Never on button, chip, badge, tile or behind body text.
- Glow (`glow.*`) marks what is ready to tap. One per screen, same colour as the piece, 2.6 s pulse, behind the step. Never on disabled or pressed pieces.

## Icons

- UI icons come from Lucide (`lucide-react-native`) through `Icon`. The names are in `icon.ui` and `icon.category`. Stroke 3, sizes 24/32/48, and the icon fills 55–60 % of the coloured block.
- On colour the icon is white with an S outline. On cream it uses the text brown.
- Game and booster art is 512px PNG (section 10). Until it exists, use the Lucide placeholder.
- A booster keeps the same icon and colour in every game (see `POWERS` in `src/cartridges/powers.ts`).

## States

normal · pressed (sink 5px, step gone, `tap` sfx) · selected (−2px, keeps step, gold) · disabled (gray, no shine) · loading (label hidden, 3 dots, same width). Hover exists only on web.

## Adding a component

1. Check section 05 of `v2.dc.html` for the piece and its `component.*` sizes.
2. Build it on `Glossy` / `OutlinedText` / `Icon`. Props take intents (`intent="purchase"`, `tone="numeros"`), not colours.
3. Export it from `src/design-system/index.ts`.
4. Add every variant and state to `src/app/guia.tsx`.
5. Check it at 320px wide on web, then run the `design-reviewer` agent on the diff.
