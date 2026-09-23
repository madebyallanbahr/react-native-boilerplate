import {
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

import { font, semantic, stroke } from '../tokens';

/** The six type steps of section 02/13, plus `small` and `micro` for notes and HUD labels. */
export const textVariants = {
  display: {
    fontFamily: font.family.display,
    fontSize: font.size.display,
    lineHeight: font.size.display * font.lineHeight.tight,
  },
  title: { fontFamily: font.family.display, fontSize: font.size.title, lineHeight: font.size.title * 1.1 },
  counter: {
    fontFamily: font.family.display,
    fontSize: font.style.counter.size,
    lineHeight: font.style.counter.size * 1.15,
  },
  label: {
    fontFamily: font.family.ui,
    fontSize: font.style.label.size,
    textTransform: 'uppercase',
    letterSpacing: font.style.label.size * font.tracking.caps * 0.5,
  },
  body: {
    fontFamily: font.family.body,
    fontSize: font.size.body,
    lineHeight: font.size.body * font.lineHeight.relaxed,
  },
  small: {
    fontFamily: font.family.bodyStrong,
    fontSize: font.size.small,
    lineHeight: font.size.small * font.lineHeight.normal,
  },
  caption: {
    fontFamily: font.family.ui,
    fontSize: font.size.caption,
    lineHeight: font.size.caption * font.lineHeight.snug,
  },
  micro: {
    fontFamily: font.family.ui,
    fontSize: font.size.micro,
    textTransform: 'uppercase',
    letterSpacing: font.size.micro * font.tracking.caps,
  },
} satisfies Record<string, TextStyle>;

export type TextVariant = keyof typeof textVariants;

export type OutlinedTextProps = Omit<TextProps, 'style'> & {
  variant?: TextVariant;
  /** The S tone of the surface behind. Omit for text on cream or on the app background. */
  outline?: string;
  /** Outline width; 2px by default, 1.5px for small text. */
  outlineWidth?: number;
  /** Text colour. Defaults to white when outlined, otherwise the cream ink. */
  color?: string;
  /** Solid 3D step under display text (section 02: "contorno 2px + degrau 3px"). */
  step?: number;
  style?: StyleProp<TextStyle>;
  containerStyle?: StyleProp<ViewStyle>;
};

const OFFSETS = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
  [-0.7, -0.7],
  [0.7, -0.7],
  [-0.7, 0.7],
  [0.7, 0.7],
] as const;

/**
 * Text as the design draws it. On colour: white with a 2px outline in the S tone, never with opacity.
 * RN has one shadow per Text, so the outline stacks copies with offset shadows (theme `outline()` helper).
 */
export function OutlinedText({
  variant = 'body',
  outline,
  outlineWidth,
  color,
  step,
  style,
  containerStyle,
  children,
  ...rest
}: OutlinedTextProps) {
  const base = [textVariants[variant], style];
  const fill = color ?? (outline ? semantic.text.onColor : semantic.text.onCream);

  if (!outline) {
    return (
      <Text {...rest} style={[base, { color: fill }]}>
        {children}
      </Text>
    );
  }

  const w = outlineWidth ?? (variant === 'caption' || variant === 'micro' ? stroke.textSmall : stroke.text);
  const copy = (dx: number, dy: number, key: string) => (
    <Text
      key={key}
      {...rest}
      aria-hidden
      style={[
        base,
        styles.copy,
        {
          color: outline,
          textShadowColor: outline,
          textShadowRadius: 0,
          textShadowOffset: { width: dx, height: dy },
        },
      ]}>
      {children}
    </Text>
  );

  return (
    <View style={containerStyle}>
      {step ? copy(0, step + w, 'step') : null}
      {OFFSETS.map(([x, y], i) => copy(x * w, y * w, String(i)))}
      <Text {...rest} style={[base, { color: fill }]}>
        {children}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  copy: { position: 'absolute', left: 0, right: 0, top: 0 },
});
