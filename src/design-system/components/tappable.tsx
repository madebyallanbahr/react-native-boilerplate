import type { ReactNode } from 'react';
import { Pressable, type Insets, type StyleProp, type ViewStyle } from 'react-native';

import { tapFeedback } from '../feedback';
import { hit } from '../tokens';

export type TappableProps = {
  onPress?: () => void;
  disabled?: boolean;
  /** Visual size of the piece; the touch area grows to `hit.min` (48) around it when smaller. */
  width?: number;
  height?: number;
  accessibilityLabel?: string;
  /** No tap sound: the action plays its own (a game move). */
  silent?: boolean;
  style?: StyleProp<ViewStyle>;
  children: (pressed: boolean) => ReactNode;
};

const slop = (size?: number) => (size && size < hit.min ? Math.ceil((hit.min - size) / 2) : 0);

/**
 * Pressable base for every tappable piece: exposes the pressed state to the glossy surface, keeps the
 * 48×48 minimum touch target and fires the tap sound. Disabled pieces get no press and no sound.
 */
export function Tappable({
  onPress,
  disabled,
  width,
  height,
  accessibilityLabel,
  silent,
  style,
  children,
}: TappableProps) {
  const h = slop(width);
  const v = slop(height);
  const hitSlop: Insets | undefined = h || v ? { left: h, right: h, top: v, bottom: v } : undefined;

  return (
    <Pressable
      onPress={onPress}
      onPressIn={disabled || silent ? undefined : tapFeedback}
      disabled={disabled}
      hitSlop={hitSlop}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: !!disabled }}
      style={style}>
      {({ pressed }) => children(pressed && !disabled)}
    </Pressable>
  );
}
