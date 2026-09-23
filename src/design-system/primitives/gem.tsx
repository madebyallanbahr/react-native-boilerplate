import { useId } from 'react';
import { View } from 'react-native';
import Svg, { Defs, LinearGradient, Polygon, Rect, Stop } from 'react-native-svg';

import { component, gemArt } from '../tokens';

export type GemSize = 'xs' | 'sm' | 'md' | 'lg';

const pts = (xs: readonly number[]) => {
  const out: string[] = [];
  for (let i = 0; i < xs.length; i += 2) out.push(`${xs[i]},${xs[i + 1]}`);
  return out.join(' ');
};

/** Inset of the coloured body inside the outline silhouette (MatchHud: `inset: 8%`). */
const INSET = 8;
const inner = (x: number, y: number) => [
  INSET + (x * (100 - 2 * INSET)) / 100,
  INSET + (y * (100 - 2 * INSET)) / 100,
];
const innerPts = (xs: readonly number[]) => {
  const out: number[] = [];
  for (let i = 0; i < xs.length; i += 2) out.push(...inner(xs[i], xs[i + 1]));
  return pts(out);
};

const W = gemArt.waist;

/**
 * The gem — the only currency (section 09): five sides, flat table on top, waist at 37 %,
 * point at the bottom. Amber, 2px outline in #A85400. Never spins, never changes colour per category.
 * Sizes: xs 16 (price chip), sm 22 (wallet), md 34 (shop, daily, end of match), lg 56 (packs, buy popup).
 */
export function GemIcon({ size = 'sm' }: { size?: GemSize | number }) {
  const px = typeof size === 'number' ? size : component.gem[size];
  // Gradient ids are document-global on web: each gem needs its own.
  const id = `gem${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  // The View keeps the svg in the RN stacking order on web (a bare <svg> paints under absolute siblings).
  return (
    <View style={{ width: px, height: px }}>
      <Svg width={px} height={px} viewBox="0 0 100 100">
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            {gemArt.body.map((c, i) => (
              <Stop key={c} offset={gemArt.bodyStops[i]} stopColor={c} />
            ))}
          </LinearGradient>
        </Defs>
        <Polygon points={pts(gemArt.silhouette)} fill={gemArt.outline} />
        <Polygon points={innerPts(gemArt.silhouette)} fill={`url(#${id})`} />
        <Polygon points={innerPts([24, 3, 76, 3, 80, W, 20, W])} fill={gemArt.table} />
        <Polygon points={innerPts([1, W, 50, W, 50, 98])} fill={gemArt.crownLight} />
        <Polygon points={innerPts([50, W, 99, W, 50, 98])} fill={gemArt.crownShade} />
        <Rect
          x={inner(1, 0)[0]}
          y={inner(0, W - 2)[1]}
          width={100 - 2 * INSET - 2}
          height={3}
          fill={gemArt.girdle}
        />
        <Polygon points={innerPts([30, 9, 36, 17, 30, 25, 24, 17])} fill={gemArt.sparkle} />
      </Svg>
    </View>
  );
}
