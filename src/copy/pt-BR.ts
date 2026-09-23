/**
 * Player-facing copy, pt-BR. Vocabulary: only "hub", "jogo" and "gema" on screen — never "cartucho",
 * "booster", "power-up", "coin" or "moeda". See AGENTS.md.
 */
export const copy = {
  ds: {
    close: 'Fechar',
    settings: 'Ajustes',
    pause: 'Pausa',
    level: (n: number | string) => `NÍVEL ${n}`,
    levelShort: (n: number | string) => `NV ${n}`,
    sealNew: 'NOVO',
    sealFavorite: '★',
    featured: 'EM DESTAQUE',
    walletA11y: (amount: string) => `${amount} gemas, abrir loja`,
    lockedA11y: (name: string, level: number) => `${name}, libera no nível ${level}`,
  },
} as const;
