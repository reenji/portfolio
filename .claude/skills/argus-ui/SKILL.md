---
name: argus-ui
description: Identidade visual, acessibilidade e teste no navegador das páginas do site Argus (home, changelog, planos, conta, terminal). Use ao criar ou alterar layout, CSS, componentes, cópia visível, temas claro/escuro, responsividade ou interações do site Argus.
---

# Interface do site Argus

## Quando usar

- Qualquer mudança visível: CSS, markup de páginas, componentes, cópia, ícones, animações.
- Revisão de acessibilidade ou de responsividade.

## Identidade a preservar

- Tokens em `public/styles.css` (`:root` escuro e `:root[data-theme="light"]`): `--bg`, `--bg-soft`, `--panel`, `--ink`, `--ink-soft`, `--muted`, `--line`, `--accent` (âmbar), `--warn`, `--radius: 8px`, `--shell`.
- Tipografia local em `public/fonts.css`: DM Serif Display para títulos, DM Sans para texto, IBM Plex Mono para rótulos, código e dados. Não adicione fontes remotas; a CSP bloqueia.
- Rótulos em mono, maiúsculas, com `letter-spacing`; eyebrow com `//`.
- Páginas de licença usam `src/styles/licensing.css`, escopo `.license-page`, derivado dos tokens. Nada de cores literais que funcionem em um só tema.
- `plan.md` proíbe redesenho sem autorização explícita: mudança de paleta, tipografia, composição ou seções precisa de pedido do usuário.

## Procedimento

1. Leia o markup e o CSS existentes da área antes de editar; reuse classes e tokens.
2. Toda cópia nova vai em `src/content.json` ou `src/license-copy.json`, em PT-BR e EN, ligada por `data-i18n` (ou `data-i18n-placeholder` / `data-i18n-aria`).
3. Acessibilidade: `label` com `for` em todo campo, foco visível, alvos de toque de pelo menos 44px, `aria-live` em mensagens de status, contraste legível nos dois temas, conteúdo legível sem JavaScript até onde der.
4. Movimento só dentro de `@media (prefers-reduced-motion: no-preference)`, com estado de repouso visível.
5. Layout com grid/flex e `gap`; teste em 400px, 900px e 1360px; só tabelas podem rolar na horizontal, dentro do próprio contêiner.
6. Teste no navegador com a skill `playwright-cli`:
   ```sh
   npm run build && npm run preview   # porta 3000, em segundo plano
   playwright-cli open http://localhost:3000/planos/
   playwright-cli screenshot
   ```
   Cubra os fluxos principais: troca de tema, troca de idioma, menu mobile, abas de login/cadastro da conta, carregamento dos planos.
7. Para revisão de UX e acessibilidade, use a skill `web-design-guidelines`.

## Verificação

```sh
npm run check && npm run build && npm run test:smoke
```

Mais screenshots em largura de desktop e de celular, nos temas claro e escuro.

## Critérios de sucesso

- Visual coerente com o restante do site nos dois temas e nas três larguras.
- Smoke test passa (inclui paridade de idiomas e `prefers-reduced-motion`).
- Fluxos principais exercitados no navegador; o que não pôde ser exercitado está dito.

## Erros e limitações

- O painel logado de `/conta/` exige uma conta real no Supabase; sem credenciais de teste, declare que não foi verificado.
- Screenshot headless não substitui teste com leitor de tela e teclado; a auditoria manual continua pendente no `TODO.md`.
