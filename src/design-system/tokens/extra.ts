import { primitives, semantic } from './theme';

/**
 * Values that the design draws in markup but that are not in theme.js (section 13).
 * Each group names where it comes from in docs/design so it can be re-checked on a design import.
 */

/** Gem art — MatchHud.dc.html wallet gem + v2 section 09 "Gema" (five sides, waist at 37 %). */
export const gemArt = {
  outline: '#A85400',
  body: ['#FFE79A', '#FFB100', '#E07A00'],
  bodyStops: [0, 0.52, 1],
  table: '#FFF3C4',
  crownLight: 'rgba(255,255,255,.16)',
  crownShade: 'rgba(122,59,0,.22)',
  girdle: 'rgba(255,255,255,.55)',
  sparkle: '#FFFFFF',
  /** Outer silhouette in % of the box (x y pairs). */
  silhouette: [24, 3, 76, 3, 99, 37, 50, 98, 1, 37],
  waist: 37,
} as const;

/** Level/progress fill — MatchHud.dc.html (green trio with a lighter top). */
export const progressArt = {
  fill: ['#A6F24F', '#68D317', '#4FA80F'],
  fillStops: [0, 0.55, 1],
  track: 'rgba(0,0,0,.3)',
  trackInset: 'inset 0 2px 3px rgba(0,0,0,.4)',
  fillShine: 'inset 0 2px 0 rgba(255,255,255,.55)',
} as const;

/** Soft drop shadow that goes with every step (section 02, "Profundidade"). */
export const dropShadow = {
  chip: '0 4px 6px rgba(0,0,0,.25)',
  button: '0 8px 10px rgba(0,0,0,.25)',
  card: '0 8px 10px rgba(0,0,0,.25)',
  panel: '0 16px 24px rgba(0,0,0,.3)',
  phone: '0 24px 40px rgba(0,0,0,.3)',
} as const;

/** Hub and component art from the v2 markup (section 03 hub mock, section 05 cards/chips/nav/progress). */
export const surfaceArt = {
  /** Hub hero ("EM DESTAQUE"): crimson body with the gold edge and step. */
  hero: { l: primitives.crimson.l, b: primitives.crimson.b, s: primitives.gold.s },
  /** Veil over a locked / coming-soon game card. */
  veil: 'rgba(14,16,40,.55)',
  /** Square art well inside a game card. */
  artWell: { fill: 'rgba(255,255,255,.22)', edge: 'rgba(255,255,255,.4)' },
  /** Idle bottom-nav icon tint. */
  navIdle: '#9C93D6',
  /** Thin progress bar track and edge (over the app background). */
  track: '#0E1028',
  trackEdge: 'rgba(255,255,255,.18)',
  /** Wallet amount on dark glass (MatchHud). */
  walletInk: '#FFE9C7',
  /** Popup / booster-bar rail bottom shade. */
  railShade: 'rgba(0,0,0,.18)',
} as const;

/**
 * UI roles the design assigns in markup but theme.js has no `semantic` key for.
 * Components read these (or `semantic`) — never `primitives` directly.
 */
export const roles = {
  /** Popup title tab by message (section 05 "Popup"). */
  popupTab: {
    warning: semantic.feedback.error,
    offer: semantic.action.premium,
    success: semantic.feedback.success,
    info: semantic.feedback.info,
    reward: semantic.action.purchase,
    /** Daily reward: the design draws its tab red (v2 "Popup · recompensa diária"). */
    daily: semantic.action.danger,
  },
  /** Seals (section 05 cardStates, "Toggles, barras e chips"). */
  tag: {
    new: semantic.surface.badgeNew,
    discount: semantic.action.danger,
    favorite: semantic.action.purchase,
    featured: semantic.action.purchase,
  },
  material: {
    cream: semantic.surface.content,
    wood: semantic.surface.frame,
    stone: semantic.action.disabled,
  },
  toggle: { on: semantic.feedback.success, off: semantic.action.disabled },
  nav: { center: semantic.action.primary, active: semantic.action.purchase },
  /** "Todos" chip and anything that is selected without a category. */
  selected: semantic.action.purchase,
  /** Booster bar rail and the popup/HUD frame colour. */
  rail: primitives.crimson,
  /** "Em breve" card. */
  soon: semantic.surface.frame,
  /** Default icon block for list rows. */
  info: semantic.feedback.info,
  plus: semantic.counter.empty,
  /** Number-tile ink on cream and the HUD value inks. */
  ink: { strong: semantic.text.onCream, soft: semantic.text.onCreamSoft },
  white: semantic.text.onColor,
  /** Dark glass material (bars and pills over a scene). */
  glass: primitives.glass,
  /** Unlit end-of-match medal: flat brown disc with the wood edge (section 06 "Fim de partida"). */
  medalOff: { l: primitives.ink.soft, b: primitives.ink.soft, s: primitives.wood.s },
  medalOn: semantic.action.purchase,
  appBg: primitives.app.bg,
  appDeep: primitives.app.bgDeep,
} as const;

/** MatchHud.dc.html values that theme.js does not carry. */
export const hudArt = {
  railStep: 6,
  railShadow: '0 10px 14px rgba(0,0,0,.3)',
  railShade: { height: 4, color: 'rgba(0,0,0,.18)' },
  railGradientStops: [0, 0.6, 1],
  gap: 9,
  topGap: 8,
  pause: {
    size: 34,
    r: 12,
    step: 3,
    shine: 'inset 0 3px 0 rgba(255,255,255,.85)',
    bar: { w: 4, h: 14, r: 2, gap: 3 },
  },
  level: { gap: 4, pctFont: 12, barH: 14, barPad: 2 },
  wallet: {
    gem: 18,
    gap: 5,
    padV: 3,
    padL: 4,
    padR: 10,
    font: 13,
    fill: ['rgba(0,0,0,.28)', 'rgba(0,0,0,.42)'],
    shine: 'inset 0 2px 0 rgba(255,255,255,.14)',
  },
  plaqueShine: 'inset 0 3px 0 rgba(255,255,255,.8)',
  compact: { padX: 8, padBottom: 9 },
} as const;

/** Popup markup (section 05 "Popup"). */
export const popupArt = {
  core: { r: 14, pad: 14, shine: 'inset 0 3px 0 rgba(255,255,255,.8)' },
  tab: { font: 17, lineHeight: 22, padX: 22, step: 4, r: 12 },
  close: { top: 6 },
  /**
   * Invisible margin around the popup so the X (which sits over the corner) and its 48px hit area stay
   * inside the parent's bounds — on iOS/Android a touch outside the parent never reaches the child.
   */
  touchMargin: 16,
} as const;

/** Booster bar markup (section 05 "Barra de ajudas"). */
export const boosterArt = {
  rail: { pad: 12, gap: 10, step: 6, stepColor: primitives.gold.s, r: 22 },
  /** Slot side on narrow phones: the full-screen match uses min(52px, 12.4vw) → 40px at 320. */
  slot: { r: 14, step: 3, min: 40 },
  block: { r: 10, icon: 0.6 },
} as const;

/** Small markup values of cards, toggle, nav, toast and tag (section 03 hub mock, section 05). */
export const pieceArt = {
  heroArt: 88,
  heroPad: 14,
  heroStep: 6,
  cardSeal: { top: -9, left: -5 },
  cardIcon: 0.5,
  veil: { padX: 8, padY: 2, font: 9 },
  toggle: {
    knobInset: 2,
    trackInset: 'inset 0 2px 0 rgba(255,255,255,.4), inset 0 -2px 0 rgba(0,0,0,.15)',
    rowPadL: 16,
    rowPadR: 8,
    rowFont: 15,
  },
  navShadow: '0 6px 12px rgba(0,0,0,.4)',
  toast: { padX: 16, padY: 6, lift: -22, edge: 0.12 },
  float: { font: 17, lineHeight: 22, padX: 16, padY: 1 },
  tag: { padX: 8, lineHeight: 13 },
  badge: { step: 2 },
  wallet: { plus: 18, plusFont: 12 },
  listIcon: { size: 30, glyph: 18 },
  tileDot: 0.1,
  tileFont: 0.5,
} as const;

/** Factors used by looping/idle animations (section 17). */
export const motionArt = {
  glowPulseMin: 0.45,
  loadingDotMin: 0.35,
  floatFadeIn: 0.15,
  /**
   * ifShine (section 03 RESGATAR, section 06 R$ 14,90): a white band 40 % of the button wide crosses it
   * from −160 % to 320 % of its own width in the first 60 % of motion.duration.shine, then rests.
   */
  shine: { band: 0.4, from: -1.6, to: 3.2, travel: 0.6, color: 'rgba(255,255,255,.55)' },
  /**
   * ifCoin: the gem hops up and back (−14, −30) at 30 % growing to 1.15, then flies to the wallet shrinking to
   * .55 and fading out as it lands. `safety` releases the wallet if a flight never lands (source gone).
   */
  coin: { hop: { x: -14, y: -30 }, hopAt: 0.3, scaleHop: 1.15, scaleEnd: 0.55, gem: 'md', safety: 300 },
} as const;

/** Mixer levels as the design's faders show them (section 12 "Mixagem e regras", `buses`). */
export const audioArt = {
  volume: { music: 0.55, sfx: 0.8, voice: 0.7 },
} as const;

/** Hub screen markup (section 03 phone mocks). */
export const hubArt = {
  /** Screen background: app.bgTop → #252A55 → app.bg. */
  background: [primitives.app.bgTop, '#252A55', primitives.app.bg],
  backgroundStops: [0, 0.45, 1],
  scrim: primitives.overlay.scrim,
  sectionTitle: 18,
  /** Top padding under the safe area and the bottom nav's distance from the edge (section 03 phone: 14). */
  screenTop: 14,
  navBottom: 14,
  /** Gem size per shop pack, smallest to largest (SHOP_PACKS). */
  packGem: [34, 40, 48, 56],
  checkIcon: 24,
  noAdsPill: { h: 26, padX: 10 },
  settingsButton: 34,
  resume: { w: 150, pad: 10, gap: 6, iconGap: 6 },
  /** Panel entrance (motion "panel"): rises 28px and grows from .94. */
  panelFrom: { y: 28, scale: 0.94 },
  /** Mascot placeholder until the 440×440 art (section 11). */
  mascot: 120,
  bob: 6,
  /**
   * Category tile (flat 2D replacement of the design's isometric showcase — the app has no isometric art).
   */
  categoryTile: { h: 84, icon: 28, gap: 8 },
  dailyCell: 64,
} as const;

/** Full-screen match scenes (section 07/08 prototypes); other categories fall back to the app background. */
export const sceneArt = {
  palavras: { colors: ['#8FD6FF', '#4FA5E8', '#2E7FB8'], stops: [0, 0.35, 1] },
  numeros: { colors: ['#FFD79A', '#F2A742', '#C97516'], stops: [0, 0.38, 1] },
} as const;

/** Match shell markup (section 06 "Fim de partida", section 08 full-screen prototype). */
export const matchArt = {
  /** Board width cap: section 08 prototype `min(360px, 92vw)`. */
  boardMax: 360,
  floatTop: 0.14,
  /** Gems gained on the board rise in a gold pill (section 07 "+25": #FFB100, S #A85400); points in green. */
  gainTone: { gems: semantic.action.purchase, points: semantic.feedback.success },
  /** Piece icon inside a board cell (component.nav/iconBtn use 52–56 %). */
  pieceIcon: 0.52,
  /** End-of-match stars: round medals on the wood frame, above the cream block. */
  medal: {
    side: 38,
    center: 46,
    gap: 6,
    tilt: 12,
    raise: 8,
    top: -8,
    bottom: 10,
    starSide: 20,
    starCenter: 26,
    step: 3,
  },
  /** Gold rays behind the end-of-match popup (repeating conic gradient, 9° wedges). */
  rays: { size: 520, wedge: 9, color: 'rgba(255,210,74,.22)' },
  score: { font: 40, lineHeight: 1 },
  gemPill: { font: 15, lineHeight: 20 },
  /** Números board frame step (section 08: `0 6px 0 #C9A86A`) and the arrow buttons (48px, 8px apart). */
  numBoardStep: 6,
  arrow: 48,
} as const;

/**
 * Palavras full-screen layout (section 07 prototype markup): everything scales with the viewport.
 * cell min(28px, 9vw, 3.1dvh) · band min(34px, 4.2dvh) · diamond min(300px, 36dvh, 84vw) · the rows panel
 * padding clamp(6px, 1.2dvh, 10px), row gap clamp(2px, .5dvh, 5px) · section gap clamp(6px, 1.4dvh, 14px).
 * The letter is `component.wordDiamond.letter.fsSize` = side × .225 (44px at the 196px side of the match mock).
 */
export const palavrasArt = {
  cell: { max: 28, vw: 0.09, vh: 0.031, min: 16 },
  band: { max: 34, vh: 0.042, min: 24 },
  side: { max: 300, vh: 0.36, vw: 0.84 },
  panel: { r: 18, step: 6, pad: [6, 0.012, 10], rowGap: [2, 0.005, 5] },
  gap: [6, 0.014, 14],
  letterShare: 0.225,
  columnGap: 8,
  clue: { disc: 22, step: 4, lines: 2 },
  hintPill: { edge: 'rgba(255,255,255,.5)', padX: 16, padY: 4 },
  plate: { edge: 'rgba(255,255,255,.3)', shine: 'inset 0 3px 0 rgba(255,255,255,.16)', r: 28 },
  /** Reactions table (section 07): shuffle spins the plate in 500 ms. */
  spinMs: 500,
  /**
   * Idle ring (section 07 "Ocioso", ifRing): a 2px ring at inset 5 %, turned 45°, pulses opacity .18 ↔ .5
   * and scale 1 ↔ 1.06 every motion.board.idleRing while nothing is selected.
   */
  ring: { inset: '5%', r: 32, turn: 45, alpha: [0.18, 0.5], scale: 1.06 },
} as const;

/** Números full-screen markup (section 08 fsNum). */
export const numerosArt = {
  /** Board side: min(360px, 92vw, 52dvh). */
  board: { max: 360, vw: 0.92, vh: 0.52 },
  /** "Chegou a 2048" chip over the board: bottom 8, radius 16, Baloo 21px, 5px step, padding 8/22. */
  won: { bottom: 8, r: 16, font: 21, step: 5, padX: 22, padY: 8 },
  /** The hint lights the best arrow for 2.2 s (numReactions "Dica · 2,2 s"). */
  hintMs: 2200,
  /** Opening tiles (NUM_SEED): the first is always 2, the second is 2 with 80 %. */
  seedSecondTwo: 0.8,
  /** Arrow buttons: cream with the gold S edge, glyph in the soft ink. */
  arrowEdge: primitives.gold.s,
} as const;
