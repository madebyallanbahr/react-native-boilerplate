import { useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { copy } from '@/copy/pt-BR';

import { formatCompact } from '../format';
import { useGemTarget } from '../coin-fly';
import { useWalletCount } from '../motion-kit';
import { GemIcon } from '../primitives/gem';
import { Glass } from '../primitives/glass';
import { Glossy } from '../primitives/glossy';
import { OutlinedText } from '../primitives/outlined-text';
import { component, pieceArt, radius, roles, space } from '../tokens';
import { Tappable } from './tappable';

/**
 * Wallet (component.wallet, section 03 top bar): dark glass pill with the gem, the amount and a green "+"
 * that opens the shop. Icon and number always together. `target` (the screen is focused) makes it the wallet
 * where collected gems fly to; the number counts and the pill pops when they land.
 */
export function Wallet({ amount, onAdd, target }: { amount: number; onAdd?: () => void; target?: boolean }) {
  const w = component.wallet;
  const plus = roles.plus;
  const gemRef = useRef<View>(null);
  const holding = useGemTarget(gemRef, target);
  const { shown, pulse } = useWalletCount(amount, holding);
  const pill = (
    <Animated.View style={pulse}>
      <Glass radius={w.r} style={styles.pill}>
        <View ref={gemRef} collapsable={false}>
          <GemIcon size={w.gem} />
        </View>
        <OutlinedText variant="counter" color={roles.white} style={styles.amount}>
          {formatCompact(shown)}
        </OutlinedText>
        {onAdd && (
          <Glossy tone={plus} depth="chip" step={0} radius={radius.chip} contentStyle={styles.plus}>
            <OutlinedText variant="caption" outline={plus.s} style={styles.plusText}>
              +
            </OutlinedText>
          </Glossy>
        )}
      </Glass>
    </Animated.View>
  );

  if (!onAdd) return pill;
  return (
    <Tappable onPress={onAdd} height={w.h} accessibilityLabel={copy.ds.walletA11y(formatCompact(amount))}>
      {() => pill}
    </Tappable>
  );
}

const styles = StyleSheet.create({
  pill: {
    minHeight: component.wallet.h,
    flexDirection: 'row',
    alignItems: 'center',
    gap: component.wallet.gap,
    paddingVertical: space.hair,
    paddingLeft: space.hair,
    paddingRight: component.wallet.px,
  },
  amount: { fontSize: component.wallet.font, lineHeight: component.wallet.h - space.xxs },
  plus: {
    width: pieceArt.wallet.plus,
    height: pieceArt.wallet.plus,
    alignItems: 'center',
    justifyContent: 'center',
  },
  plusText: { fontSize: pieceArt.wallet.plusFont, lineHeight: pieceArt.wallet.plus - space.xxs },
});
