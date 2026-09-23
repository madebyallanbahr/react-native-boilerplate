import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

import { Glossy } from '../primitives/glossy';
import { Texture } from '../primitives/texture';
import { component, primitives } from '../tokens';

export type PanelMaterial = 'cream' | 'wood' | 'stone';

const TONE = { cream: primitives.cream, wood: primitives.wood, stone: primitives.gray } as const;
const TEXTURE = { cream: 'paper', wood: 'wood', stone: 'stone' } as const;

/**
 * Panel (component.panel): a material surface with one texture, 22 radius and the 8px panel step.
 * Cream holds content, wood frames it, stone is neutral. Cream goes inside wood, never the reverse.
 */
export function Panel({
  material = 'cream',
  style,
  contentStyle,
  children,
}: {
  material?: PanelMaterial;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  children?: ReactNode;
}) {
  const p = component.panel;
  return (
    <Glossy
      tone={TONE[material]}
      depth="panel"
      radius={p.r}
      style={style}
      contentStyle={[{ padding: p.pad, gap: p.gap }, contentStyle]}>
      <Texture kind={TEXTURE[material]} />
      {children}
    </Glossy>
  );
}
