# Portfólio Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Trocar o site do Argus por um portfólio estático em PT-BR e EN, com a íris de commits e as animações do protótipo aprovado.

**Architecture:** O projeto Astro 7 estático continua. Sai tudo que é do Argus (páginas de conta, gateway, Supabase, workflows). Entram um arquivo de texto da interface (`src/site.json`), uma coleção de projetos em Markdown, uma biblioteca pura da íris (`src/lib/iris.js`) e um script de cliente com as animações.

**Tech Stack:** Astro 7.4, content collections (`glob` loader), JavaScript sem framework, CSS próprio, Node 22 (`node --test`), Playwright.

**Spec:** `docs/superpowers/specs/2026-11-27-portfolio-design.md`

## Global Constraints

- Astro 7 estático (`output: 'static'`, `build.format: 'directory'`), sem framework de UI, sem bundler extra, sem `sharp`.
- CSP sem `'unsafe-inline'`; nenhum `<style>` nem atributo `style` no HTML gerado; um único script inline, `document.documentElement.classList.add("js")`, liberado por hash em `public/_headers`, `docker/nginx.conf` e `scripts/validate-security-headers.mjs`.
- `build.inlineStylesheets: 'never'`.
- Cores: `--bg #fafaf8`, `--ink #171717`, `--muted #858585` (só texto grande e traços), `--muted-text #6e6e6e`, `--line #eaeaea`.
- Fontes: Geist e Geist Mono variáveis, latin e latin-ext, em `public/fonts/`, com `public/fonts/OFL-Geist.txt`.
- Português na raiz, inglês em `/en/`; as rotas de projeto são `/projetos/<slug>/` nos dois idiomas.
- Todo texto visível passa pelo humanizer; nenhum fato inventado; campos vazios de contato não geram link.
- `prefers-reduced-motion: reduce` mostra a página inteira e parada.
- Sem deploy, sem pull request, sem merge.

## Review Focus

- Build sem histórico do Git (clone raso no CI antigo, imagem Docker sem `.git`): a íris usa `src/data/iris.json` e o build não falha. Teste na Task 2 (`readGitHistory` devolve `null` fora de um repositório) e no job `docker` do CI.
- Projeto sem imagem e sem histórico (Rokid XR): página e lista sem `<img>` quebrada e sem seção "Histórico" vazia. Teste no smoke da Task 4.
- Visitante sem JavaScript: nome, trabalhos e "Sobre mim" visíveis. Teste no navegador da Task 4 com `javaScriptEnabled: false`.
- E-mail, LinkedIn ou currículo vazios: nenhum `href=""` nem `mailto:` vazio. Teste no smoke da Task 4.
- Celular de 390 px com título longo ("Plataforma do Argus"): sem rolagem lateral na home e nas páginas de projeto. Teste no navegador da Task 4.

---

### Task 1: Tirar o Argus do repositório

**Files:**
- Delete: `src/pages/[...locale]/{admin,changelog,conta,pagamento,planos,terminal}.astro`, `src/components/{LicensingCopy,PixelIcon}.astro`, `src/scripts/{admin,license,payment}.js`, `src/scripts/lib/`, `src/license-copy.json`, `src/styles/licensing.css`, `functions/api/`, `supabase/`, `docs/api/`, `docs/backend/`, `docs/licensing-v1.md`, `docs/produto.md`, `tests/backend/`, `tests/unit/{downloads,session}.test.mjs`, `scripts/{build-mascot-blink,setup-stripe,test-backend,validate-backend-gateway,validate-release-assets,validate-stripe-setup,validate-supabase-grants}.mjs`, `scripts/lib/`, `.github/workflows/{payment-reconcile,supabase-keepalive}.yml`, `media/`, `privacy.md`, `terms.md`, `plan.md`, `.mcp.json`
- Move antes de apagar: `public/social-card-pt-br.png` vira a imagem do Jarvis na Task 3.
- Modify: `package.json` (tira `test:gateway`, `test:release`, `test:supabase`, `test:stripe-setup`, `stripe:setup`, `test:db`, `test:functions`, `test:backend` e a devDependency `deno`), `.github/workflows/site-validation.yml` (tira o job `backend` e os passos dos scripts apagados)

- [ ] **Step 1:** Apagar os arquivos e ajustar `package.json` e o workflow; `npm install` para atualizar o lockfile.
- [ ] **Step 2:** `git grep -nIE "supabase|stripe|license-copy|ARGUS_BACKEND" -- . ':!docs/superpowers'` só pode achar arquivos que as Tasks 3 a 6 reescrevem.
- [ ] **Step 3:** Commit `refactor: remove the Argus product site, backend and its workflows`.

### Task 2: Biblioteca da íris

**Files:**
- Create: `src/lib/iris.js`, `scripts/update-iris.mjs`, `src/data/iris.json`
- Test: `tests/unit/iris.test.mjs`

**Interfaces:**
- Produces:
  - `parseGitLog(text: string): Array<{ date: string, sizes: number[] }>`: lê `git log --no-merges --reverse --numstat --format=@%ad --date=short`; arquivo binário (`-`) vale 40; commit sem arquivo é ignorado.
  - `readGitHistory(cwd: string): Array<{date, sizes}> | null`: `null` sem Git, fora de repositório ou com clone raso.
  - `loadHistory(cwd: string, snapshot: {commits: Array<{d: string, s: number[]}>}): Array<{date, sizes}>`: Git se der, senão o snapshot.
  - `buildIris(history): { paths: Array<{ tone: number, width: number, opacity: number, d: string }>, commits: number, changes: number, first: string | null, last: string | null }`, com 24 tons, larguras `[0.8, 1.15, 1.6]`, centro `(600, 360)`, raio externo 262 e pupila 88 (os valores do protótipo).
  - `IRIS_GEOMETRY = { cx: 600, cy: 360, outer: 262, pupil: 88, lids: 'M60 360C330 60 870 60 1140 360C870 660 330 660 60 360Z', viewBox: '0 110 1200 500' }`.

- [ ] **Step 1: Testes que falham** em `tests/unit/iris.test.mjs`:
  - `parseGitLog` com dois commits, um binário e um commit vazio devolve `[{date:'2026-10-02', sizes:[3, 40]}, {date:'2026-10-03', sizes:[7]}]`.
  - `buildIris` de 3 commits com 5 arquivos gera 5 segmentos `M…L…` no total, `commits === 3`, `changes === 5`, `first`/`last` iguais às datas.
  - Todo ponto dos segmentos fica a no máximo `outer` do centro e a pelo menos `pupil` dele.
  - Duas chamadas com a mesma entrada devolvem o mesmo `d`.
  - `buildIris([])` devolve `paths: []`, `commits: 0`, `first: null`.
  - `readGitHistory` num diretório temporário sem Git devolve `null`.
- [ ] **Step 2:** `node --test tests/unit/iris.test.mjs` falha com "Cannot find module".
- [ ] **Step 3:** Implementar `src/lib/iris.js`. Semente pseudoaleatória por índice do commit e do arquivo (sem hash de commit no site). `scripts/update-iris.mjs` grava `src/data/iris.json` como `{ "commits": [{ "d": "2026-10-02", "s": [12, 3] }] }` e não faz nada, com aviso, quando `readGitHistory` devolve `null`. Rodar o script para criar o snapshot.
- [ ] **Step 4:** `node --test tests/unit/iris.test.mjs` passa.
- [ ] **Step 5:** Commit `feat: draw the commit iris from git history`.

### Task 3: Texto, projetos, fontes e imagens

**Files:**
- Create: `src/site.json`, `src/content.config.ts`, `src/content/projects/{pt-br,en}/{jarvis,plataforma-argus,rokid-xr}.md`, `public/fonts/geist-*.woff2`, `public/fonts/OFL-Geist.txt`, `public/projects/jarvis/cover.webp`, `public/projects/plataforma-argus/cover.webp`, `public/favicon.svg`, `public/social-card.png`
- Modify: `src/i18n/copy.ts`, `src/site-config.ts`
- Delete: `src/content.json`, fontes DM e IBM Plex com as licenças, `public/argus-*`

**Interfaces:**
- Produces:
  - `src/site.json`: `{ person: { name, github, email, linkedin, cv }, tools: string[], locales: { 'pt-BR': Copy, en: Copy } }`, onde `Copy` tem `meta`, `a11y`, `nav`, `hero`, `marquee`, `works`, `about`, `skills.groups[{title, items}]`, `contact`, `footer`, `project`, `notFound`, `months` (12 abreviações). As duas línguas têm as mesmas chaves.
  - `copyFor(lang: Locale): Copy` e `person` em `src/i18n/copy.ts`.
  - `SITE_URL` (de `PUBLIC_SITE_URL`, padrão `https://reenji.pages.dev`, sem barra final) em `src/site-config.ts`.
  - Coleção `projects`, `glob({ pattern: '*/*.md', base: './src/content/projects' })`, id `pt-br/jarvis`; frontmatter `{ title, summary, year: number, order: number, status?: string, cover?: string, coverAlt?: string, stack: string[], links: {label, href}[], history: {date: string, version?: string, text?: string}[] }`; corpo = "O que é".

- [ ] **Step 1:** Escrever o texto em português, passar pelo humanizer, traduzir para inglês e passar de novo. Fatos só dos repositórios: Jarvis com cinco versões de 0.1.0 (7/10/2026) a 0.3.2 (20/11/2026); site do Argus no ar em PT e EN em 26/10/2026; pedidos e pagamentos com Stripe e Pix em 23/11/2026; primeiro commit do site em 2/10/2026. E-mail, LinkedIn e currículo vazios.
- [ ] **Step 2:** Copiar as fontes de `@fontsource-variable/geist@5.3.0` e `@fontsource-variable/geist-mono@5.3.0` (latin e latin-ext) e a licença; converter a imagem de divulgação e a captura da home do Argus para WebP com `ffmpeg`; desenhar o favicon (olho) e gerar `social-card.png` 1200×630 com Playwright.
- [ ] **Step 3:** `npx astro sync` sem erro de esquema.
- [ ] **Step 4:** Commit `feat: portfolio copy, projects, fonts and images`.

### Task 4: Layout, páginas, estilos e animações

**Files:**
- Create: `src/components/{Nav,Iris,Marquee,WorkList,History,Contact}.astro`, `src/pages/[...locale]/projetos/[slug].astro`
- Modify: `src/layouts/Base.astro`, `src/components/LanguageSwitcher.astro`, `src/pages/[...locale]/index.astro`, `src/pages/404.astro`, `src/pages/robots.txt.ts`, `src/pages/sitemap.xml.ts`, `src/styles/fonts.css`, `src/styles/site.css`, `src/scripts/site.js`, `astro.config.mjs` (sem o gateway, `inlineStylesheets: 'never'`, `site` de `PUBLIC_SITE_URL`)
- Delete: `src/components/SiteNav.astro`
- Test: `scripts/validate-site.mjs`, `scripts/validate-browser.mjs`

**Interfaces:**
- Consumes: `buildIris`, `loadHistory`, `IRIS_GEOMETRY` (Task 2); `copyFor`, `person`, `SITE_URL`, coleção `projects` (Task 3); `localePath`, `localeStaticPaths` de `src/i18n/paths.ts`.
- Produces (marcadores que os testes usam): `[data-iris]` no SVG com `data-commits` e `data-changes`; `[data-count]` no contador; `.iris-pupil`; `[data-split]` no nome; `[data-reveal]`; `[data-scrub]`; `.work[data-preview]` e `.preview`; `[data-menu-toggle]` com `aria-controls="menu"`; `[data-lang]` no seletor; `[data-not-found]` na 404; `#conteudo`, `#trabalhos`, `#sobre`, `#contato`.

- [ ] **Step 1: Testes que falham.** Reescrever `scripts/validate-site.mjs` para: páginas `/`, `/en/`, `/projetos/<slug>/` e `/en/projetos/<slug>/` para cada projeto; `lang`, título, Open Graph, canonical e `hreflang`; mesmas chaves em `pt-BR` e `en` de `src/site.json`; mesmos slugs nas duas pastas de projetos; links internos e âncoras existentes e no mesmo idioma; nenhum `href=""`; nenhum `<style>` ou `style=` no HTML; único script inline com hash presente no CSP; fontes locais com `OFL-Geist.txt`; íris com `data-commits` > 0 igual ao número do contador; Rokid XR sem `<img>` e sem "Histórico"; sitemap e robots; 404 sem canonical e com `noindex`. Reescrever `scripts/validate-browser.mjs` para: abertura termina com o contador igual a `data-commits` e sem erro de página; movimento reduzido e sem JavaScript mostram nome, trabalhos e "Sobre mim"; passar o mouse numa linha liga `.preview.is-on` com a camada certa; em 390 px sem rolagem lateral na home e nas páginas de projeto; menu abre e fecha com `aria-expanded`; clicar em EN grava `site-locale=en`; `/rota-inexistente/` responde 404 e `/en/rota-inexistente/` mostra o texto em inglês.
- [ ] **Step 2:** `npm run build && npm run test:smoke` falha nas páginas que faltam.
- [ ] **Step 3:** Implementar seguindo o protótipo aprovado, com atrasos por classe e `--i` por CSSOM.
- [ ] **Step 4:** `npm run check && npm run build && npm run test:smoke && npx playwright install chromium && npm run test:browser` passam.
- [ ] **Step 5:** Commit `feat: portfolio pages with the commit iris and motion`.

### Task 5: Hospedagem, idioma e cabeçalhos

**Files:**
- Modify: `public/_headers`, `public/_routes.json` (`/`, `/projetos`, `/projetos/*`, `/en`, `/en/*`), `functions/_middleware.js` (cookie `site-locale`, sem exceção de `/api`), `docker/nginx.conf` (sem `/api/`), `Dockerfile`, `docker-compose.yml` (`PUBLIC_SITE_URL`, `SITE_PORT`), `wrangler.toml` (`name = "reenji"`, sem `[vars]`), `.env.example`
- Test: `scripts/validate-locale-middleware.mjs`, `scripts/validate-security-headers.mjs`

- [ ] **Step 1:** Atualizar os dois testes para o cookie novo, as rotas novas e o hash novo; rodar e ver falhar.
- [ ] **Step 2:** Atualizar os arquivos.
- [ ] **Step 3:** `npm run test:locale && npm run test:headers` passam.
- [ ] **Step 4:** Commit `feat: hosting, locale routing and headers for the portfolio`.

### Task 6: CI e documentação

**Files:**
- Modify: `.github/workflows/site-validation.yml` (`fetch-depth: 0` no job `validate`; job `docker` sem o passo da API), `README.md`, `TODO.md`

- [ ] **Step 1:** README: o que é o site, como adicionar um projeto, como atualizar a íris, comandos, idiomas, container e deploy manual no projeto `reenji`. TODO: o que foi verificado e o que depende do usuário. Passar o texto pelo humanizer.
- [ ] **Step 2:** Rodar a sequência inteira do CI localmente: `npm ci`, `check`, `build`, `test:locale`, `test:smoke`, `test:unit`, `test:browser`, `test:headers`; e o job `docker` se houver Docker.
- [ ] **Step 3:** Revisão da interface com `web-design-guidelines`, revisão de segurança com o agente `argus-security` e revisão do branch inteiro; corrigir o que for real.
- [ ] **Step 4:** Commit `docs: describe the portfolio and its pending content` e push para `claude/blissful-knuth-fjwcie`.
