import Svg, { Ellipse, G, Polygon } from 'react-native-svg';

import { primitives, type Trio } from '../tokens';

export type IsoPiece = {
  /** Footprint on the floor (x = width, y = depth) and height, in design px. */
  w: number;
  d: number;
  h: number;
  /** Height above the floor where the piece starts (stacked boxes). */
  z?: number;
  tone: Trio;
};

// 2:1 isometric projection: x goes right-down, y goes left-down, z goes up.
const project = (x: number, y: number, z: number) => [x - y, (x + y) / 2 - z] as const;
const poly = (ps: (readonly [number, number])[]) => ps.map(([a, b]) => `${a},${b}`).join(' ');

/**
 * Isometric box (section 02 "Isométrico"): three visible faces, top in L, left face in B, right face in S,
 * light from the upper left, no black outline, round soft contact shadow on the floor.
 * Used only for showcase, shelf, props and scenes — never for the board or the HUD.
 * Pieces are drawn in order, so list them from the floor up.
 */
export function IsoBox({ pieces, size = 96 }: { pieces: IsoPiece[]; size?: number }) {
  const half = size / 2;
  return (
    <Svg width={size} height={size} viewBox={`${-half} ${-half * 1.25} ${size} ${size}`}>
      <Ellipse cx={0} cy={4} rx={half * 0.62} ry={half * 0.26} fill={primitives.overlay.shadow} />
      {pieces.map((p, i) => {
        const z = p.z ?? 0;
        const x0 = -p.w / 2;
        const y0 = -p.d / 2;
        const x1 = p.w / 2;
        const y1 = p.d / 2;
        const top = [
          project(x0, y0, z + p.h),
          project(x1, y0, z + p.h),
          project(x1, y1, z + p.h),
          project(x0, y1, z + p.h),
        ];
        const left = [
          project(x0, y1, z + p.h),
          project(x1, y1, z + p.h),
          project(x1, y1, z),
          project(x0, y1, z),
        ];
        const right = [
          project(x1, y0, z + p.h),
          project(x1, y1, z + p.h),
          project(x1, y1, z),
          project(x1, y0, z),
        ];
        return (
          <G key={i}>
            <Polygon points={poly(left)} fill={p.tone.b} />
            <Polygon points={poly(right)} fill={p.tone.s} />
            <Polygon points={poly(top)} fill={p.tone.l} />
          </G>
        );
      })}
    </Svg>
  );
}
