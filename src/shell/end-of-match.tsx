import { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { copy } from '@/copy/pt-BR';
import {
  Button,
  flyGems,
  formatFull,
  GemIcon,
  Glass,
  Glossy,
  matchArt,
  motion,
  OutlinedText,
  radius,
  roles,
  space,
  stroke,
} from '@/design-system';
import { PopupScreen } from '@/ui/popup-screen';

import type { EndState } from './use-match';

type Props = {
  end: EndState;
  busy: boolean;
  onDouble: () => void;
  onAgain: () => void;
  onHub: () => void;
  onOther: () => void;
};

/**
 * End of match (section 06 "Fim de partida"): gold rays behind the popup, three medals on the wood frame,
 * the cream score block (score, record, gems won), "▶ ×2 GEMAS" (cyan, optional), JOGAR DE NOVO (the one
 * green action, glowing) and HUB · OUTRO JOGO in wood. No X: those two are the exits.
 */
export function EndOfMatch({ end, busy, onDouble, onAgain, onHub, onOther }: Props) {
  const won = end.outcome.stars > 0;
  const gem = useRef<View>(null);
  // The gems won (and the ×2) fly to the HUD wallet after the popup rises (correct-move chain).
  useEffect(() => {
    if (end.gems > 0) flyGems(gem, { delay: motion.chain.coinFly });
  }, [end.gems]);
  return (
    <PopupScreen
      title={won ? copy.match.levelDone(end.level) : copy.match.levelFailed(end.level)}
      intent={won ? 'success' : 'warning'}
      onClose={onHub}
      showClose={false}
      dismissOnScrim={false}
      backdrop={won ? <Rays /> : undefined}
      header={<Medals stars={end.outcome.stars} />}
      offer={
        end.canDouble && !end.doubled
          ? { label: copy.match.double, onPress: onDouble, loading: busy }
          : undefined
      }
      primary={{ label: copy.match.again, onPress: onAgain, size: 'lg', glow: true, disabled: busy }}
      footer={
        <View style={styles.row}>
          <Button
            label={copy.match.hub}
            intent="secondary"
            size="sm"
            onPress={onHub}
            disabled={busy}
            style={styles.flex}
            fullWidth
          />
          <Button
            label={copy.match.other}
            intent="secondary"
            size="sm"
            onPress={onOther}
            disabled={busy}
            style={styles.flex}
            fullWidth
          />
        </View>
      }>
      <OutlinedText variant="micro" color={roles.ink.soft}>
        {copy.match.score}
      </OutlinedText>
      <OutlinedText variant="display" color={roles.ink.strong} style={styles.score}>
        {formatFull(end.outcome.points)}
      </OutlinedText>
      <OutlinedText variant="caption" color={roles.ink.soft}>
        {end.newBest ? copy.match.newBest : copy.match.best(formatFull(end.best))}
      </OutlinedText>
      {end.gems > 0 && (
        <Glass radius={radius.chip} style={styles.gems}>
          <View ref={gem} collapsable={false}>
            <GemIcon size="sm" />
          </View>
          <OutlinedText variant="counter" color={roles.white} style={styles.gemText}>
            +{formatFull(end.gems)}
          </OutlinedText>
        </Glass>
      )}
    </PopupScreen>
  );
}

/** Three round medals: side ones tilted ±12°, the centre one bigger and raised; unlit = brown disc. */
function Medals({ stars }: { stars: number }) {
  const m = matchArt.medal;
  return (
    <View style={[styles.medals, { gap: m.gap, marginTop: m.top, marginBottom: m.bottom }]}>
      {[1, 2, 3].map((n) => {
        const lit = stars >= n;
        const centre = n === 2;
        const size = centre ? m.center : m.side;
        const tone = lit ? roles.medalOn : roles.medalOff;
        const tilt = centre ? 0 : n === 1 ? -m.tilt : m.tilt;
        return (
          <View
            key={n}
            style={{ transform: [{ rotate: `${tilt}deg` }, { translateY: centre ? -m.raise : 0 }] }}>
            <Glossy
              tone={tone}
              depth="chip"
              step={m.step}
              radius={radius.chip}
              flat={!lit}
              contentStyle={[
                styles.medal,
                { width: size - stroke.border * 2, height: size - stroke.border * 2 },
              ]}>
              <OutlinedText
                variant="counter"
                color={lit ? roles.white : tone.s}
                style={{
                  fontSize: centre ? m.starCenter : m.starSide,
                  lineHeight: size - stroke.border * 2,
                }}>
                ★
              </OutlinedText>
            </Glossy>
          </View>
        );
      })}
    </View>
  );
}

/** Gold rays (repeating conic gradient in the design): alternate 9° wedges around the centre. */
function Rays() {
  const { size, wedge, color } = matchArt.rays;
  const r = size / 2;
  const paths: string[] = [];
  for (let a = 0; a < 360; a += wedge * 2) {
    const p = (deg: number) => {
      const rad = ((deg - 90) * Math.PI) / 180;
      return `${r + r * Math.cos(rad)},${r + r * Math.sin(rad)}`;
    };
    paths.push(`M${r},${r} L${p(a)} A${r},${r} 0 0 1 ${p(a + wedge)} Z`);
  }
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size}>
        <Path d={paths.join(' ')} fill={color} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  medals: { flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-end' },
  medal: { alignItems: 'center', justifyContent: 'center' },
  score: { fontSize: matchArt.score.font, lineHeight: matchArt.score.font * matchArt.score.lineHeight },
  gems: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.gap.icon,
    paddingVertical: space.hair,
    paddingLeft: space.hair,
    paddingRight: space.sm,
  },
  gemText: { fontSize: matchArt.gemPill.font, lineHeight: matchArt.gemPill.lineHeight },
  row: { flexDirection: 'row', gap: space.xs },
  flex: { flex: 1 },
});
