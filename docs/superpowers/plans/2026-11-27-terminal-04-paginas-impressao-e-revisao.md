# Feat 4: páginas, impressão e revisão

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** O resto do site entra no visual de terminal:
- a página de cada projeto e a 404;
- a impressão;
- os cartões de compartilhamento;
- os ajustes do celular.

Depois disso, o texto passa pelo humanizer e o branch passa pelas três revisões (interface, segurança e branch inteiro), com uma rodada de correções cada. A documentação fecha o projeto.

**Architecture:**
- As páginas de projeto usam as mesmas peças do terminal (`CmdLine`, `History`, os tokens), com estilos em `src/styles/pages.css`.
- A impressão fica em `src/styles/print.css`.
- O `site.css` antigo é dividido nos arquivos por área e apagado.

**Tech Stack:** Astro 7, CSS, Playwright (os cartões), `node --test` e Playwright.

**Spec:** [docs/superpowers/specs/2026-11-27-terminal-portfolio-design.md](../specs/2026-11-27-terminal-portfolio-design.md). Plano geral: [00](./2026-11-27-terminal-00-geral.md). Começa depois das feats 1 a 3.

## Global Constraints

As do plano geral valem aqui inteiras. Desta feat:

- **Endereços.** Os das páginas de projeto não mudam (`/projetos/<slug>/` e `/en/projetos/<slug>/`).
- **Correções das revisões.** Cada uma é um par `test:`/`fix:` com o teste falhando antes. Um achado que não se corrige vira `Ruling:` no ledger e vai para o relatório.
- **Contagem.** As tarefas 5, 8, 9 e 10 nascem do que os prints e as revisões acharem. Os números delas são estimativas. Se a feat fechar abaixo de 100 commits reais, ela conta junto com a feat 3, e o relatório diz isso.

## Review Focus

- **Impressão nos dois temas.** A página inicial e as de projeto saem inteiras, em tinta escura. O teste está na tarefa 3.
- **Título de projeto de uma palavra só, maior que a coluna.** Cabe em 320 px, pela cópia de estresse. O teste está na tarefa 1.
- **404 em inglês.** A linha de erro, o caminho e os links saem em inglês. O teste está na tarefa 2.
- **Cartão de compartilhamento com nome longo.** O script do cartão roda na cópia de estresse. O teste está na tarefa 4.
- **Imagem Docker.** Ela nunca leva `assets-src/`, e serve o `rosto.svg`. A checagem está na tarefa 11.

---

### Tarefa 1: página de projeto no terminal

**Arquivos:**
- Mudar: `src/pages/[...locale]/projetos/[slug].astro`, `src/components/History.astro` e `src/site.json`.
- Criar: `src/styles/pages.css`.
- Mudar os testes: `scripts/smoke/projects.mjs`, `scripts/browser/project.mjs` e `scripts/browser/stress.mjs`.

**Verificar:** `npm run build && npm run test:smoke && npm run test:browser`.

- [ ] `test: expect each project page to open with cat projetos/<slug>/LEIAME.md` — falha: o topo é o antigo.
- [ ] `feat: project page opens with its cat line`
- [ ] `style: project title in Geist Sans`
- [ ] `test: expect a one-word project title wider than the column to fit at 320 px` — a cópia de estresse ganha "Telecomunicações". Falha: 320 px estoura.
- [ ] `feat: data-fit for project titles`
- [ ] `test: expect the facts as key and value lines` — falha: lista de definições antiga.
- [ ] `feat: facts as key and value lines`
- [ ] `style: facts in columns`
- [ ] `test: expect the cover in a thin frame with a caption` — falha: não há legenda.
- [ ] `feat: cover frame with a caption`
- [ ] `feat: Portuguese copy for the cover caption`
- [ ] `feat: English copy for the cover caption`
- [ ] `style: body text in the terminal column`
- [ ] `style: git log history on the project page`
- [ ] `test: expect a next-project prompt line and a cd .. link back` — falha: os links são os antigos.
- [ ] `feat: next project as a prompt line`
- [ ] `feat: cd .. link back to the desk`
- [ ] `feat: Portuguese copy for the navigation lines`
- [ ] `feat: English copy for the navigation lines`

### Tarefa 2: 404 de terminal

**Arquivos:**
- Mudar: `src/pages/404.astro`, `src/scripts/site.js`, `src/styles/pages.css`, `src/site.json` e `scripts/browser/notfound.mjs`.

**Verificar:** `npm run build && npm run test:browser`.

- [ ] `test: expect the 404 to print the route not found with the path, cd ~ and the other language, in both languages` — falha: a 404 é a antiga.
- [ ] `feat: 404 as a terminal error line with the path`
- [ ] `feat: Portuguese copy for the 404`
- [ ] `feat: English copy for the 404`
- [ ] `feat: cd ~ and language links on the 404`
- [ ] `style: 404 in the terminal look`

### Tarefa 3: impressão

**Arquivos:**
- Mudar: `src/styles/print.css` e `scripts/browser/print.mjs`.

**Verificar:** `npm run build && npm run test:browser`. Também se gera um PDF da página inicial e de uma página de projeto pelo Chromium, e o PDF é lido página por página.

- [ ] `test: expect print to show every output in order, dark on white, in both themes` — falha: a área de trabalho esconde respostas.
- [ ] `style: print every output, dark on white`
- [ ] `test: expect no intro, canvas, wheel, keyboard or status bar in print` — falha: eles aparecem.
- [ ] `style: hide the moving parts in print`
- [ ] `style: still face in dark points in print`
- [ ] `test: expect project pages to print whole, dark on white` — falha: o fundo some e o texto fica claro.
- [ ] `style: project pages in print`
- [ ] `style: page breaks between outputs`

### Tarefa 4: cartões de compartilhamento

**Arquivos:**
- Mudar: `scripts/build-social-card.mjs`, `public/social-card-pt-br.png`, `public/social-card-en.png` e `scripts/browser/stress.mjs`.

**Verificar:** `npm run social-card` e o teste no navegador, que roda o script na cópia de estresse.

- [ ] `feat: dark share card with the name, the role and the face points`
- [ ] `feat: the card script stops when the face does not fit beside the name`
- [ ] `chore: regenerate the share cards in both languages`
- [ ] `docs: README on regenerating the cards after the face changes`

### Tarefa 5: celular

**Arquivos:** os CSS das áreas e `scripts/browser/phone.mjs`.

**Verificar:** prints de todas as páginas em 390 e 320 px, olhados um a um, e depois `npm run test:browser`.

Os commits desta tarefa saem dos prints. Cada problema achado vira um par:
- `test:`, quando dá para medir, ou o print anotado no ledger, quando não dá;
- `fix:`.

Estimativa: 3 pares, ou seja, 6 commits.

### Tarefa 6: fim do `site.css`

**Verificar:** `npm run build && npm run test:smoke && npm run test:browser`, sem diferença nos prints.

- [ ] `refactor: move the remaining base rules into base.css`
- [ ] `refactor: move the remaining project page rules into pages.css`
- [ ] `refactor: move the remaining motion rules into their area files`
- [ ] `chore: delete site.css and its import`

### Tarefa 7: texto pelo humanizer

**Verificar:** `npm run build && npm run test:smoke` (paridade de chaves e textos). A skill `humanizer:humanizer` roda em cada grupo antes do commit.

- [ ] `fix: Portuguese copy of whoami and help, through the humanizer`
- [ ] `fix: English copy of whoami and help, through the humanizer`
- [ ] `fix: Portuguese copy of fetch, stack and links, through the humanizer`
- [ ] `fix: English copy of fetch, stack and links, through the humanizer`
- [ ] `fix: Portuguese copy of the prompt and error lines, through the humanizer`
- [ ] `fix: English copy of the prompt and error lines, through the humanizer`
- [ ] `fix: Portuguese copy of the face, intro and status bar, through the humanizer`
- [ ] `fix: English copy of the face, intro and status bar, through the humanizer`
- [ ] `fix: Portuguese copy of the project pages and the 404, through the humanizer`
- [ ] `fix: English copy of the project pages and the 404, through the humanizer`
- [ ] `fix: Portuguese titles and descriptions, through the humanizer`
- [ ] `fix: English titles and descriptions, through the humanizer`

### Tarefa 8: revisão de interface

**Como:** a skill `web-design-guidelines` revisa `src/components/**`, `src/layouts/Base.astro`, `src/pages/**`, `src/styles/*.css` e `src/scripts/*.js`.

Cada achado real vira um par: `test:` com o teste falhando, depois `fix:`. Estimativa: 5 pares, ou seja, 10 commits.

### Tarefa 9: revisão de segurança

**Como:** o agente `argus-security`, só leitura. Ele recebe:
- o CSP, com o hash novo;
- o tema no script inline;
- o armazenamento local e de sessão;
- o canvas e os dados do rosto;
- o `sharp` no script;
- o `assets-src/` fora da imagem;
- o `npm audit`.

Cada achado real vira um par `test:`/`fix:`. Estimativa: 3 pares, ou seja, 6 commits.

### Tarefa 10: revisão final do branch

**Como:** o `review-package` das feats 1 a 4 e um revisor no Opus, seguindo o `code-reviewer.md` com o spec, este plano e os `Ruling:` dos ledgers.
- Uma rodada de correções, cada uma um par `test:`/`fix:`.
- Os itens menores vão para o `TODO.md`.

Estimativa: 5 pares, ou seja, 10 commits.

### Tarefa 11: documentação e CI

**Verificar:** `npm run test:smoke` e a leitura dos arquivos. No CI, o job `docker` verde no GitHub.

- [ ] `ci: check that the image serves the still face and holds no source photos`
- [ ] `docs: README for the terminal portfolio, from the top`
- [ ] `docs: README sections for printing and the share cards`
- [ ] `docs: TODO with what was verified and what is left`
- [ ] `docs: mark the visual parts of the first portfolio design as replaced`
- [ ] `docs: mark the four feat plans done, with their commit counts`

**Total previsto: 59 commits contados mais cerca de 32 das tarefas 5, 8, 9 e 10. São uns 91. Se fechar abaixo de 100, conta junto com a feat 3.**
