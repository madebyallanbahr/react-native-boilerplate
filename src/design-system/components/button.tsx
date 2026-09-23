import { useEffect } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { ShineSweep } from '../motion-kit';
import { Glossy } from '../primitives/glossy';
import { Glow } from '../primitives/glow';
import { Icon, type IconName } from '../primitives/icon';
import { OutlinedText } from '../primitives/outlined-text';
import { component, motion, motionArt, semantic, state, type Trio } from '../tokens';
import { Tappable } from './tappable';

/**
 * Eight colour intents (section 05 "Variações"):
 * primary = play/send/confirm, one per screen · purchase = price in gems or reais · ad = always with the prize ·
 * danger = leave/delete/close · premium = no-ads and pack offers · secondary = back/cancel/hub ·
 * neutral = booster slot and counter box · disabled = off.
 */
export type ButtonIntent = keyof typeof semantic.action | 'neutral';
export type ButtonSize = 'sm' | 'md' | 'lg' | 'xl';

export const intentTone = (intent: ButtonIntent): Trio =>
  intent === 'neutral' ? semantic.surface.content : semantic.action[intent];

export type ButtonProps = {
  label: string;
  intent?: ButtonIntent;
  size?: ButtonSize;
  icon?: IconName;
  onPress?: () => void;
  disabled?: boolean;
  loading?: boolean;
  /** Glow marks the one thing ready to be tapped on the screen (max one per screen). */
  glow?: boolean;
  /** "Brilho passando": the featured purchase or claim while it waits (RESGATAR, Sem anúncios). */
  shine?: boolean;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function Button({
  label,
  intent = 'primary',
  size = 'lg',
  icon,
  onPress,
  disabled,
  loading,
  glow,
  shine,
  fullWidth,
  style,
}: ButtonProps) {
  const m = component.button[size];
  const off = disabled || intent === 'disabled';
  const tone = off ? semantic.action.disabled : intentTone(intent);
  const onCream = intent === 'neutral' && !off;

  const face = (pressed: boolean) => (
    <Glossy
      tone={tone}
      radius={m.r}
      step={m.step}
      pressed={pressed}
      flat={off}
      contentStyle={[styles.face, { height: m.h, paddingHorizontal: m.px }]}>
      {shine && !off && <ShineSweep active={!pressed && !loading} />}
      <View style={[styles.row, loading && styles.hidden]}>
        {icon && <Icon name={icon} size={m.font + 4} outline={onCream ? undefined : tone.s} />}
        <OutlinedText
          variant="label"
          outline={onCream ? undefined : tone.s}
          style={{ fontSize: m.font }}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.75}>
          {label}
        </OutlinedText>
      </View>
      {loading && <LoadingDots color={onCream ? semantic.text.onCream : semantic.text.onColor} />}
    </Glossy>
  );

  return (
    <Tappable
      onPress={loading ? undefined : onPress}
      disabled={off}
      height={m.h}
      accessibilityLabel={label}
      style={[fullWidth && styles.full, style]}>
      {(pressed) =>
        glow && !off ? (
          <Glow
            kind={
              intent === 'ad'
                ? 'ad'
                : intent === 'premium'
                  ? 'premium'
                  : intent === 'purchase'
                    ? 'reward'
                    : 'ready'
            }
            radius={m.r}
            active={!pressed}>
            {face(pressed)}
          </Glow>
        ) : (
          face(pressed)
        )
      }
    </Tappable>
  );
}

function LoadingDots({ color }: { color: string }) {
  return (
    <View style={styles.dots}>
      {Array.from({ length: state.loading.dots }, (_, i) => (
        <Dot key={i} index={i} color={color} />
      ))}
    </View>
  );
}

function Dot({ index, color }: { index: number; color: string }) {
  const reduced = useReducedMotion();
  const o = useSharedValue(1);
  useEffect(() => {
    if (reduced) return;
    const d = motion.duration.pop;
    o.value = withRepeat(withTiming(motionArt.loadingDotMin, { duration: d + index * (d / 3) }), -1, true);
    return () => cancelAnimation(o);
  }, [index, o, reduced]);
  const s = useAnimatedStyle(() => ({ opacity: o.value }));
  const size = state.loading.dotSize;
  return (
    <Animated.View
      style={[{ width: size, height: size, borderRadius: size / 2, backgroundColor: color }, s]}
    />
  );
}

const styles = StyleSheet.create({
  face: { alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: component.button.gap },
  hidden: { opacity: 0 },
  dots: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: state.loading.dotSize / 2,
  },
  full: { alignSelf: 'stretch' },
});
