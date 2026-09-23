import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GemIcon } from '../primitives/gem';
import { Glass } from '../primitives/glass';
import { OutlinedText } from '../primitives/outlined-text';
import { layout, primitives, radius, semantic, stroke, surfaceArt, type CategoryId } from '../tokens';
import { ProgressBar } from './progress-bar';
import { Tappable } from './tappable';

/** player = the player's own number (always the first slot) · soft = secondary · cat = category S tone. */
export type HudInk = 'player' | 'soft' | 'cat';
export type HudSlot = { label: string; val: string; ink?: HudInk };

export type MatchHudProps = {
  /** The only colour choice a game makes (layout.hud.tone). */
  tone: CategoryId;
  /** Exactly three plaques. Never a fourth, never a loose icon, never an extra bar. */
  slots: readonly [HudSlot, HudSlot, HudSlot];
  /** Pause, level bar and wallet above the plaques. */
  topBar?: boolean;
  level?: number | string;
  /** 0..1 */
  levelPct?: number;
  gems?: string;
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
  gems = '0',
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
      ? { paddingTop: h.pad, paddingHorizontal: h.pad - 2, paddingBottom: h.pad - 1 }
      : { padding: h.pad };
  const labelFont = compact ? h.label.font - 1 : h.label.font;
  const valFont = compact ? h.plaque.font - 2 : h.plaque.font;
  const ink = (i?: HudInk) =>
    i === 'player' ? primitives.ink.strong : i === 'soft' ? primitives.ink.soft : t.s;

  return (
    <View
      style={[
        styles.rail,
        {
          borderColor: t.s,
          borderBottomLeftRadius: h.radius[3],
          borderBottomRightRadius: h.radius[2],
          boxShadow: `0 6px 0 ${t.s}, 0 10px 14px rgba(0,0,0,.3)`,
        },
      ]}>
      <LinearGradient colors={[t.l, t.b, t.s]} locations={[0, 0.6, 1]} style={StyleSheet.absoluteFill} />
      <View style={styles.shade} />
      <View style={[styles.inner, pad]}>
        {topBar && (
          <View style={styles.top}>
            <Tappable onPress={onPause} width={34} height={34} accessibilityLabel="Pausa">
              {() => (
                <View
                  style={[
                    styles.pause,
                    { borderColor: t.s, boxShadow: `inset 0 3px 0 rgba(255,255,255,.85), 0 3px 0 ${t.s}` },
                  ]}>
                  <LinearGradient
                    colors={[primitives.cream.l, primitives.cream.b]}
                    style={StyleSheet.absoluteFill}
                  />
                  <View style={[styles.bar, { backgroundColor: t.s }]} />
                  <View style={[styles.bar, { backgroundColor: t.s }]} />
                </View>
              )}
            </Tappable>
            <View style={styles.levelCol}>
              <View style={styles.levelRow}>
                <OutlinedText variant="micro" outline={t.s}>
                  NÍVEL {level}
                </OutlinedText>
                <OutlinedText variant="caption" outline={t.s} style={styles.pct}>
                  {Math.round(levelPct * 100)}%
                </OutlinedText>
              </View>
              <ProgressBar value={levelPct} variant="thin" />
            </View>
            <Glass radius={radius.chip} style={[styles.wallet, { borderColor: t.s }]}>
              <GemIcon size={18} />
              <OutlinedText variant="counter" color={surfaceArt.walletInk} style={styles.gems}>
                {gems}
              </OutlinedText>
            </Glass>
          </View>
        )}

        <View style={[styles.slots, { gap: h.slotGap }]}>
          {slots.map((c, i) => (
            <View key={i} style={[styles.slot, { gap: h.label.gap }]}>
              <OutlinedText variant="micro" outline={t.s} style={{ fontSize: labelFont }} numberOfLines={1}>
                {c.label}
              </OutlinedText>
              <View style={[styles.plaque, { borderColor: t.s, borderRadius: h.plaque.r }]}>
                <LinearGradient
                  colors={[primitives.cream.l, primitives.cream.b]}
                  style={StyleSheet.absoluteFill}
                />
                <OutlinedText
                  variant="counter"
                  color={ink(c.ink)}
                  style={{ fontSize: valFont, lineHeight: valFont * 1.15, textAlign: 'center' }}
                  numberOfLines={1}>
                  {c.val}
                </OutlinedText>
              </View>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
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
    height: 4,
    backgroundColor: surfaceArt.railShade,
  },
  inner: { gap: 9 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  pause: {
    width: 34,
    height: 34,
    borderRadius: radius.slot,
    borderWidth: stroke.border,
    overflow: 'hidden',
    flexDirection: 'row',
    gap: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bar: { width: 4, height: 14, borderRadius: 2 },
  levelCol: { flex: 1, minWidth: 0, gap: 4 },
  levelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  pct: { fontSize: 12 },
  wallet: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 3,
    paddingLeft: 4,
    paddingRight: 10,
  },
  gems: { fontSize: 13, lineHeight: 16 },
  slots: { flexDirection: 'row', alignItems: 'stretch' },
  slot: { flex: 1, minWidth: 0, alignItems: 'center' },
  plaque: {
    alignSelf: 'stretch',
    borderWidth: stroke.border,
    overflow: 'hidden',
    paddingVertical: layout.hud.plaque.pad[0],
    paddingHorizontal: layout.hud.plaque.pad[1],
    boxShadow: 'inset 0 3px 0 rgba(255,255,255,.8)',
  },
});
