import { LinearGradient } from 'expo-linear-gradient';
import { useRef } from 'react';
import Animated from 'react-native-reanimated';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { copy } from '@/copy/pt-BR';

import { useGemTarget } from '../coin-fly';
import { formatCompact } from '../format';
import { CountUp, useWalletCount } from '../motion-kit';
import { GemIcon } from '../primitives/gem';
import { OutlinedText } from '../primitives/outlined-text';
import { hudArt, layout, radius, roles, semantic, stroke, surfaceArt, type CategoryId } from '../tokens';
import { HudLevelBar } from './progress-bar';
import { Tappable } from './tappable';

/** player = the player's own number (always the first slot) · soft = secondary · cat = category S tone. */
export type HudInk = 'player' | 'soft' | 'cat';
export type HudSlot = { label: string; val: string; ink?: HudInk };

export type MatchHudProps = {
  /** The only colour choice a game makes (layout.hud.tone). */
  tone: CategoryId;
  /**
   * Exactly three plaques. Never a fourth, never a loose icon, never an extra bar.
   * The first is always the player's (points or gems) and defaults to the `player` ink.
   */
  slots: readonly [HudSlot, HudSlot, HudSlot];
  /** Pause, level bar and wallet above the plaques. */
  topBar?: boolean;
  level?: number | string;
  /** 0..1 */
  levelPct?: number;
  /** Wallet amount: it counts and pops when collected gems land ("carteira pulsa"). */
  gems?: number;
  /** The match is on screen: collected gems fly to this wallet. */
  walletTarget?: boolean;
  compact?: boolean;
  /** Full-screen match: pad the rail with max(10, safe-area top). */
  safeTop?: boolean;
  onPause?: () => void;
};

/**
 * The match HUD — a straight port of docs/design/MatchHud.dc.html. One rail that hangs from the top with
 * its bottom corners rounded 22px, and three equal cream plaques. Identical in every game.
 */
export function MatchHud({
  tone,
  slots,
  topBar,
  level = 1,
  levelPct = 0,
  gems = 0,
  walletTarget,
  compact,
  safeTop,
  onPause,
}: MatchHudProps) {
  const t = semantic.category[tone];
  const h = layout.hud;
  const insets = useSafeAreaInsets();
  const pad = safeTop
    ? { paddingTop: Math.max(h.pad, insets.top), paddingHorizontal: h.pad, paddingBottom: h.pad }
    : compact
      ? { paddingTop: h.pad, paddingHorizontal: hudArt.compact.padX, paddingBottom: hudArt.compact.padBottom }
      : { padding: h.pad };
  const labelFont = compact ? h.label.font - 1 : h.label.font;
  const valFont = compact ? h.plaque.font - 2 : h.plaque.font;
  const ink = (i: HudInk) => (i === 'player' ? roles.ink.strong : i === 'soft' ? roles.ink.soft : t.s);
  const cream = roles.material.cream;
  const pause = hudArt.pause;
  const gemRef = useRef<View>(null);
  const holding = useGemTarget(gemRef, walletTarget);
  const wallet = useWalletCount(gems, holding);

  return (
    <View
      style={[
        styles.rail,
        {
          borderColor: t.s,
          borderBottomLeftRadius: h.radius[3],
          borderBottomRightRadius: h.radius[2],
          boxShadow: `0 ${hudArt.railStep}px 0 ${t.s}, ${hudArt.railShadow}`,
        },
      ]}>
      <LinearGradient
        colors={[t.l, t.b, t.s]}
        locations={hudArt.railGradientStops}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.shade} />
      <View style={[styles.inner, pad]}>
        {topBar && (
          <View style={styles.top}>
            <Tappable
              onPress={onPause}
              width={pause.size}
              height={pause.size}
              accessibilityLabel={copy.ds.pause}>
              {(pressed) => (
                <View
                  style={[
                    styles.pause,
                    {
                      borderColor: t.s,
                      boxShadow: pressed ? pause.shine : `${pause.shine}, 0 ${pause.step}px 0 ${t.s}`,
                    },
                    pressed && { transform: [{ translateY: pause.step }] },
                  ]}>
                  <LinearGradient colors={[cream.l, cream.b]} style={StyleSheet.absoluteFill} />
                  <View style={[styles.bar, { backgroundColor: t.s }]} />
                  <View style={[styles.bar, { backgroundColor: t.s }]} />
                </View>
              )}
            </Tappable>
            <View style={styles.levelCol}>
              <View style={styles.levelRow}>
                <OutlinedText variant="micro" outline={t.s}>
                  {copy.ds.level(level)}
                </OutlinedText>
                <OutlinedText variant="caption" outline={t.s} style={styles.pct}>
                  {Math.round(levelPct * 100)}%
                </OutlinedText>
              </View>
              <HudLevelBar value={levelPct} />
            </View>
            <Animated.View style={[styles.wallet, { borderColor: t.s }, wallet.pulse]}>
              <LinearGradient colors={hudArt.wallet.fill} style={StyleSheet.absoluteFill} />
              <View ref={gemRef} collapsable={false}>
                <GemIcon size={hudArt.wallet.gem} />
              </View>
              <OutlinedText variant="counter" color={surfaceArt.walletInk} style={styles.gems}>
                {formatCompact(wallet.shown)}
              </OutlinedText>
            </Animated.View>
          </View>
        )}

        <View style={[styles.slots, { gap: h.slotGap }]}>
          {slots.map((c, i) => (
            <View key={i} style={[styles.slot, { gap: h.label.gap }]}>
              <OutlinedText variant="micro" outline={t.s} style={{ fontSize: labelFont }} numberOfLines={1}>
                {c.label}
              </OutlinedText>
              <View style={[styles.plaque, { borderColor: t.s, borderRadius: h.plaque.r }]}>
                <LinearGradient colors={[cream.l, cream.b]} style={StyleSheet.absoluteFill} />
                <Plaque
                  val={c.val}
                  color={ink(c.ink ?? (i === 0 ? 'player' : 'cat'))}
                  style={{ fontSize: valFont, lineHeight: valFont * 1.15, textAlign: 'center' }}
                />
              </View>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

/** A plain number counts up to its new value ("o placar conta"); other values ("4 de 6", "2.8K") just change. */
function Plaque({ val, color, style }: { val: string; color: string; style: object }) {
  const n = /^\d{1,3}(\.\d{3})*$/.test(val) ? Number(val.replace(/\./g, '')) : null;
  if (n == null)
    return (
      <OutlinedText variant="counter" color={color} style={style} numberOfLines={1}>
        {val}
      </OutlinedText>
    );
  return <CountUp value={n} variant="counter" color={color} style={style} numberOfLines={1} />;
}

const styles = StyleSheet.create({
  rail: {
    borderWidth: stroke.border,
    borderTopWidth: 0,
    overflow: 'hidden',
    marginHorizontal: layout.hud.sideMargin,
  },
  shade: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: hudArt.railShade.height,
    backgroundColor: hudArt.railShade.color,
  },
  inner: { gap: hudArt.gap },
  top: { flexDirection: 'row', alignItems: 'center', gap: hudArt.topGap },
  pause: {
    width: hudArt.pause.size,
    height: hudArt.pause.size,
    borderRadius: hudArt.pause.r,
    borderWidth: stroke.border,
    overflow: 'hidden',
    flexDirection: 'row',
    gap: hudArt.pause.bar.gap,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bar: { width: hudArt.pause.bar.w, height: hudArt.pause.bar.h, borderRadius: hudArt.pause.bar.r },
  levelCol: { flex: 1, minWidth: 0, gap: hudArt.level.gap },
  levelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  pct: { fontSize: hudArt.level.pctFont },
  wallet: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: hudArt.wallet.gap,
    paddingVertical: hudArt.wallet.padV,
    paddingLeft: hudArt.wallet.padL,
    paddingRight: hudArt.wallet.padR,
    borderRadius: radius.chip,
    borderWidth: stroke.border,
    overflow: 'hidden',
    boxShadow: hudArt.wallet.shine,
  },
  gems: { fontSize: hudArt.wallet.font, lineHeight: hudArt.wallet.font * 1.2 },
  slots: { flexDirection: 'row', alignItems: 'stretch' },
  slot: { flex: 1, minWidth: 0, alignItems: 'center' },
  plaque: {
    alignSelf: 'stretch',
    borderWidth: stroke.border,
    overflow: 'hidden',
    paddingVertical: layout.hud.plaque.pad[0],
    paddingHorizontal: layout.hud.plaque.pad[1],
    boxShadow: hudArt.plaqueShine,
  },
});
