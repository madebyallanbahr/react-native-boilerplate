import { StyleSheet } from 'react-native';

import { copy } from '@/copy/pt-BR';
import {
  Glossy,
  Glow,
  Icon,
  layout,
  matchArt,
  motion,
  Panel,
  PopIn,
  radius,
  semantic,
  stroke,
  Tappable,
  type Trio,
} from '@/design-system';

import type { BoardProps } from '../types';
import { DEMO, isHit, type DemoAction, type DemoState, type Kind } from './logic';

const TONE: Record<Kind, Trio> = {
  leaf: semantic.feedback.success,
  heart: semantic.surface.badgeNew,
  droplet: semantic.feedback.info,
  flame: semantic.feedback.error,
};

/** Demo board: 5×5 glossy pieces on a cream board; the hint glows. */
export function DemoBoard({ state, dispatch, feel, width }: BoardProps<DemoState, DemoAction>) {
  const b = layout.board;
  // Board = panel border + padding; each piece adds its own border around the content size.
  const inner = width - b.pad * 2 - stroke.border * 2;
  const cell = Math.floor((inner - b.cellGap * (DEMO.size - 1)) / DEMO.size) - stroke.border * 2;

  return (
    <Panel
      material="cream"
      style={{ width }}
      contentStyle={[styles.grid, { gap: b.cellGap, padding: b.pad }]}>
      {state.cells.map((k, i) => {
        const tone = TONE[k];
        const piece = (pressed: boolean) => (
          <Glossy
            tone={tone}
            depth="chip"
            radius={radius.slot}
            pressed={pressed}
            contentStyle={[styles.cell, { width: cell, height: cell }]}>
            <Icon name={k} size={Math.round(cell * matchArt.pieceIcon)} outline={tone.s} />
          </Glossy>
        );
        return (
          <PopIn key={`${i}-${k}`} duration={motion.board.cellIn}>
            <Tappable
              width={cell}
              height={cell}
              accessibilityLabel={copy.demo.pieces[k]}
              onPress={() => {
                // A miss is a valid move worth nothing (it spends a move); only a hit scores.
                if (isHit(state, i)) feel.correct(DEMO.pointsPerTile);
                else feel.miss();
                dispatch({ type: 'tap', index: i });
              }}>
              {(pressed) =>
                state.hint === i ? (
                  <Glow kind="ready" radius={radius.slot} active={!pressed}>
                    {piece(pressed)}
                  </Glow>
                ) : (
                  piece(pressed)
                )
              }
            </Tappable>
          </PopIn>
        );
      })}
    </Panel>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { alignItems: 'center', justifyContent: 'center' },
});
