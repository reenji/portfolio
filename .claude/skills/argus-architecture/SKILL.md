---
name: argus-architecture
description: Mapa e regras de arquitetura do site Argus (Astro estático, i18n PT-BR/EN, páginas de licença com Supabase, Netlify e Nginx). Use antes de criar, mover ou refatorar arquivos, adicionar páginas, rotas, dependências ou integrações no repositório do site Argus, inclusive dúvidas de Astro.
---

# Arquitetura do site Argus

## Quando usar

- Antes de qualquer mudança estrutural: nova página, componente, rota, dependência, script, integração ou mudança de build.
- Ao responder "onde fica X" ou "como Y funciona" neste repositório.
- Não use para ajustes de texto pontuais em `src/content.json` (basta editar e rodar a validação).

## Mapa do repositório

| Caminho | Papel |
| --- | --- |
| `astro.config.mjs` | Astro 7, `output: 'static'`, `build.format: 'directory'`. |
| `src/layouts/Base.astro` | `<head>`, metadados, carga de `/site.js` e `/license.js`, nó `#license-config` com URL e chave publishable do Supabase. |
| `src/pages/index.astro`, `changelog.astro` | Site institucional. |
| `src/pages/planos.astro`, `conta.astro`, `terminal.astro` | Páginas de licença; `src/components/LicenseNav.astro` é a navegação delas. |
| `src/pages/content.json.ts` | Rota `/content.json`: junta `src/content.json` e `src/license-copy.json` por idioma. |
| `src/content.json`, `src/license-copy.json` | Toda a cópia PT-BR e EN. Paridade de chaves é obrigatória. |
| `src/site-config.ts` | URLs e variáveis `PUBLIC_*` com padrões. |
| `src/styles/licensing.css` | Estilo das páginas de licença, derivado dos tokens de `public/styles.css`. |
| `public/site.js` | Tema, idioma (`data-i18n`, `data-i18n-placeholder`, `data-i18n-aria`), menu, abas, FAQ, cópia. |
| `public/license.js` | Auth Supabase, planos, chaves e dispositivos (fetch direto, sem SDK). |
| `public/_headers`, `docker/nginx.conf` | CSP e cabeçalhos de segurança; os dois precisam ficar iguais. |
| `netlify/edge-functions/language-by-country.js` | Idioma por país em produção. |
| `supabase/` | Migração, `config.toml` e Edge Functions `license` e `account-keys`. |
| `scripts/validate-*.mjs` | Testes: smoke, locale, release, headers. |

## Procedimento

1. Leia os arquivos que a mudança toca e os vizinhos que seguem o mesmo padrão antes de editar.
2. Leia `plan.md` (regras de execução) e `TODO.md` (estado). A regra permanente é preservar o visual do site sem autorização explícita para redesenho.
3. Prefira estender o que existe: nova cópia vai nos JSONs de idioma, novo comportamento de página vai no script já carregado pela página, novo estilo usa os tokens (`--bg`, `--panel`, `--ink`, `--muted`, `--line`, `--accent`, `--mono`, `--sans`, `--radius`).
4. Não adicione framework de UI (React, Tailwind etc.), bundler ou SDK sem pedido explícito; hoje o site não usa nenhum.
5. Para dúvidas de API do Astro, consulte a documentação atual (Context7 ou https://docs.astro.build/) em vez de confiar na memória.
6. Se a mudança exige uma conexão nova a outro domínio, atualize `connect-src` em `public/_headers` e em `docker/nginx.conf`.

## Verificação

```sh
npm run check        # diagnóstico Astro/TypeScript
npm run build
npm run test:smoke   # páginas, ids, links internos, paridade PT-BR/EN
npm run test:locale
npm run test:headers
```

`npm run test:release` consulta a API pública do GitHub; rode quando mexer em versão ou downloads.

## Critérios de sucesso

- Todos os comandos acima terminam sem erro e a saída foi lida, não presumida.
- Nenhum arquivo fora do escopo foi reescrito; o diff é mínimo e segue o estilo local.
- PT-BR e EN têm as mesmas chaves.

## Erros e limitações

- Falha de `test:release` por rede ou limite da API do GitHub não é falha do código: registre como não verificado.
- Este repositório não contém a API, o banco do produto nem o app desktop. Não faça afirmações sobre eles a partir daqui.
- Se uma regra do `plan.md` conflitar com o pedido do usuário, aponte o conflito e siga o usuário.
