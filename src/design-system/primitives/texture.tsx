import { useId } from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Defs, Line, Pattern, Rect } from 'react-native-svg';

import { texture } from '../tokens';

type Stripe = { angle: number; line: number; gap: number; color: string };

export type TextureKind = 'paper' | 'wood' | 'stone' | 'isoGrid';

const LAYERS: Record<TextureKind, Stripe[]> = {
  paper: [texture.paper],
  wood: [texture.wood, texture.wood.second],
  stone: [texture.stone, texture.stone.second],
  isoGrid: [{ ...texture.isoGrid }],
};

/**
 * Fine stripes drawn in code (section 02 "Materiais"): under 8 % opacity, behind the content and never
 * over the shine. Only on panel, frame, board and background — never on buttons, chips, badges or tiles.
 * Place it as the first child of the surface; it fills the parent.
 */
export function Texture({ kind }: { kind: TextureKind }) {
  const id = useId().replace(/:/g, '');
  return (
    <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
      <Defs>
        {LAYERS[kind].map((s, i) => (
          <Pattern
            key={i}
            id={`${id}-${i}`}
            width={s.gap}
            height={s.gap}
            patternUnits="userSpaceOnUse"
            patternTransform={`rotate(${s.angle - 90})`}>
            <Line x1={0} y1={0} x2={0} y2={s.gap} stroke={s.color} strokeWidth={s.line} />
          </Pattern>
        ))}
      </Defs>
      {LAYERS[kind].map((_, i) => (
        <Rect key={i} width="100%" height="100%" fill={`url(#${id}-${i})`} />
      ))}
    </Svg>
  );
}
