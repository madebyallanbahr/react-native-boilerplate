## Context

SIG-01 usa entradas discretas e um estado inteiro.

## Goals / Non-Goals

Replay independente do relógio. Sem simulação contínua.

## Decisions

Atualizador funcional evita perder entradas em lote. Um timer introduziria dependência de FPS sem benefício.

## Risks / Trade-offs

Texto grande pode cortar controles. Permitir quebra e rolagem, revisar com leitor de tela.
