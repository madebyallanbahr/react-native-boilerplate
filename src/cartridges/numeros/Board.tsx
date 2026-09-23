import { useEffect, useState } from 'react';
import { Platform, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';

import { copy } from '@/copy/pt-BR';
import {
  component,
  font,
  Glossy,
  IconButton,
  matchArt,
  motion,
  numerosArt,
  OutlinedText,
  PopIn,
  roles,
  semantic,
  Shake,
  Socket,
  space,
  stroke,
  Tile,
  type IconName,
  type Trio,
} from '@/design-system';

import type { BoardProps } from '../types';
import {
  canMove,
  DIRS,
  maxTile,
  reduceNumeros,
  type Dir,
  type NumerosAction,
  type NumerosState,
} from './logic';

const T = component.numTile;
const ARROW_ICON: Record<Dir, IconName> = {
  up: 'arrow-up',
  left: 'arrow-left',
  down: 'arrow-down',
  right: 'arrow-right',
};
const KEYS: Record<string, Dir> = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
};
/** Arrow buttons: cream with the gold S edge (section 08 full-screen markup). */
const ARROW_TONE: Trio = { l: roles.material.cream.l, b: roles.material.cream.b, s: numerosArt.arrowEdge };

/** Value ladder (section 08 "Escada de valor"): the colour tells the value without reading it. */
function toneOf(v: number): Trio {
  const n = semantic.numTile;
  if (v <= 4) return n.v2;
  if (v <= 16) return n.v8;
  if (v <= 64) return n.v32;
  if (v <= 256) return n.v128;
  if (v <= 1024) return n.v512;
  return n.v2048;
}

/** The numeral shrinks with its digits: 46 %, 36 % and 27 % of the tile side. */
const fontShare = (v: number) => (v < 100 ? T.font.d1 : v < 1000 ? T.font.d3 : T.font.d4) / 100;

/**
 * Números board (section 08): 4×4 on a cream frame; swipe in any direction (or the arrow keys on web, or the
 * four buttons below). An empty cell is the shared socket; a new tile enters (ifCell), a merged one pops
 * (ifPop), a move with no effect shakes the board (ifShake) and costs nothing. The hint lights the best
 * arrow in gold for 2.2 s.
 */
export function NumerosBoard({
  state,
  dispatch,
  feel,
  width,
  height,
  active,
}: BoardProps<NumerosState, NumerosAction>) {
  const screen = useWindowDimensions();
  const [rejects, setRejects] = useState(0);
  const arrowsH = matchArt.arrow + space.sm;
  const nb = numerosArt.board;
  const side = Math.floor(
    Math.min(nb.max, nb.vw * screen.width, nb.vh * screen.height, width, (height || screen.height) - arrowsH),
  );
  const inner = side - T.grid.pad * 2 - stroke.border * 2;
  const cell = Math.floor((inner - T.grid.gap * (T.grid.columns - 1)) / T.grid.columns);
  const won = maxTile(state) >= T.goal;
  const last = state.last;

  const move = (dir: Dir) => {
    if (!active) return;
    // A move with no effect shakes and spends nothing.
    if (!canMove(state, dir)) {
      setRejects((n) => n + 1);
      return feel.wrong();
    }
    const gain = reduceNumeros(state, { type: 'move', dir }).last?.gain ?? 0;
    if (gain > 0) feel.correct(gain);
    else feel.miss();
    dispatch({ type: 'move', dir });
  };

  // Arrow keys on web, only while the match is active (not under the pause, a popup or another screen).
  useEffect(() => {
    if (Platform.OS !== 'web' || !active) return;
    const onKey = (e: KeyboardEvent) => {
      const dir = KEYS[e.key];
      if (!dir || e.repeat) return;
      e.preventDefault();
      move(dir);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // The hint lights the best arrow for 2.2 s ("Acende por dois segundos a direção que rende mais").
  useEffect(() => {
    if (!state.hint) return;
    const t = setTimeout(() => dispatch({ type: 'clearHint' }), numerosArt.hintMs);
    return () => clearTimeout(t);
  }, [state.hint, dispatch]);

  const swipe = Gesture.Pan()
    .runOnJS(true)
    .enabled(active)
    .minDistance(T.swipeMin)
    .onEnd((e, success) => {
      if (!success) return;
      const { translationX: dx, translationY: dy } = e;
      if (Math.hypot(dx, dy) < T.swipeMin) return;
      move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up');
    });

  return (
    <View style={[styles.root, { width, gap: space.sm }]}>
      <Shake trigger={rejects}>
        <GestureDetector gesture={swipe}>
          <View>
            <Glossy
              tone={roles.material.cream}
              depth="panel"
              step={matchArt.numBoardStep}
              radius={T.grid.r}
              contentStyle={[
                styles.grid,
                { width: side - stroke.border * 2, padding: T.grid.pad, gap: T.grid.gap },
              ]}>
              {state.grid.map((v, i) => {
                if (v === 0) return <Socket key={i} size={cell} radius={T.cell.r} />;
                const fresh = last?.spawn === i;
                const merged = last?.merged.includes(i) ?? false;
                const tile = (
                  <Tile
                    size={cell - stroke.border * 2}
                    label={String(v)}
                    tone={toneOf(v)}
                    radius={T.cell.r}
                    step={T.cell.step}
                    fontSize={Math.round(cell * fontShare(v))}
                    // The step is drawn as a shadow; it must not grow the row (the grid stays square).
                    style={styles.noStep}
                  />
                );
                // New keys on the tiles that changed this move make them animate in.
                return fresh || merged ? (
                  <PopIn key={`${i}-${last?.n}`} duration={fresh ? motion.board.cellIn : motion.duration.pop}>
                    {tile}
                  </PopIn>
                ) : (
                  <View key={i}>{tile}</View>
                );
              })}
            </Glossy>
            {won && (
              <View style={styles.wonWrap} pointerEvents="none">
                <PopIn>
                  <Glossy
                    tone={semantic.feedback.success}
                    depth="chip"
                    step={numerosArt.won.step}
                    radius={numerosArt.won.r}
                    contentStyle={styles.won}>
                    <OutlinedText
                      variant="title"
                      outline={semantic.feedback.success.s}
                      style={styles.wonText}>
                      {copy.numeros.won}
                    </OutlinedText>
                  </Glossy>
                </PopIn>
              </View>
            )}
          </View>
        </GestureDetector>
      </Shake>
      <View style={[styles.arrows, { gap: space.xs }]}>
        {DIRS.map((d) => (
          <IconButton
            key={d}
            icon={ARROW_ICON[d]}
            intent={state.hint === d ? 'purchase' : 'neutral'}
            tone={state.hint === d ? undefined : ARROW_TONE}
            glyphColor={state.hint === d ? undefined : roles.ink.soft}
            size="md"
            silent
            disabled={!active}
            onPress={() => move(d)}
            accessibilityLabel={copy.numeros.dirs[d]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { alignItems: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  noStep: { marginBottom: 0 },
  arrows: { flexDirection: 'row' },
  wonWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: numerosArt.won.bottom,
    alignItems: 'center',
    zIndex: 2,
  },
  won: { paddingHorizontal: numerosArt.won.padX, paddingVertical: numerosArt.won.padY },
  wonText: { fontSize: numerosArt.won.font, lineHeight: numerosArt.won.font * font.lineHeight.snug },
});
