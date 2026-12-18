## Purpose

Permitir que iniciantes pratiquem uma sequência offline e tentem novamente sem penalidade.

## ADDED Requirements

### Requirement: SIG-01 Sequência por turno
O jogo SHALL iniciar em zero e exibir o progresso ao seguir 2, 1, 3.

#### Scenario: Vitória
- **WHEN** o jogador toca 2, 1 e 3
- **THEN** o progresso chega a três e a tela oferece Repetir

#### Scenario: Erro
- **WHEN** o jogador toca 2 e depois 3 a partir do início
- **THEN** o progresso volta a zero

#### Scenario: Nova partida
- **WHEN** o jogador seleciona Repetir após vencer
- **THEN** os três botões voltam com progresso zero
