// theme.js · IdleForge v2 glossy · React Native + expo-linear-gradient
// Camadas: primitives (valores brutos) → semantic (papel na UI) → component (por peça)

export const primitives = {
  // trios: l = claro (topo do gradiente), b = base (55%), s = sombra (fim, borda, degrau, contorno de texto)
  cyan:   { l:'#6FCBFF', b:'#3FB6FF', s:'#0D3F80' },
  gold:   { l:'#FFCF5C', b:'#FFB100', s:'#A85400' },
  green:  { l:'#7EE028', b:'#68D317', s:'#2E7A0A' },
  red:    { l:'#FF6B62', b:'#FF3B30', s:'#8F1A22' },
  purple: { l:'#D96BFA', b:'#C53BF6', s:'#6E0F9E' },
  crimson:{ l:'#C33448', b:'#8B1E2B', s:'#5E111B' },   // moldura do HUD e dos popups
  orange: { l:'#C33448', b:'#8B1E2B', s:'#5E111B' },   // alias de crimson
  pink:   { l:'#FF7AD9', b:'#FF4FC3', s:'#7A1259' },
  wood:   { l:'#A9571A', b:'#8B4513', s:'#4A220A' },
  cream:  { l:'#FFFDF0', b:'#F5E8C7', s:'#C9A86A' },
  gray:   { l:'#D6D6DE', b:'#A9A9B5', s:'#6E6E7A' },
  ink:    { strong:'#5A3312', soft:'#8A5A2B', faint:'#E0CDA0' },      // texto e divisores sobre creme
  app:    { bg:'#1E2145', bgDeep:'#141634', bgLight:'#2E3468', bgTop:'#3A4180' },
  glass:  { top:'rgba(30,33,69,.85)', bottom:'rgba(14,16,40,.95)', edge:'rgba(255,255,255,.22)', shine:'rgba(255,255,255,.18)' },
  overlay:{ scrim:'rgba(8,10,26,.6)', shine:'rgba(255,255,255,.5)', base:'rgba(0,0,0,.15)', shadow:'rgba(0,0,0,.25)' },
  white:  '#FFFFFF',
};

export const semantic = {
  action:   { primary: primitives.green, purchase: primitives.gold, ad: primitives.cyan, danger: primitives.red, premium: primitives.purple, secondary: primitives.wood, disabled: primitives.gray },
  category: { palavras: primitives.cyan, numeros: primitives.gold, logica: primitives.green, reflexo: primitives.red, cartas: primitives.purple },
  surface:  { content: primitives.cream, frame: primitives.wood, hud: primitives.orange, hudWords: primitives.cyan, badgeNew: primitives.pink },
  feedback: { success: primitives.green, warning: primitives.gold, error: primitives.red, info: primitives.cyan },
  counter:  { stock: primitives.cyan, empty: primitives.green, locked: primitives.gray, goalLeft: primitives.red, goalDone: primitives.green },
  tile:     { socket: primitives.cream, found: primitives.green, revealed: primitives.cyan, alreadyFound: primitives.gold, locked: primitives.wood },
  numTile:  { v2: primitives.cream, v8: primitives.gold, v32: primitives.orange, v128: primitives.purple, v512: primitives.cyan, v2048: primitives.green },
  text:     { onCream: primitives.ink.strong, onCreamSoft: primitives.ink.soft, onColor: primitives.white, onApp: '#FFF3DA', onAppSoft: '#C9BFFF', mono: '#FFE9B8' },
};

export const stroke = { border: 2, text: 2, textSmall: 1.5, icon: 3, phone: 3 };

export const radius = { chip: 999, badge: 8, slot: 12, button: 14, tile: 14, card: 18, panel: 22, popup: 24, phone: 40 };

export const depth = {                    // degrau sólido (px) + sombra difusa
  chip:   { step: 3, blur: { y: 4,  r: 6  } },
  button: { step: 5, blur: { y: 8,  r: 10 } },
  card:   { step: 5, blur: { y: 8,  r: 10 } },
  panel:  { step: 8, blur: { y: 16, r: 24 } },
  phone:  { step: 14, blur: { y: 24, r: 40 } },
};

export const bevel = {
  shineHeight: 3, shineAlpha: .4, baseHeight: 6, baseAlpha: .25, gradientStops: [0, .55, 1],
  // receita tátil: luz por dentro no topo, volume por dentro embaixo, degrau sólido por baixo
  insetTop:    'inset 0 4px 0 rgba(255,255,255,.4)',
  insetBottom: 'inset 0 -6px 0 rgba(0,0,0,.25)',
  dropShadow:  '0 8px 16px rgba(0,0,0,.3)',
};

export const space = {
  // escala base 4. Nomes para uso no componente, número para uso na régua.
  none: 0, hair: 2, xxs: 4, xs: 8, sm: 12, md: 16, lg: 24, xl: 32, xxl: 48, huge: 64,
  scale: [0, 2, 4, 8, 12, 16, 24, 32, 48, 64],
  // receitas de espaçamento. O componente não escolhe número solto.
  inset:  { chip: [6, 14], button: [12, 22], slot: 6, card: 6, field: [10, 12], panel: 12, popup: [34, 12, 12], section: 24 },
  gap:    { icon: 6, inline: 8, stack: 10, group: 12, grid: 14, card: 22, section: 72 },
  edge:   { screen: 14, popupSide: 12, hudSide: 12, listEnd: 24 },
  rhythm: { titleToBody: 6, bodyToContent: 16, contentToRule: 14, blockToBlock: 22 },
};

export const hit = { min: 48, chip: 36, icon: 40, button: 52, buttonLg: 60, booster: 54, tab: 40 };

export const font = {
  family: { display: 'Baloo2-ExtraBold', displayBold: 'Baloo2-Bold', ui: 'Nunito-Black', body: 'Nunito-Bold', bodyStrong: 'Nunito-ExtraBold', mono: 'JetBrainsMono-Medium' },
  size:   { micro: 10, caption: 11, small: 13, body: 16, label: 18, subtitle: 22, title: 26, headline: 34, display: 44, hero: 64 },
  lineHeight: { tight: 1.05, snug: 1.15, normal: 1.4, relaxed: 1.55, loose: 1.65 },
  tracking: { normal: 0, caps: .12, wide: .18 },
  // receitas prontas
  style: {
    display:  { family: 'Baloo2-ExtraBold', size: 44, lineHeight: 1.05, stroke: 2, stepShadow: 4 },
    title:    { family: 'Baloo2-ExtraBold', size: 26, lineHeight: 1.1 },
    label:    { family: 'Nunito-Black',     size: 14, uppercase: true, stroke: 2 },
    body:     { family: 'Nunito-Bold',      size: 16, lineHeight: 1.55 },
    caption:  { family: 'Nunito-ExtraBold', size: 12, lineHeight: 1.4 },
    counter:  { family: 'Baloo2-ExtraBold', size: 22, lineHeight: 1 },
  },
};

export const motion = {
  duration: { press: 90, knob: 150, hover: 120, pop: 320, panel: 280, fill: 900, coinFly: 800,
              shake: 400, float: 1000, toast: 2400, shine: 2600, bob: 2600, count: 600, reduced: 120 },
  easing:   { out: 'ease-out', inOut: 'ease-in-out', overshoot: 'cubic-bezier(.34,1.56,.64,1)',
              panel: 'cubic-bezier(.34,1.4,.64,1)', fill: 'cubic-bezier(.2,.7,.3,1)', coin: 'cubic-bezier(.4,0,.2,1)',
              spring: { damping: 14, stiffness: 180 } },
  // cadeia da jogada certa, em ms a partir do toque
  chain: { tap: 0, resolve: 90, count: 260, coinFly: 420, walletPulse: 900, total: 1800 },
  keyframe: { press:'ifPress', pop:'ifPop', panel:'ifPanel', float:'ifFloat', coin:'ifCoin',
              shake:'ifShake', toast:'ifToast', fill:'ifFill', sweep:'ifSweep', bob:'ifBob',
              cell:'ifCell', chip:'ifChip', ring:'ifRing', rise:'ifRise', glow:'ifGlow' },
  board:    { cellStagger: 45, cellIn: 360, chipIn: 170, headScale: 110, idleRing: 2400, rise: 760 },
  loop:     { bob: true, sweep: true, everythingElse: false },   // laço só em espera
  rules:    { maxResponseMs: 400, overshootPerMove: 1, onePerElement: true, reducedMotion: 'opacity 120ms' },
  press:    { translateY: 5, scale: 1 },
  hover:    { translateY: 1, brightness: 1.08 },
  pop:      { from: .86, over: 1.04, to: 1 },
  float:    { distance: -72, duration: 1000 },     // número flutuante
};

export const icon = {
  set: 'lucide', version: 'latest', license: 'ISC', cdn: 'https://unpkg.com/lucide-static@latest/icons/{name}.svg',
  box: 48, safe: 40, stroke: 3, sizes: { sm: 24, md: 32, lg: 48 }, art: 512, isoProp: [256, 128],
  ui: { home:'house', library:'layout-grid', play:'play', shop:'shopping-bag', profile:'user', settings:'settings', close:'x', back:'chevron-left', pause:'pause', lock:'lock', info:'info', star:'star', gem:'gem', gift:'gift', sound:'volume-2', trophy:'trophy', ad:'play', infinity:'infinity' },
  category: { palavras:'whole-word', numeros:'grid-3x3', logica:'puzzle', reflexo:'zap', cartas:'spade' },
  onColor: { color: '#FFF', dropShadow: { y: 2, alpha: .3 } },
};

export const layout = {
  phone:  { width: 320, height: 660, padding: 14, safeTop: 14, safeBottom: 14 },
  // grade do hub: 4 colunas de 68px com 10px de calha dentro de 320px menos 14px de borda
  grid:   { columns: 4, gutter: 10, margin: 14, columnWidth: 68, baseline: 4 },
  hub:    { heroHeight: 150, chipHeight: 30, chipGap: 6, cardWidth: 104, cardGap: 10, gridColumns: 3, rowGap: 14, sectionGap: 24 },
  // HUD de partida: um trilho, três plaquinhas iguais. Igual em todos os cartuchos.
  hud:    { height: 96, pad: 10, sideMargin: 10, radius: [0, 0, 22, 22], slots: 3, slotGap: 7,
            slotColumns: '1fr 1fr 1fr', plaque: { r: 11, pad: [4, 2], font: 16, family: 'Baloo2-ExtraBold' },
            label: { font: 10, uppercase: true, stroke: 2, gap: 3 },
            safeTop: 'max(10px, env(safe-area-inset-top))',
            tone: 'semantic.category[cartucho]',        // a única escolha de cor do jogo
            valueInk: ['ink.strong', 'ink.soft', 'category.s'],
            firstSlot: 'jogador',                        // pontos ou gemas, sempre a primeira
            deny: ['quarta plaquinha', 'ícone solto', 'barra extra', 'largura desigual'] },
  booster:{ barHeight: 70, pad: 10, gap: 8, slots: 4 },
  popup:  { width: 272, tabOverlap: 22, tabHeight: 34, closeOffset: -8, bodyGap: 8, actionGap: 8 },
  board:  { maxWidth: 272, pad: 10, cellGap: 6, columns: { small: 4, default: 5, wide: 6 } },
  shop:   { packMin: 180, packGap: 14, shelfGap: 12 },
  doc:    { cardMin: 340, cardGap: 22, sectionGap: 72, headGap: 14 },   // esta documentação
  z:      { scene: 0, board: 1, hud: 2, popup: 10, toast: 20, float: 30 },
};

export const component = {
  // h = altura, px = padding lateral, r = raio, step = degrau, gap = espaço interno
  button:   { sm:{ h:36, px:14, font:12, r:12, step:4 }, md:{ h:44, px:18, font:14, r:14, step:5 },
              lg:{ h:52, px:22, font:16, r:14, step:5 }, xl:{ h:60, px:26, font:18, r:16, step:6 }, gap:8 },
  iconBtn:  { sm:36, md:44, lg:54, r:12, icon:'56%', step:4 },
  chip:     { h:30, px:12, font:11, r:999, step:3, gap:6 },
  badge:    { minW:22, h:22, px:4, font:11, r:999, offset:-7, stroke:1.5 },
  tag:      { h:18, px:10, font:10, r:8, step:2, rotate:-4 },      // selo NOVO e desconto
  card:     { w:104, pad:6, r:18, artRadius:12, nameFont:11, step:5, gap:6 },
  cardWide: { w:170, h:96, pad:8, r:18, step:5 },                  // card do destaque
  booster:  { slot:54, icon:30, badge:22, r:12, step:4, gap:8 },
  toggle:   { w:60, h:30, knob:22, travel:32, r:999, sm:{ w:54, h:28, knob:20, travel:28 } },
  progress: { h:22, inner:3, r:999, star:26, thin:{ h:16, inner:2 } },
  tile:     { size:60, font:30, r:14, step:5, gap:6, sm:{ size:46, font:26 }, xs:{ size:38, font:20 } },
  // célula fechada = soquete afundado com ponto central; é o vazio dos dois cartuchos
  socket:   { inset:'inset 0 3px 4px rgba(122,79,42,.3)', lip:'inset 0 -1px 0 rgba(255,255,255,.5)',
              fill:['#EADCB6','#DECCA0'], edge:'#C2A876', dot:{ size:6, color:'#A8834F' }, step:0 },
  wordDiamond: {                                   // cartucho Palavras
    letter:  { size:44, fsSize:'calc(side*.225)', font:'62%', r:14, step:4, minHit:44 },
    // oito postos em fração do lado: vértices e meios de aresta, no sentido do relógio
    slots:   [[.50,.10],[.70,.30],[.90,.50],[.70,.70],[.50,.90],[.30,.70],[.10,.50],[.30,.30]],
    hitRadius: .17,                                 // fração do lado, vizinho mais próximo
    plate:   { inset:'13%', rotate:45, r:26, fill:'rgba(13,63,128,.3)', shuffleSpin:180 },
    trace:   { width:4.5, cap:'round', join:'round', alpha:.92, color:primitives.cyan.s },
    band:    { width:4, alpha:.38 },                // elástico da última letra até o dedo
    head:    { scale:1.16, ring:4, glowBlur:16 }, link:{ scale:1.07 },
    tapReady:{ ring:4, color:primitives.green.b },  // halo verde = toque para enviar
    cell:    { size:28, font:'64%', r:8, step:2, gap:4 },
    chip:    { size:28, r:8, step:3, gap:4, enter:'ifChip' },
    round:   { words:6, letters:8, payPerWord:25 },
  },
  numTile: {                                        // cartucho Números
    grid:    { columns:4, gap:8, pad:10, r:20 },
    cell:    { r:13, step:4, aspect:1 },
    // corpo encolhe por número de dígitos. A célula é o container (container-type:inline-size)
    // e o numeral vive num span interno — cqw só resolve contra um container ANCESTRAL.
    font:    { unit:'cqw', d1:46, d3:36, d4:27, docTile:{ d1:28, d3:22, d4:16 } },
    goal:    2048, spawn:{ two:.9, four:.1 }, swipeMin:20,
    enter:'ifCell', merge:'ifPop', reject:'ifShake',
  },
  hudBox:   { h:44, r:12, font:22, pad:6, labelFont:11 },
  field:    { h:44, px:12, font:14, r:12, labelFont:11, labelGap:5, area:{ rows:3, lh:1.5 } },
  panel:    { r:22, pad:12, step:8, gap:8 },
  popup:    { r:24, padTop:34, pad:12, step:8, gap:8 },
  listRow:  { h:44, px:12, r:12, gap:10, font:14 },
  gem:      { xs:16, sm:22, md:34, lg:56, facet:'37%' },
  wallet:   { h:28, px:12, r:999, gem:22, font:14, gap:6 },
  nav:      { h:64, item:48, icon:'52%', center:56 },
};

export const state = {
  hover:    { brightness: 1.08, translateY: 1 },              // só ponteiro, nunca toque
  pressed:  { translateY: 5, hideStep: true, sfx: 'tap' },
  selected: { translateY: -2, keepStep: true, tone: 'gold' },
  disabled: { tone: 'gray', shine: false, step: 0, pointer: 'none', sfx: null },
  loading:  { label: false, dots: 3, dotSize: 9, keepWidth: true },
  focus:    { ring: 3, ringColor: primitives.cyan.b, offset: 2 },  // acessibilidade em teclado
};

export const texture = {
  // listras finas em código, sempre abaixo de 8%, atrás do gradiente e nunca sobre o brilho
  paper: { angle: 115, line: 1, gap: 6,  color: 'rgba(138,90,43,.07)' },
  wood:  { angle: 88,  line: 2, gap: 9,  color: 'rgba(0,0,0,.14)', second: { angle: 92, line: 1, gap: 14, color: 'rgba(255,255,255,.07)' } },
  stone: { angle: 135, line: 1, gap: 5,  color: 'rgba(120,108,90,.055)', second: { angle: 45, line: 1, gap: 7, color: 'rgba(120,108,90,.04)' } },
  glass: { conic: true, step: 10, cycle: 20, color: 'rgba(255,255,255,.05)' },
  isoGrid: { angle: 60, line: 1, gap: 22, color: '#EDDCB8' },
  rules: { maxOpacity: .08, perSurface: 1, allow: ['painel','moldura','tabuleiro','fundo'], deny: ['botao','chip','selo','ficha','texto'] },
};

export const glow = {                       // duas camadas: curta e forte + longa e fraca a 30%
  ready:   { color: primitives.green.b,  blur: 14, alpha: .55, pulse: 2600 },
  reward:  { color: primitives.gold.b,   blur: 18, alpha: .6,  pulse: 2600 },
  ad:      { color: primitives.cyan.b,   blur: 14, alpha: .5,  pulse: 2600 },
  premium: { color: primitives.purple.b, blur: 20, alpha: .55, pulse: 2600 },
  alert:   { color: primitives.red.b,    blur: 12, alpha: .5,  pulse: 1200 },
  farSpread: 2, farAlpha: .3,               // segunda camada = blur x2, alpha .3
  rules: { maxPerScreen: 1, onDisabled: false, onPressed: false, behindStep: true },
};

export const iso = {                        // vitrine e prateleira; nunca tabuleiro ou HUD
  transform: 'rotateX(55deg) rotateZ(45deg)',
  ratio: '2:1', rotateZ: 45, rotateX: 55,
  stepDiagonal: 26,                         // degrau na diagonal, no tom S
  hoverLiftZ: 22, gridAngle: 60,
  allow: ['vitrine', 'prateleira', 'prop', 'cena'],
  deny:  ['tabuleiro', 'hud', 'popup', 'texto'],
};

export const opacity = { full: 1, veil: .55, scrim: .6, ghost: .3, grid: .22, dashed: .5 };

export const border = { hair: 1, thin: 1.5, base: 2, icon: 3, phone: 3, dashed: '2px dashed' };

export const audio = {
  bus:  { music: -16, sfx: -10, voice: -12 },
  duck: { amount: -6, release: 300 },
  sfx:  { tap:'tap.wav', confirm:'confirm.wav', gem:'gem.wav', correct:'correct.wav', error:'error.wav', levelup:'levelup.wav', whoosh:'panel.wav', lock:'lock.wav' },
  maxSfxMs: 400,
  haptic: { correct: 'light', error: 'medium', levelup: 'success' },
};

export const economy = {
  currency: 'gem',
  sources: { matchWin: [40, 120], dailyDay1to6: [50, 300], dailyDay7: 'x2', adReward: 50, adDoubleWin: 'x2', starterPack: 1500, removeAds: 200 },
  sinks:   { revealLetter: 50, hint: 120, revealWord: 400, boosterPack3: 200, unlockCartridge: 800, escalation: 20 },
  caps:    { adsPerDay: 5, adDoublePerDay: 3, interstitialEvery: { matches: 3, minutes: 2 } },
  prices:  { removeAds: 'R$ 14,90', starterPack: 'R$ 4,90', gems1500: 'R$ 2,90', gems6500: 'R$ 9,90', gems18000: 'R$ 19,90' },
};

// ---------- helpers ----------
// Superfície glossy: gradiente + brilho no topo + base escura + degrau sólido (borda 2px no tom S).
export const glossy = (t, { radius: r = radius.button, depth: d = depth.button } = {}) => ({
  colors: [t.l, t.b, t.s], locations: bevel.gradientStops,
  box:   { borderRadius: r, borderWidth: stroke.border, borderColor: t.s, overflow: 'hidden',
           shadowColor: '#000', shadowOpacity: primitives.overlay.shadow.slice(-4, -1) * 1 || .25, shadowRadius: d.blur.r / 2, shadowOffset: { width: 0, height: d.blur.y } },
  shine: { position: 'absolute', top: 0, left: 0, right: 0, height: bevel.shineHeight, backgroundColor: `rgba(255,255,255,${bevel.shineAlpha})` },
  base:  { position: 'absolute', bottom: 0, left: 0, right: 0, height: bevel.baseHeight, backgroundColor: `rgba(0,0,0,${bevel.baseAlpha})` },
  step:  { position: 'absolute', left: 0, right: 0, bottom: -d.step, height: d.step + r, borderRadius: r, backgroundColor: t.s, zIndex: -1 },
  pressed: { transform: [{ translateY: d.step }] },   // e esconda `step`
});

// Texto sobre cor: branco + contorno 2px no tom S. RN tem 1 sombra por Text → empilhe 4 cópias com offsets.
export const outline = (s, w = stroke.text) => [
  { width: -w, height: 0 }, { width: w, height: 0 }, { width: 0, height: -w }, { width: 0, height: w },
].map(o => ({ position: 'absolute', color: s, textShadowColor: s, textShadowRadius: 0, textShadowOffset: o }));

// Ícone Lucide como imagem branca: source={{ uri: lucide('house') }} + tintColor
export const lucide = name => icon.cdn.replace('{name}', name);

export const theme = { primitives, semantic, stroke, radius, depth, bevel, space, hit, font, motion, icon, layout, component, state, texture, glow, iso, opacity, border, audio, economy };
export default theme;
