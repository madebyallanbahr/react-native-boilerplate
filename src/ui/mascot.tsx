import { useEffect } from 'react';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { component, ease, Glossy, hubArt, Icon, motion, pct, radius, roles } from '@/design-system';

/**
 * Mascot placeholder (section 11: 440×440 art for the opening, the daily reward and the connection gate).
 * Bobs 6px while waiting (motion "bob"). Replace the inside with the painted mascot when the art lands.
 */
export function Mascot({ size = hubArt.mascot }: { size?: number }) {
  const reduced = useReducedMotion();
  const y = useSharedValue(0);
  useEffect(() => {
    if (reduced) return;
    y.value = withRepeat(
      withTiming(-hubArt.bob, { duration: motion.duration.bob / 2, easing: ease('inOut') }),
      -1,
      true,
    );
    return () => cancelAnimation(y);
  }, [reduced, y]);
  const s = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  const tone = roles.popupTab.reward;
  return (
    <Animated.View style={s}>
      <Glossy
        tone={tone}
        depth="panel"
        radius={radius.popup}
        contentStyle={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="gamepad-2" size={Math.round(size * pct(component.iconBtn.icon))} outline={tone.s} />
      </Glossy>
    </Animated.View>
  );
}
