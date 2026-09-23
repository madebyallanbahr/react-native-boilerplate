import { LinearGradient } from 'expo-linear-gradient';
import { router, useIsFocused } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { gameById } from '@/cartridges/catalog';
import { POWERS, type PowerId } from '@/cartridges/powers';
import type { BoardFeel, CartridgeDefinition } from '@/cartridges/types';
import { copy } from '@/copy/pt-BR';
import {
  BoosterBar,
  Button,
  FloatingNumber,
  formatCompact,
  formatFull,
  GemIcon,
  Glossy,
  matchArt,
  MatchHud,
  motion,
  OutlinedText,
  radius,
  roles,
  sceneArt,
  semantic,
  space,
  trio,
  type BoosterSlotData,
} from '@/design-system';
import type { AdOutcome } from '@/economy/actions';
import { AD_SPOTS } from '@/economy/config';
import { playSfx } from '@/services/audio';
import { haptic } from '@/services/haptics';
import { useInventory } from '@/state/inventory';
import { useWallet } from '@/state/wallet';
import { AdFailedPopup } from '@/ui/ad-failed-popup';
import { HubBackground } from '@/ui/hub-background';
import { goBackOrHub } from '@/ui/leave';
import { PopupScreen } from '@/ui/popup-screen';
import { showToast } from '@/ui/toast';

import { EndOfMatch } from './end-of-match';
import { useMatch } from './use-match';

type Float = { key: number; text: string; unit: 'points' | 'gems' };
type AdRetry = 'buy' | 'continue' | 'double';

/**
 * The match (section 06): scene, HUD, the cartridge's board, booster bar and the shared popups — pause,
 * power purchase, continue, "O anúncio não carregou" and end of match. The same for every game.
 */
export function MatchScreen({ gameId, def }: { gameId: string; def: CartridgeDefinition }) {
  const m = useMatch(gameId, def);
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const gems = useWallet((s) => s.gems);
  const stock = useInventory((s) => s.stock);
  const [paused, setPaused] = useState(false);
  const [floats, setFloats] = useState<Float[]>([]);
  const [adFailed, setAdFailed] = useState<AdRetry | null>(null);
  const [areaHeight, setAreaHeight] = useState(0);
  const focused = useIsFocused();
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());
  const nextKey = useRef(0);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  const boardWidth = Math.min(matchArt.boardMax, width - space.edge.screen * 2);
  const scene = sceneArt[def.category as keyof typeof sceneArt];

  // The board takes input only while the match is really being played: no pause, popup, other screen or end.
  const active = focused && m.phase === 'playing' && !paused && !m.buy && !adFailed;
  const stuck = active && !!def.isStuck?.(m.state);

  const live: BoardFeel = {
    correct: (amount, unit = 'points') => {
      playSfx('correct');
      haptic('correct');
      if (amount <= 0) return;
      const key = nextKey.current++;
      setFloats((f) => [...f, { key, text: `+${formatFull(amount)}`, unit }]);
      const t = setTimeout(() => {
        timers.current.delete(t);
        setFloats((f) => f.filter((x) => x.key !== key));
      }, motion.float.duration);
      timers.current.add(t);
    },
    miss: () => playSfx('tap'),
    repeat: () => playSfx('lock'),
    wrong: () => {
      playSfx('error');
      haptic('error');
    },
  };
  const muted: BoardFeel = { correct: () => {}, miss: () => {}, repeat: () => {}, wrong: () => {} };
  const feel = active ? live : muted;

  const slots: BoosterSlotData[] = def.powers.slice(0, 4).map((id) => {
    const unlockAt = def.powerLevels?.[id];
    return {
      id,
      name: POWERS[id].name,
      icon: POWERS[id].icon,
      tone: trio(POWERS[id].tone),
      count: stock[id] ?? 0,
      lockedUntil: unlockAt && m.level < unlockAt ? unlockAt : undefined,
    };
  });

  /** What to do with an ad result: failure → the retry popup; cap reached → a short notice. */
  const onAd = (kind: AdRetry, r: AdOutcome | null) => {
    if (r === 'failed') setAdFailed(kind);
    else setAdFailed(null);
    if (r === 'capped') showToast(copy.shop.adCapped, 'info');
  };

  const retryAd = async () => {
    const kind = adFailed;
    if (kind === 'buy') onAd('buy', await m.buyWithAd());
    if (kind === 'continue') onAd('continue', await m.continueWithAd());
    if (kind === 'double') onAd('double', await m.doubleGems());
  };

  const leave = async (to: 'again' | 'hub' | 'other') => {
    const offer = await m.leave();
    if (offer === null) return; // another flow is running
    if (to === 'again') m.restart();
    else {
      goBackOrHub();
      if (to === 'other') router.navigate('/biblioteca');
    }
    if (offer) router.push('/sem-anuncios');
  };

  const Board = def.Board;

  return (
    <View style={styles.root}>
      {scene ? (
        <LinearGradient colors={scene.colors} locations={scene.stops} style={StyleSheet.absoluteFill} />
      ) : (
        <HubBackground />
      )}

      <MatchHud
        tone={def.category}
        safeTop
        topBar
        level={m.level}
        levelPct={m.levelPct}
        gems={gems}
        walletTarget={focused}
        onPause={() => setPaused(true)}
        slots={def.hudSlots(m.state, { gems: formatCompact(gems), level: m.level, best: m.best })}
      />

      <View style={[styles.center, styles.area]} onLayout={(e) => setAreaHeight(e.nativeEvent.layout.height)}>
        <Board
          state={m.state}
          dispatch={m.dispatch}
          feel={feel}
          width={boardWidth}
          height={Math.max(0, areaHeight - space.xs * 2)}
          active={active}
        />
        <View style={[styles.floats, { top: `${matchArt.floatTop * 100}%` }]} pointerEvents="none">
          {floats.map((f) => (
            <FloatingNumber key={f.key} value={f.text} tone={matchArt.gainTone[f.unit]} />
          ))}
        </View>
        {stuck && (
          <View style={styles.stuck}>
            <Glossy
              tone={semantic.feedback.error}
              depth="chip"
              radius={radius.chip}
              contentStyle={styles.stuckChip}>
              <OutlinedText variant="label" outline={semantic.feedback.error.s} style={styles.stuckText}>
                {copy.match.stuck}
              </OutlinedText>
            </Glossy>
            <Button label={copy.match.finish} intent="danger" size="sm" onPress={m.giveUp} />
          </View>
        )}
      </View>

      <View style={[styles.bar, { paddingBottom: insets.bottom + space.xs }]}>
        <BoosterBar
          slots={slots}
          onUse={(id) => m.activatePower(id as PowerId)}
          onSettings={() => router.push('/ajustes')}
          width={width - space.edge.screen * 2}
        />
      </View>

      {paused && (
        <View style={StyleSheet.absoluteFill}>
          <PopupScreen
            title={copy.match.pause}
            intent="info"
            onClose={() => setPaused(false)}
            primary={{ label: copy.match.resume, onPress: () => setPaused(false) }}
            secondary={{ label: copy.match.quit, onPress: goBackOrHub }}>
            <OutlinedText variant="small" style={styles.centerText}>
              {copy.match.quitNote}
            </OutlinedText>
          </PopupScreen>
        </View>
      )}

      {m.buy && (
        <View style={StyleSheet.absoluteFill}>
          <PopupScreen
            title={copy.match.powerTitle(POWERS[m.buy.power].name)}
            intent="offer"
            onClose={() => !m.busy && m.closeBuy()}
            primary={{
              label: copy.match.powerGems(formatFull(m.buy.price)),
              intent: 'purchase',
              disabled: m.busy,
              onPress: () => {
                const missing = m.buyWithGems();
                if (missing != null) {
                  m.closeBuy();
                  router.push({ pathname: '/gemas-insuficientes', params: { faltam: String(missing) } });
                }
              },
            }}
            secondary={
              m.buy.adsLeft > 0 && POWERS[m.buy.power].adPayable
                ? {
                    label: copy.match.powerAd,
                    intent: 'ad',
                    loading: m.busy,
                    onPress: async () => onAd('buy', await m.buyWithAd()),
                  }
                : undefined
            }>
            <GemIcon size="lg" />
            <OutlinedText variant="small" style={styles.centerText}>
              {copy.match.powerBody}
            </OutlinedText>
          </PopupScreen>
        </View>
      )}

      {m.phase === 'continue' && (
        <View style={StyleSheet.absoluteFill}>
          <PopupScreen
            title={copy.match.outOfMoves}
            intent="warning"
            dismissOnScrim={false}
            onClose={m.giveUp}
            primary={{
              label: copy.match.continueAd(AD_SPOTS.continuar.moves),
              intent: 'ad',
              loading: m.busy,
              onPress: async () => {
                const r = await m.continueWithAd();
                onAd('continue', r);
                if (r === 'capped') m.giveUp();
              },
            }}
            secondary={{ label: copy.match.finish, onPress: m.giveUp, disabled: m.busy }}>
            <OutlinedText variant="small" style={styles.centerText}>
              {copy.match.continueBody(AD_SPOTS.continuar.moves)}
            </OutlinedText>
          </PopupScreen>
        </View>
      )}

      {m.phase === 'ended' && m.end && (
        <View style={StyleSheet.absoluteFill}>
          <EndOfMatch
            end={m.end}
            busy={m.busy}
            onDouble={async () => onAd('double', await m.doubleGems())}
            onAgain={() => leave('again')}
            onHub={() => leave('hub')}
            onOther={() => leave('other')}
          />
        </View>
      )}

      {adFailed && (
        <View style={StyleSheet.absoluteFill}>
          <AdFailedPopup busy={m.busy} onRetry={retryAd} onClose={() => setAdFailed(null)} />
        </View>
      )}
    </View>
  );
}

/** A game that is not registered yet (still "Em breve"). */
export function MatchNotFound({ gameId }: { gameId: string }) {
  return (
    <View style={[styles.root, styles.center, styles.missing]}>
      <HubBackground />
      <OutlinedText variant="title" color={roles.white}>
        {gameById(gameId)?.name ?? gameId}
      </OutlinedText>
      <OutlinedText variant="body" color={roles.white} style={styles.centerText}>
        {copy.match.notFound}
      </OutlinedText>
      <Button label={copy.match.backToHub} intent="secondary" onPress={goBackOrHub} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  /** The board never paints over the HUD or the booster bar. */
  area: { overflow: 'hidden', paddingVertical: space.xs },
  stuck: {
    position: 'absolute',
    bottom: space.sm,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.xs,
  },
  stuckChip: { paddingHorizontal: space.md, paddingVertical: space.xxs },
  stuckText: { textTransform: 'none' },
  floats: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  bar: { paddingHorizontal: space.edge.screen },
  centerText: { textAlign: 'center' },
  missing: { gap: space.md, padding: space.xl },
});
