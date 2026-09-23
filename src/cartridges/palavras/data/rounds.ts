/**
 * Word rounds. Each round: eight letters (the keyword's) and six words from the shortest up to the
 * keyword, each with a one-line clue for the "Dica" power. Round 1 is the design's (section 07, `ROUND`).
 * Every word must be spelled with the keyword's letters, each letter used at most as many times as it
 * appears — `logic.test.ts` checks it.
 */
export type Round = { keyword: string; words: { w: string; clue: string }[] };

export const ROUNDS: Round[] = [
  {
    keyword: 'CAMINHOS',
    words: [
      { w: 'MINHA', clue: 'Possessivo de quem está falando.' },
      { w: 'MOSCA', clue: 'Inseto que zumbe em volta da comida.' },
      { w: 'MACIO', clue: 'Que é suave ao toque.' },
      { w: 'SONHA', clue: 'Quem dorme e imagina.' },
      { w: 'CAMINHO', clue: 'Trilha que leva a algum lugar.' },
      { w: 'CAMINHOS', clue: 'A palavra-chave da rodada, usa as oito letras.' },
    ],
  },
  {
    keyword: 'ESTRELAS',
    words: [
      { w: 'SETAS', clue: 'Indicam o caminho a seguir.' },
      { w: 'SALTE', clue: 'Uma ordem para pular.' },
      { w: 'RESTA', clue: 'Ainda sobra; fica por último.' },
      { w: 'LESTE', clue: 'Onde o sol nasce.' },
      { w: 'ESTRELA', clue: 'Brilha no céu à noite.' },
      { w: 'ESTRELAS', clue: 'A palavra-chave da rodada, usa as oito letras.' },
    ],
  },
  {
    keyword: 'PALMEIRA',
    words: [
      { w: 'LIMA', clue: 'Fruta cítrica verde.' },
      { w: 'PERA', clue: 'Fruta doce de casca fina.' },
      { w: 'MALA', clue: 'Leva as roupas na viagem.' },
      { w: 'PRAIA', clue: 'Areia, sol e mar.' },
      { w: 'PALMA', clue: 'A parte de dentro da mão.' },
      { w: 'PALMEIRA', clue: 'A palavra-chave da rodada, usa as oito letras.' },
    ],
  },
];
