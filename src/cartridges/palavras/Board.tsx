import { useEffect, useRef, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Line, Polyline } from 'react-native-svg';

import { copy } from '@/copy/pt-BR';
import {
  component,
  ease,
  font,
  Glossy,
  motion,
  OutlinedText,
  palavrasArt,
  pct,
  PopIn,
  radius,
  roles,
  semantic,
  Shake,
  Socket,
  space,
  stroke,
  Tile,
  useSpin,
  type Trio,
} from '@/design-system';

import type { BoardProps } from '../types';
import { solvePalavras } from './layout';
import { judge, nextWord, PALAVRAS, roundOf, spell, type PalavrasAction, type PalavrasState } from './logic';

const D = component.wordDiamond;
const A = palavrasArt;
type Point = { x: number; y: number };
type Mode = 'drag' | 'tap' | null;
/** Height budget of the clue card: two caption lines + padding + border + step. */
const CLUE_H = 44;

/**
 * Palavras board (section 07): the answer rows in a cream panel, the band with the word being spelled, and
 * the diamond at the bottom (thumb reach). Drag across the letters, or tap them one by one and tap the last
 * again (green halo) to submit. Everything scales with the screen, as in the design's full-screen match.
 */
export function PalavrasBoard({
  state,
  dispatch,
  feel,
  width,
  height,
  active,
}: BoardProps<PalavrasState, PalavrasAction>) {
  const screen = useWindowDimensions();
  const round = roundOf(state);
  const next = nextWord(state);
  const clue = next && state.hintFor === next.w ? next.clue : null;
  const L = solvePalavras({
    width,
    height: height || screen.height * 0.6,
    screen,
    words: round.words.map((x) => x.w),
    clue: !!clue,
    clueHeight: CLUE_H,
  });
  const side = L.side;

  // Selection and mode belong to one arrangement of letters: a shuffle (spins++) resets both.
  const [trace, setTrace] = useState<{ spins: number; sel: number[]; mode: Mode }>({
    spins: state.spins,
    sel: [],
    mode: null,
  });
  const live = trace.spins === state.spins;
  const sel = live ? trace.sel : [];
  const mode = live ? trace.mode : null;
  const [finger, setFinger] = useState<Point | null>(null);
  const [flash, setFlash] = useState<{ kind: 'bad'; path: number[] } | { kind: 'dupe'; word: string } | null>(
    null,
  );
  /** Increments on every rejected submit: drives the shake. */
  const [rejects, setRejects] = useState(0);
  // Mirrors for the gesture callbacks, which fire between renders.
  const traceRef = useRef(trace);
  const moved = useRef(false);
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  const later = (ms: number, fn: () => void) => {
    const t = setTimeout(() => {
      timers.current.delete(t);
      fn();
    }, ms);
    timers.current.add(t);
  };

  const centre = (i: number): Point => ({ x: D.slots[i][0] * side, y: D.slots[i][1] * side });

  const setBoth = (nextSel: number[], nextMode: Mode) => {
    const t = { spins: state.spins, sel: nextSel, mode: nextMode };
    traceRef.current = t;
    setTrace(t);
  };
  const current = () => {
    const t = traceRef.current;
    return t.spins === state.spins ? t : { spins: state.spins, sel: [] as number[], mode: null as Mode };
  };

  const hit = (p: Point) => {
    let best = -1;
    let bd = D.hitRadius * side;
    for (let i = 0; i < D.slots.length; i++) {
      const c = centre(i);
      const d = Math.hypot(p.x - c.x, p.y - c.y);
      if (d < bd) {
        bd = d;
        best = i;
      }
    }
    return best;
  };

  /** Adds a letter, or steps back when the finger returns to the previous one. */
  const push = (i: number) => {
    const { sel: s, mode: m } = current();
    if (s[s.length - 1] === i) return;
    const at = s.indexOf(i);
    if (at >= 0) {
      if (at === s.length - 2) setBoth(s.slice(0, -1), m);
      return;
    }
    setBoth([...s, i], m);
  };

  const submit = () => {
    const path = current().sel;
    setBoth([], null);
    setFinger(null);
    if (path.length === 0) return;
    const verdict = judge(state, path);
    if (verdict === 'found') feel.correct(PALAVRAS.payPerWord, 'gems');
    if (verdict === 'repeat') {
      feel.repeat();
      setFlash({ kind: 'dupe', word: spell(state, path) });
      setRejects((n) => n + 1);
      later(motion.duration.shake, () => setFlash(null));
    }
    if (verdict === 'invalid') {
      // "Palavra inexistente joga diamante e faixa em vermelho".
      feel.wrong();
      setFlash({ kind: 'bad', path });
      setRejects((n) => n + 1);
      later(motion.duration.shake, () => setFlash(null));
    }
    dispatch({ type: 'submit', path });
  };

  // Gesture callbacks run on touch, never during render; reading the refs there is the gesture-handler
  // pattern the compiler rule cannot see through.
  /* eslint-disable react-hooks/refs */
  const pan = Gesture.Pan()
    .runOnJS(true)
    .enabled(active)
    .minDistance(0)
    .onBegin((e) => {
      if (!next) return;
      const p = { x: e.x, y: e.y };
      const i = hit(p);
      const { sel: s, mode: m } = current();
      if (m === 'tap') {
        // Tap mode: tap letters one by one; the last letter again (or outside) sends the word.
        moved.current = false;
        if (i < 0 || i === s[s.length - 1]) submit();
        else push(i);
        return;
      }
      if (i < 0) return;
      moved.current = false;
      setBoth([i], 'drag');
      setFinger(p);
    })
    .onUpdate((e) => {
      const { sel: s, mode: m } = current();
      if (!m) return;
      const p = { x: e.x, y: e.y };
      const i = hit(p);
      if (i >= 0 && i !== s[s.length - 1]) {
        moved.current = true;
        push(i);
      }
      if (m === 'drag') setFinger(p);
    })
    .onFinalize(() => {
      const { sel: s, mode: m } = current();
      if (m === 'tap') {
        // Dragging from tap mode sends like a normal drag.
        if (moved.current) submit();
        return;
      }
      if (m !== 'drag') return;
      // A press without dragging switches to tap mode.
      if (!moved.current && s.length <= 1) {
        setBoth(s, 'tap');
        setFinger(null);
        return;
      }
      submit();
    });
  /* eslint-enable react-hooks/refs */

  const bad = flash?.kind === 'bad';
  const traceTone = bad ? semantic.feedback.error : semantic.feedback.info;
  const band = bad ? flash.path : sel;
  const head = sel[sel.length - 1];
  const points = sel.map((i) => centre(i));
  const letterFont = Math.round(L.letter * pct(D.letter.font));
  const chip = L.band - D.chip.step - stroke.border * 2;
  const chipFont = Math.round(L.band * pct(D.cell.font));

  const spin = useSpin(D.plate.rotate + state.spins * D.plate.shuffleSpin, A.spinMs);

  const half = Math.ceil(round.words.length / 2);
  const columns = L.columns === 1 ? [round.words] : [round.words.slice(0, half), round.words.slice(half)];

  return (
    <View style={[styles.root, { width, height: height || undefined }]}>
      <View style={[styles.top, { gap: L.gap }]}>
        <Glossy
          tone={roles.material.cream}
          depth="card"
          step={A.panel.step}
          radius={A.panel.r}
          contentStyle={[styles.columns, { padding: L.panelPad, gap: A.columnGap }]}>
          {columns.map((list, c) => (
            <View key={c} style={[styles.rows, { gap: L.rowGap }]}>
              {list.map(({ w }) => (
                <Shake key={w} trigger={flash?.kind === 'dupe' && flash.word === w ? rejects : 0}>
                  <AnswerRow
                    word={w}
                    cell={L.cell}
                    found={state.found.includes(w)}
                    revealed={state.revealed.includes(w)}
                    peek={state.peek[w] ?? 0}
                    flash={flash?.kind === 'dupe' && flash.word === w}
                  />
                </Shake>
              ))}
            </View>
          ))}
        </Glossy>

        {clue && (
          <Glossy
            tone={roles.material.cream}
            depth="chip"
            step={A.clue.step}
            radius={radius.slot}
            style={styles.clue}
            contentStyle={styles.clueBody}>
            <Glossy
              tone={semantic.action.purchase}
              depth="chip"
              step={0}
              radius={radius.chip}
              contentStyle={styles.clueDisc}>
              <OutlinedText variant="caption" outline={semantic.action.purchase.s}>
                ?
              </OutlinedText>
            </Glossy>
            <OutlinedText
              variant="caption"
              color={roles.ink.strong}
              numberOfLines={A.clue.lines}
              style={styles.flex}>
              {copy.palavras.clue(clue)}
            </OutlinedText>
          </Glossy>
        )}

        <View style={[styles.band, { height: L.band, gap: D.chip.gap }]}>
          {band.length === 0 ? (
            <View style={[styles.hintPill, { borderColor: A.hintPill.edge, backgroundColor: D.plate.fill }]}>
              <OutlinedText variant="caption" color={roles.white} outline={semantic.feedback.info.s}>
                {copy.palavras.dragHint}
              </OutlinedText>
            </View>
          ) : (
            band.map((i, k) => (
              <PopIn key={`${i}-${k}`} duration={motion.board.chipIn}>
                <Glossy
                  tone={traceTone}
                  depth="chip"
                  step={D.chip.step}
                  radius={D.chip.r}
                  contentStyle={[styles.centerBox, { width: chip, height: chip }]}>
                  <OutlinedText
                    variant="counter"
                    outline={traceTone.s}
                    style={{ fontSize: chipFont, lineHeight: chipFont * font.lineHeight.snug }}>
                    {state.pool[i]}
                  </OutlinedText>
                </Glossy>
              </PopIn>
            ))
          )}
        </View>
      </View>

      <Shake trigger={bad ? rejects : 0}>
        <GestureDetector gesture={pan}>
          <View style={{ width: side, height: side }}>
            <Animated.View
              pointerEvents="none"
              style={[
                styles.plate,
                {
                  top: side * pct(D.plate.inset),
                  left: side * pct(D.plate.inset),
                  right: side * pct(D.plate.inset),
                  bottom: side * pct(D.plate.inset),
                  borderRadius: A.plate.r,
                  borderColor: A.plate.edge,
                  backgroundColor: D.plate.fill,
                  boxShadow: A.plate.shine,
                },
                spin,
              ]}
            />
            <IdleRing side={side} on={active && sel.length === 0} />
            <View style={StyleSheet.absoluteFill} pointerEvents="none">
              <Svg width={side} height={side}>
                {points.length > 1 && (
                  <Polyline
                    points={points.map((p) => `${p.x},${p.y}`).join(' ')}
                    fill="none"
                    stroke={D.trace.color}
                    strokeOpacity={D.trace.alpha}
                    strokeWidth={D.trace.width}
                    strokeLinecap={D.trace.cap}
                    strokeLinejoin={D.trace.join}
                  />
                )}
                {mode === 'drag' && finger && points.length > 0 && (
                  <Line
                    x1={points[points.length - 1].x}
                    y1={points[points.length - 1].y}
                    x2={finger.x}
                    y2={finger.y}
                    stroke={D.trace.color}
                    strokeOpacity={D.band.alpha}
                    strokeWidth={D.band.width}
                    strokeLinecap={D.trace.cap}
                  />
                )}
              </Svg>
            </View>
            {state.pool.map((ch, i) => {
              const on = sel.includes(i);
              const isHead = on && i === head;
              // Invalid word: the whole diamond turns red ("diaStates · recusada").
              const tone: Trio = bad
                ? semantic.feedback.error
                : on
                  ? semantic.feedback.info
                  : roles.material.cream;
              const onColor = bad || on;
              const c = centre(i);
              const scale = isHead ? D.head.scale : on ? D.link.scale : 1;
              return (
                <View
                  key={i}
                  pointerEvents="none"
                  style={[
                    styles.letterBox,
                    { left: c.x - L.letter / 2, top: c.y - L.letter / 2, width: L.letter, height: L.letter },
                    { transform: [{ scale }] },
                  ]}>
                  {isHead && (
                    <View
                      style={[
                        styles.ring,
                        {
                          margin: -D.head.ring,
                          borderRadius: D.letter.r + D.head.ring,
                          borderWidth: D.head.ring,
                          borderColor: mode === 'tap' ? D.tapReady.color : semantic.feedback.info.b,
                        },
                      ]}
                    />
                  )}
                  <Glossy
                    tone={tone}
                    depth="chip"
                    step={D.letter.step}
                    radius={D.letter.r}
                    contentStyle={[
                      styles.centerBox,
                      {
                        width: L.letter - stroke.border * 2,
                        height: L.letter - stroke.border * 2 - D.letter.step,
                      },
                    ]}>
                    <OutlinedText
                      variant="counter"
                      outline={onColor ? tone.s : undefined}
                      color={onColor ? undefined : roles.ink.strong}
                      style={{ fontSize: letterFont, lineHeight: letterFont * font.lineHeight.snug }}>
                      {ch}
                    </OutlinedText>
                  </Glossy>
                </View>
              );
            })}
          </View>
        </GestureDetector>
      </Shake>
    </View>
  );
}

/**
 * One answer row (section 07 "Ficha de resposta"): a closed cell is a sunken socket with a dot (it tells the
 * length without revealing anything); an open cell rises with the letter — green when found, cyan when
 * revealed by a power; the row turns gold when the player spells it again.
 */
function AnswerRow({
  word,
  cell,
  found,
  revealed,
  peek,
  flash,
}: {
  word: string;
  cell: number;
  found: boolean;
  revealed: boolean;
  peek: number;
  flash: boolean;
}) {
  // The design radius (8) is for a 28px cell; keep the proportion when the cells shrink.
  const r = Math.round((D.cell.r * cell) / D.cell.size);
  return (
    <View style={[styles.row, { gap: D.cell.gap }]}>
      {word.split('').map((ch, i) => {
        const open = found || i < peek;
        if (!open) return <Socket key={i} size={cell} radius={r} />;
        const tone = flash
          ? semantic.tile.alreadyFound
          : found && !revealed
            ? semantic.tile.found
            : semantic.tile.revealed;
        // Cells open in cascade (ifCell, 45 ms per letter).
        return (
          <PopIn key={`${i}-open`} delay={i * motion.board.cellStagger} duration={motion.board.cellIn}>
            <Tile
              size={cell - stroke.border * 2}
              label={ch}
              tone={tone}
              radius={r}
              step={D.cell.step}
              fontSize={Math.round(cell * pct(D.cell.font))}
            />
          </PopIn>
        );
      })}
    </View>
  );
}

/** "Ocioso": the diamond's ring breathes while nothing is selected; it stops at the first touch. */
function IdleRing({ side, on }: { side: number; on: boolean }) {
  const reduced = useReducedMotion();
  const p = useSharedValue(0);
  const run = on && !reduced;
  useEffect(() => {
    if (!run) return;
    p.value = 0;
    p.value = withRepeat(
      withTiming(1, { duration: motion.board.idleRing / 2, easing: ease('inOut') }),
      -1,
      true,
    );
    return () => cancelAnimation(p);
  }, [p, run]);
  const R = A.ring;
  const s = useAnimatedStyle(() => ({
    opacity: run ? R.alpha[0] + (R.alpha[1] - R.alpha[0]) * p.value : 0,
    transform: [{ rotate: `${R.turn}deg` }, { scale: 1 + (R.scale - 1) * p.value }],
  }));
  const inset = side * pct(R.inset);
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.idleRing,
        { top: inset, left: inset, right: inset, bottom: inset, borderRadius: R.r },
        s,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  root: { alignItems: 'center', justifyContent: 'space-between' },
  top: { alignItems: 'center', alignSelf: 'stretch' },
  columns: { flexDirection: 'row', alignItems: 'flex-start' },
  rows: { alignItems: 'flex-start' },
  row: { flexDirection: 'row' },
  clue: { alignSelf: 'stretch' },
  clueBody: { flexDirection: 'row', alignItems: 'center', gap: space.xs, padding: space.xs },
  clueDisc: {
    width: A.clue.disc - stroke.border * 2,
    height: A.clue.disc - stroke.border * 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flex: { flex: 1 },
  band: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  hintPill: {
    borderRadius: radius.chip,
    borderWidth: stroke.border,
    borderStyle: 'dashed',
    paddingHorizontal: A.hintPill.padX,
    paddingVertical: A.hintPill.padY,
  },
  centerBox: { alignItems: 'center', justifyContent: 'center' },
  plate: { position: 'absolute', borderWidth: stroke.border },
  letterBox: { position: 'absolute' },
  ring: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  idleRing: { position: 'absolute', borderWidth: stroke.border, borderColor: semantic.text.onApp },
});
