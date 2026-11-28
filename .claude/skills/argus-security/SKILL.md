---
name: argus-security
description: Revisão de segurança do site Argus e da sua integração de licenças (Supabase Auth, RLS, Edge Functions, chaves argus_, CSP, dependências npm e segredos). Use em auditorias de segurança, ao mexer em autenticação, chaves, Supabase, cabeçalhos HTTP, dependências ou antes de publicar mudanças sensíveis.
---

# Segurança do site Argus

## Quando usar

- Mudanças em `public/license.js`, `supabase/`, `public/_headers`, `docker/nginx.conf`, `src/site-config.ts` ou `.github/workflows/`.
- Pedido de auditoria, revisão de segurança ou análise de dependências.

## Regras invioláveis

- Nunca imprima, copie ou resuma valores de `.env`, `.env.*`, `supabase/functions/.env*`, tokens, cookies ou chaves privadas. Para saber se uma variável existe, verifique o nome, não o valor.
- Nunca envie credenciais, chaves ou dados de usuários a serviços externos, inclusive em buscas na web.
- A chave publishable do Supabase em `src/site-config.ts` é pública por design. A service-role key e a chave de assinatura Ed25519 nunca podem aparecer no repositório nem no navegador.
- Não rode testes ofensivos contra o projeto Supabase de produção (`iugvqlbyflrqlnninrlg`) sem autorização explícita.

## Procedimento

1. **Segredos:** `git grep -nE "service_role|sb_secret_|PRIVATE KEY|LICENSE_SIGNING_PRIVATE" -- . ':!*.md'` e confira o `.gitignore`. Para o histórico, `git log -p -S "<padrão>"`.
2. **Autenticação e sessão (`public/license.js`):** sessão só em `sessionStorage`, limpa no logout e na sessão expirada (o smoke test exige 3 chamadas de `clearCreatedKey()`); a chave `argus_` completa aparece uma única vez; tudo que vem da API é inserido com `textContent`, nunca `innerHTML`.
3. **Supabase:** leia `supabase/migrations/*.sql`. Toda tabela exposta tem RLS ativa e políticas filtradas por `auth.uid()`; grants mínimos; funções `security definer` com `search_path` fixo. Use a skill `supabase` para detalhes.
4. **Edge Functions (`supabase/functions/`):** validação de entrada, CORS restrito a `LICENSE_ALLOWED_ORIGINS`, respostas com `cache-control: no-store`, nenhum dado sensível em log, apenas prefixo e SHA-256 da chave persistidos.
5. **Cabeçalhos:** `public/_headers` e `docker/nginx.conf` iguais; `connect-src` limitado a `'self'` e `https://*.supabase.co`. Rode `npm run test:headers`.
6. **Dependências:** `npm audit --omit=dev` e `npm audit`. Para risco de cadeia de suprimentos, use `supply-chain-risk-auditor`. Se `trivy` estiver instalado: `trivy fs --scanners vuln,secret,misconfig .`.
7. **Diff:** para mudanças em revisão, use `differential-review`; para padrões perigosos, `insecure-defaults` e `sharp-edges`.

## Verificação

- Cada achado tem arquivo e linha, cenário concreto de exploração e correção proposta.
- Achados confirmados ficam separados de suspeitas.

## Critérios de sucesso

- Nenhum segredo exposto no código ou no relatório.
- Os comandos dos passos 1, 5 e 6 rodaram e a saída foi lida.

## Erros e limitações

- `npm audit` depende de rede; sem ela, relate "não executado".
- RLS e configuração de Auth no painel do Supabase não estão neste repositório: o que não for verificável pelo SQL versionado deve ser marcado como "não verificado".
- As políticas `privacy.md` e `terms.md` são minutas; não as trate como conformidade legal.
