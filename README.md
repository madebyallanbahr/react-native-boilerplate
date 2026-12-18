# Jogos mobile com Expo 57

Template React Native 0.86, Expo Router e TypeScript. A rota inicial demonstra uma partida offline por turnos. Para trocar o exemplo, substitua a regra em `src/game`, componha a tela em `src/app` e atualize os testes e documentos do exemplo na mesma mudança. Os helpers de tema continuam disponíveis.

Use Node 22.23.2 e npm. Após clonar, execute na raiz:

```sh
npm ci
npm start
```

Use `npm run web`, `npm run android` ou `npm run ios` para abrir o alvo configurado. Para validar:

```sh
npm run check
npx playwright install --with-deps chromium --only-shell
npm run test:web
npm run test:native
```

Comece por [produto](docs/PRD.md), [design](docs/GDD.md), [fluxo OpenSpec](docs/SPEC.md) e [tarefas](docs/TASKS.md). Consulte [agentes](AGENTS.md), [arte e licenças](docs/ART.md), [QA e smoke real](docs/QA.md) e [fontes](docs/SOURCES.md). Use [modelos](docs/templates) ao iniciar outro jogo.

## Entrega

A CI Mobile quality verifica PRs para main e pushes em main. Exija quality, web e native na proteção da branch. Em PRs, commitlint verifica os commits. Para testar localmente use `npx commitlint --from origin/main --to HEAD`. Preserve o formato também no squash.

Use `fix(game): corrigir reinício` para patch, `feat(game): incluir combo` para minor e `feat(api)!: alterar formato de replay` com rodapé `BREAKING CHANGE: ...` para major. Mantenha a versão inicial do manifesto coerente com o aplicativo ao reutilizar o template.

Com autorização de publicação, execute Release Please manualmente em main após CI verde e smoke aprovado. A primeira execução pode abrir uma PR de versão com CHANGELOG, package, lock e expo.version. Permita criação de PRs pelo Actions nas configurações do repositório. Eventos criados com GITHUB_TOKEN podem não iniciar a CI. Confirme os checks e, se necessário, faça um push humano de revisão na PR antes do merge. Confira os três números de versão, notas e migração. Após merge, uma nova execução pode criar tag e GitHub Release. Não há publicação nas lojas. Para distribuição configure identificadores únicos, assinatura e números de build à parte.
