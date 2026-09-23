import type { IconName } from '@/design-system/primitives/icon';
import { economy, type TrioName } from '@/design-system/tokens';

/**
 * The shared powers library (design section 05 "Ajudas e boosters", POWERS_LIB).
 * Colour and icon never change between games. A game picks at most four of these.
 */
export type PowerId =
  | 'revelar-letra'
  | 'dica'
  | 'revelar-palavra'
  | 'desfazer'
  | 'embaralhar'
  | 'bomba'
  | 'tempo-extra'
  | 'jogada-extra';

export type Power = {
  id: PowerId;
  name: string;
  icon: IconName;
  tone: TrioName;
  /** Base price in gems. */
  cost: number;
  /**
   * Price rises by `economy.sinks.escalation` per use in the same match (section 04 "Regras").
   * Section 07 makes two exceptions: Dica is a fixed 120, and Revelar palavra is 400 or an ad.
   */
  escalates: boolean;
  /** Can be paid with one rewarded ad instead of gems. */
  adPayable: boolean;
};

export const POWERS: Record<PowerId, Power> = {
  'revelar-letra': {
    id: 'revelar-letra',
    name: 'Revelar letra',
    icon: 'a-large-small',
    tone: 'cyan',
    cost: economy.sinks.revealLetter,
    escalates: true,
    adPayable: true,
  },
  dica: {
    id: 'dica',
    name: 'Dica',
    icon: 'lightbulb',
    tone: 'gold',
    cost: economy.sinks.hint,
    escalates: false,
    adPayable: true,
  },
  'revelar-palavra': {
    id: 'revelar-palavra',
    name: 'Revelar palavra',
    icon: 'sparkles',
    tone: 'purple',
    cost: economy.sinks.revealWord,
    escalates: false,
    adPayable: true,
  },
  desfazer: {
    id: 'desfazer',
    name: 'Desfazer',
    icon: 'undo-2',
    tone: 'cyan',
    cost: 80,
    escalates: true,
    adPayable: true,
  },
  embaralhar: {
    id: 'embaralhar',
    name: 'Embaralhar',
    icon: 'shuffle',
    tone: 'green',
    cost: 100,
    escalates: true,
    adPayable: true,
  },
  bomba: {
    id: 'bomba',
    name: 'Bomba',
    icon: 'bomb',
    tone: 'red',
    cost: 150,
    escalates: true,
    adPayable: true,
  },
  'tempo-extra': {
    id: 'tempo-extra',
    name: 'Tempo extra',
    icon: 'hourglass',
    tone: 'crimson',
    cost: 120,
    escalates: true,
    adPayable: true,
  },
  'jogada-extra': {
    id: 'jogada-extra',
    name: 'Jogada extra',
    icon: 'plus',
    tone: 'green',
    cost: 40,
    escalates: true,
    adPayable: true,
  },
};

export const POWER_IDS = Object.keys(POWERS) as PowerId[];
