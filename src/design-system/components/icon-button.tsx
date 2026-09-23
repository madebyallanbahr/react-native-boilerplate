import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { Glossy } from '../primitives/glossy';
import { Icon, type IconName } from '../primitives/icon';
import { component, pct, radius, semantic, type Trio } from '../tokens';
import { intentTone, type ButtonIntent } from './button';
import { Tappable } from './tappable';

export type IconButtonProps = {
  icon: IconName;
  intent?: ButtonIntent;
  size?: 'sm' | 'md' | 'lg';
  /** Round piece (close X, settings on the hub top bar). */
  round?: boolean;
  onPress?: () => void;
  disabled?: boolean;
  accessibilityLabel: string;
  /** Custom trio (a game's arrow buttons); overrides the intent colour. */
  tone?: Trio;
  /** Glyph colour on a light tone (defaults to the cream ink). */
  glyphColor?: string;
  silent?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** Square or round icon button (component.iconBtn): icon at 56 % of the block, white with outline on colour. */
export function IconButton({
  icon,
  intent = 'secondary',
  size = 'md',
  round,
  onPress,
  disabled,
  accessibilityLabel,
  tone: toneOverride,
  glyphColor,
  silent,
  style,
}: IconButtonProps) {
  const px = component.iconBtn[size];
  const off = disabled || intent === 'disabled';
  const tone = off ? semantic.action.disabled : (toneOverride ?? intentTone(intent));
  const onCream = (intent === 'neutral' || (toneOverride != null && glyphColor != null)) && !off;

  return (
    <Tappable
      onPress={onPress}
      disabled={off}
      width={px}
      height={px}
      accessibilityLabel={accessibilityLabel}
      silent={silent}
      style={style}>
      {(pressed) => (
        <Glossy
          tone={tone}
          depth="chip"
          step={component.iconBtn.step}
          radius={round ? radius.chip : component.iconBtn.r}
          pressed={pressed}
          flat={off}
          contentStyle={[styles.face, { width: px, height: px }]}>
          <Icon
            name={icon}
            size={Math.round(px * pct(component.iconBtn.icon))}
            outline={onCream ? undefined : tone.s}
            color={onCream ? glyphColor : undefined}
          />
        </Glossy>
      )}
    </Tappable>
  );
}

const styles = StyleSheet.create({
  face: { alignItems: 'center', justifyContent: 'center' },
});
