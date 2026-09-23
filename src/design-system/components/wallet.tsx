import { StyleSheet } from 'react-native';

import { formatCompact } from '../format';
import { GemIcon } from '../primitives/gem';
import { Glass } from '../primitives/glass';
import { Glossy } from '../primitives/glossy';
import { OutlinedText } from '../primitives/outlined-text';
import { component, primitives, radius } from '../tokens';
import { Tappable } from './tappable';

/**
 * Wallet (component.wallet, section 03 top bar): dark glass pill with the gem, the amount and a green "+"
 * that opens the shop. Icon and number always together.
 */
export function Wallet({ amount, onAdd }: { amount: number; onAdd?: () => void }) {
  const w = component.wallet;
  const pill = (
    <Glass radius={w.r} style={styles.pill}>
      <GemIcon size={w.gem + 2} />
      <OutlinedText variant="counter" color={primitives.white} style={styles.amount}>
        {formatCompact(amount)}
      </OutlinedText>
      {onAdd && (
        <Glossy tone={primitives.green} depth="chip" step={0} radius={radius.chip} contentStyle={styles.plus}>
          <OutlinedText variant="caption" outline={primitives.green.s} style={styles.plusText}>
            +
          </OutlinedText>
        </Glossy>
      )}
    </Glass>
  );

  if (!onAdd) return pill;
  return (
    <Tappable onPress={onAdd} height={w.h} accessibilityLabel={`${formatCompact(amount)} gemas, abrir loja`}>
      {() => pill}
    </Tappable>
  );
}

const styles = StyleSheet.create({
  pill: {
    height: component.wallet.h + 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: component.wallet.gap,
    paddingLeft: 2,
    paddingRight: component.wallet.px - 6,
  },
  amount: { fontSize: component.wallet.font + 1, lineHeight: component.wallet.h },
  plus: { width: 18, height: 18, alignItems: 'center', justifyContent: 'center' },
  plusText: { fontSize: 12, lineHeight: 14 },
});
