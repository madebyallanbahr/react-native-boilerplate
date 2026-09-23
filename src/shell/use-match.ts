import { useEffect, useRef, useState } from 'react';

import { POWERS, type PowerId } from '@/cartridges/powers';
import { newSeed, type CartridgeDefinition, type MatchOutcome } from '@/cartridges/types';
import { copy } from '@/copy/pt-BR';
import {
  adForPower,
  adsLeftToday,
  buyPowerUse,
  doubleMatchGems,
  finishMatch,
  playInterstitial,
  refundPower,
  takePower,
  watchAd,
  type AdOutcome,
} from '@/economy/actions';
import { AD_SPOTS } from '@/economy/config';
import { powerPrice } from '@/economy/rules';
import { playSfx, silenceForAd } from '@/services/audio';
import { haptic } from '@/services/haptics';
import { gameLevel, useProgress } from '@/state/progress';
import { showToast } from '@/ui/toast';

export type EndState = {
  outcome: MatchOutcome;
  /** Gems paid for this match so far (doubled after the ×2 ad). Comes from the economy actions. */
  gems: number;
  best: number;
  newBest: boolean;
  level: number;
  showInterstitial: boolean;
  /** The "▶ ×2 GEMAS" ad is offered (gems won and the daily cap not reached). */
  canDouble: boolean;
  doubled: boolean;
};

export type BuyState = { power: PowerId; price: number; adsLeft: number };

/** `ending` covers the async payout, so nothing can finish the match twice. */
export type Phase = 'playing' | 'continue' | 'ending' | 'ended';

/** Rewarded ads play in silence; the music comes back at the end (section 12). */
async function withAdAudio<T>(run: () => Promise<T>): Promise<T> {
  silenceForAd(true);
  try {
    return await run();
  } finally {
    silenceForAd(false);
  }
}

/**
 * The match controller, identical for every game (AGENTS.md layer 2). It owns the cartridge state, power
 * stock and pricing, the "continue" ad, the end of the match and the interstitial. The cartridge only
 * provides pure rules; every gem goes through `src/economy/actions.ts`.
 *
 * Guards: the phase lives in a ref so rapid taps and late ad results see the real phase; one ad or exit
 * flow runs at a time (`exclusive`); nothing sets state after unmount.
 */
export function useMatch<S, A>(gameId: string, def: CartridgeDefinition<S, A>) {
  const progress = useProgress((s) => s.games[gameId]);
  const { level, pct, best } = gameLevel(progress);

  const [state, setStateRaw] = useState<S>(() => def.createGame(level, newSeed()));
  const stateRef = useRef(state);
  const [phase, setPhaseRaw] = useState<Phase>('playing');
  const phaseRef = useRef<Phase>('playing');
  const [end, setEndRaw] = useState<EndState | null>(null);
  const endRef = useRef<EndState | null>(null);
  const [busy, setBusyRaw] = useState(false);
  const busyRef = useRef(false);
  const [uses, setUses] = useState<Partial<Record<PowerId, number>>>({});
  const [continues, setContinues] = useState(0);
  const [buy, setBuy] = useState<BuyState | null>(null);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const set = (next: S) => {
    stateRef.current = next;
    setStateRaw(next);
  };
  const setPhase = (p: Phase) => {
    phaseRef.current = p;
    setPhaseRaw(p);
  };
  const setEnd = (e: EndState | null) => {
    endRef.current = e;
    setEndRaw(e);
  };

  /** Runs one ad/exit flow at a time; returns null when another one is in flight. */
  async function exclusive<T>(run: () => Promise<T>): Promise<T | null> {
    if (busyRef.current) return null;
    busyRef.current = true;
    setBusyRaw(true);
    try {
      return await run();
    } finally {
      busyRef.current = false;
      if (mounted.current) setBusyRaw(false);
    }
  }

  async function finish(s: S) {
    if (phaseRef.current === 'ending' || phaseRef.current === 'ended') return;
    setPhase('ending');
    setBuy(null);
    const outcome = def.outcome(s);
    const prevBest = gameLevel(useProgress.getState().games[gameId]).best;
    const r = await finishMatch(gameId, outcome);
    if (!mounted.current) return;
    playSfx(outcome.stars > 0 ? 'levelup' : 'error');
    haptic(outcome.stars > 0 ? 'levelup' : 'error');
    setEnd({
      outcome,
      gems: r.gems,
      best: Math.max(prevBest, outcome.points),
      newBest: outcome.points > prevBest && prevBest > 0,
      level,
      showInterstitial: r.showInterstitial,
      canDouble: r.canDouble,
      doubled: false,
    });
    setPhase('ended');
  }

  function afterChange(next: S) {
    if (!def.isOver(next)) return;
    const canContinue =
      def.continueWith?.(next, AD_SPOTS.continuar.moves) != null && continues < AD_SPOTS.continuar.perMatch;
    if (canContinue) setPhase('continue');
    else finish(next);
  }

  const dispatch = (action: A) => {
    if (phaseRef.current !== 'playing') return;
    const next = def.reduce(stateRef.current, action);
    if (next === stateRef.current) return;
    set(next);
    afterChange(next);
  };

  /** Applies a power that is already paid (taken from stock). */
  function apply(id: PowerId) {
    const next = def.applyPower(stateRef.current, id);
    if (next === stateRef.current) {
      // The board changed while the popup was open: give the use back.
      refundPower(id);
      showToast(copy.match.noEffect, 'info');
      return;
    }
    playSfx('confirm');
    setUses((u) => ({ ...u, [id]: (u[id] ?? 0) + 1 }));
    set(next);
    afterChange(next);
  }

  const activatePower = async (id: PowerId) => {
    if (phaseRef.current !== 'playing' || busyRef.current) return;
    const unlockAt = def.powerLevels?.[id];
    if (unlockAt && level < unlockAt) {
      playSfx('lock');
      showToast(copy.match.powerLocked(unlockAt), 'info');
      return;
    }
    // "Jogada sem efeito nunca … cobra ajuda": nothing is spent — no stock, no gems, no ad.
    if (def.applyPower(stateRef.current, id) === stateRef.current) {
      showToast(copy.match.noEffect, 'info');
      return;
    }
    if (takePower(id)) return apply(id);
    // Never disabled: at zero stock the buy popup opens (gems or one ad).
    const adsLeft = await adsLeftToday('ajuda');
    if (!mounted.current || phaseRef.current !== 'playing') return;
    setBuy({ power: id, price: powerPrice(POWERS[id], uses[id] ?? 0), adsLeft });
  };

  /** Buy popup → gems. Returns the missing amount when the wallet is short. */
  const buyWithGems = (): number | null => {
    if (!buy || busyRef.current || phaseRef.current !== 'playing') return null;
    const r = buyPowerUse(buy.power, uses[buy.power] ?? 0);
    if (!r.ok) return r.missing;
    setBuy(null);
    if (takePower(buy.power)) apply(buy.power);
    return null;
  };

  /** Buy popup → rewarded ad for one use. */
  const buyWithAd = async (): Promise<AdOutcome | null> => {
    const power = buy?.power;
    if (!power) return null;
    const r = await exclusive(() => withAdAudio(() => adForPower(power)));
    if (r === 'rewarded' && mounted.current) {
      setBuy(null);
      if (phaseRef.current === 'playing' && takePower(power)) apply(power);
    }
    if (r === 'capped' && mounted.current) setBuy((b) => (b ? { ...b, adsLeft: 0 } : b));
    return r;
  };

  /** Out of moves → "▶ +5 jogadas" (2 per match). A late result after "Encerrar" is dropped. */
  const continueWithAd = async (): Promise<AdOutcome | null> => {
    const r = await exclusive(() => withAdAudio(() => watchAd('continuar', continues)));
    if (r !== 'rewarded' || !mounted.current || phaseRef.current !== 'continue') return r;
    const next = def.continueWith?.(stateRef.current, AD_SPOTS.continuar.moves);
    if (next) {
      setContinues((n) => n + 1);
      set(next);
      setPhase('playing');
    }
    return r;
  };

  /** "Encerrar" — ignored while the continue ad is loading. */
  const giveUp = () => {
    if (busyRef.current) return;
    finish(stateRef.current);
  };

  /** End screen "▶ ×2 GEMAS": the economy pays again and returns the new total. */
  const doubleGems = async (): Promise<AdOutcome | null> => {
    const e = endRef.current;
    if (!e || e.doubled || !e.canDouble) return null;
    const r = await exclusive(() => withAdAudio(() => doubleMatchGems(e.gems)));
    if (!r) return null;
    if (r.outcome === 'rewarded' && mounted.current && endRef.current === e) {
      setEnd({ ...e, gems: r.total, doubled: true });
      playSfx('gem');
      showToast(copy.shop.adGems(r.total - e.gems));
    }
    return r.outcome;
  };

  /**
   * Leaving the end screen: the interstitial (if due) plays first — never during play or on opening a game.
   * Resolves to whether "Sem anúncios" should be offered next, or null if another flow is running (ignore
   * the tap).
   */
  const leave = (): Promise<boolean | null> =>
    exclusive(async () => {
      if (!endRef.current?.showInterstitial) return false;
      return withAdAudio(() => playInterstitial());
    });

  const restart = () => {
    if (busyRef.current) return;
    set(def.createGame(level, newSeed()));
    setUses({});
    setContinues(0);
    setEnd(null);
    setBuy(null);
    setPhase('playing');
  };

  return {
    state,
    level,
    levelPct: pct,
    best,
    phase,
    end,
    buy,
    busy,
    continues,
    dispatch,
    activatePower,
    closeBuy: () => setBuy(null),
    buyWithGems,
    buyWithAd,
    continueWithAd,
    giveUp,
    doubleGems,
    leave,
    restart,
  };
}
