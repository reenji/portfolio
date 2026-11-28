---
name: argus-release-check
description: Checklist de pré-merge e pré-release do site Argus, espelhando o workflow de CI (site-validation.yml): diagnóstico, build, testes, revisão do diff e convenções de branch/PR. Use antes de commitar, abrir PR, mergear, atualizar a versão exibida ou mexer em GitHub Actions.
---

# Verificação de release do site Argus

## Quando usar

- Antes de commit, PR ou merge.
- Ao mudar versão, changelog ou links de download em `src/content.json`.
- Ao editar `.github/workflows/`.

## Regras

- Não publique, não crie release ou tag, não faça deploy e não force push sem autorização explícita nesta conversa.
- Commit e PR só quando o usuário pedir.
- Branch a partir de `main`: `feat/<nome>` para feature, `bugfix/<nome>` para correção. Um PR por mudança, título começando com `feat:`.

## Procedimento

1. Veja o estado: `git status --short`, `git branch --show-current`, `git log --oneline origin/main..HEAD`.
2. Revise o diff completo (`git diff` e `git diff --staged`). Procure arquivos fora do escopo, segredos, `.env`, `dist/` e lixo de ferramentas.
3. Rode os mesmos passos do CI, na ordem:
   ```sh
   npm ci
   npm run check
   npm run build
   npm run test:locale
   npm run test:smoke
   npm run test:release   # usa rede: API do GitHub + HEAD nos instaladores
   npm run test:headers
   ```
4. Se mudou versão ou downloads, confirme a release em https://github.com/reenji/Argus/releases e que cada asset anunciado existe.
5. Se mudou `.github/workflows/`, mantenha `permissions` mínimas, ações fixadas em versão e nenhum segredo em logs; use a skill `agentic-actions-auditor` se houver ação com agente de IA.
6. Atualize `README.md` e `TODO.md` só com afirmações verificadas, distinguindo PR aberto de mudança integrada.
7. Na descrição do PR: escopo, dependências e a saída dos testes.

## Verificação

- Cada comando do passo 3 terminou com código 0 e a saída foi lida.
- O diff contém apenas o que a mudança pede.

## Critérios de sucesso

- Tudo o que o CI roda passa localmente, ou cada falha está explicada (por exemplo, rede indisponível no `test:release`).
- Nenhuma ação remota foi feita sem autorização.

## Erros e limitações

- `npm ci` falha se `package-lock.json` estiver dessincronizado: corrija o lockfile, não troque por `npm install` no CI.
- O CI usa Node 22; a máquina local pode ter outra versão. Diferenças de resultado devem ser relatadas.
- Testes que dependem de rede podem falhar de forma intermitente: relate como "não verificado", não como "aprovado".
