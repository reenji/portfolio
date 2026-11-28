# Feat 1: fundação, painel e terminal

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** O site passa a ter temas escuro e claro, a Geist Mono, a grade da área de trabalho nas três larguras, a barra do topo, o painel com a íris e um terminal de verdade. A página inicial vira uma sessão de comandos: `whoami`, `fetch`, `ls projetos/`, `cat`, `stack`, `ls links/` e `help`, que se digitam ou se clicam.

**Architecture:**
- Os tokens de cor e de tipo ficam em `src/styles/tokens.css`. O tema claro é `html[data-theme="claro"]`.
- O interpretador de comandos é puro, em `src/lib/commands.js`.
- As respostas são componentes em `src/components/terminal/`, todas renderizadas no HTML. O `src/scripts/terminal.js` só decide o que aparece, digita a linha do comando e anuncia o estado.
- As seções editoriais antigas saem, substituídas pelas respostas.

**Tech Stack:** Astro 7, JavaScript sem framework, CSS por área, `node --test` e Playwright.

**Spec:** [docs/superpowers/specs/2026-11-27-terminal-portfolio-design.md](../specs/2026-11-27-terminal-portfolio-design.md). Plano geral, com os contratos: [00](./2026-11-27-terminal-00-geral.md).

## Global Constraints

As do plano geral valem aqui inteiras. Desta feat:

- **Ponta funcional.** No fim, o site funciona de ponta a ponta no tema escuro, sem rosto, sem roda e sem abertura. Essas partes chegam nas feats 2 e 3, e a grade já reserva o lugar delas.
- **Nada sai sem substituto.**

  | Sai | Entra |
  | --- | --- |
  | Faixa de tecnologias | `stack` |
  | Lista de trabalhos e prévia | `ls projetos/` e `cat` |
  | "Sobre mim" e o topo | `whoami` |
  | Rodapé de contato | `ls links/` |
  | Menu | Barra do topo |

- **Transcrição no computador, com JavaScript:**
  - `whoami`, `fetch` e `ls links/` aparecem de início.
  - Rodar um comando move a resposta dele para o fim, digita a linha do comando e rola até ela.
  - `clear` esconde tudo.
  - Um link direto (`#cmd-…`) mostra a resposta pedida.
- **No celular e sem JavaScript,** todas as respostas aparecem na ordem: `whoami`, `fetch`, `ls projetos/`, `stack`, `ls links/` e `help`. Os `cat` aparecem só no computador sem JavaScript. No celular, os projetos levam à página de cada um.

## Review Focus

- **Foco preso no terminal.** Tab sai da área de rolagem do terminal para a barra do topo e o prompt. O teste está na tarefa 12.
- **Texto incompleto para leitores de tela durante a digitação.** O texto do comando e o da resposta estão no DOM antes da animação. O teste está na tarefa 12.
- **Tema claro em `/en/` e ao trocar de idioma.** O tema vale em `/en/` e continua depois de trocar de idioma. O teste está na tarefa 4.
- **Armazenamento bloqueado.** O tema troca do mesmo jeito. O teste está na tarefa 4.
- **Link direto para um `cat`.** `/#cmd-cat-jarvis` mostra o `cat` do Jarvis já na carga. O teste está na tarefa 12.

---

### Tarefa 1: testes do navegador em módulos

**Arquivos:**
- Criar: `scripts/browser/harness.mjs`, e `scripts/browser/{opening,language,project,still,landing,print,phone,notfound,stress}.mjs`.
- Mudar: `scripts/validate-browser.mjs`.

**Interfaces:** `harness.mjs` exporta:
- `serve(root) → Promise<Server>`;
- `open(options) → Promise<Page>`, que junta os erros de página em `errors`;
- `overflowPast(page, width) → Promise<number>`;
- `buildStressCopy() → string`, `removeStressCopy(dir)` e `STRESS_NAME`.

Cada arquivo de área exporta `default async function (ctx)`, onde `ctx = { base, open, overflowPast, site, slugs, desktop }`.

**Verificar:** `npm run build && npm run test:browser` passa em cada commit.

- [ ] `refactor: move the browser test server and page helpers into a harness`
- [ ] `refactor: move the opening and iris checks into their own file`
- [ ] `refactor: move the language checks into their own file`
- [ ] `refactor: move the project page checks into their own file`
- [ ] `refactor: move the reduced-motion and no-JavaScript checks into their own file`
- [ ] `refactor: move the landing check into its own file`
- [ ] `refactor: move the print check into its own file`
- [ ] `refactor: move the phone checks into their own file`
- [ ] `refactor: move the 404 checks into their own file`
- [ ] `refactor: move the stress copy and its checks into their own file`

### Tarefa 2: smoke em módulos

**Arquivos:**
- Criar: `scripts/smoke/helpers.mjs`, e `scripts/smoke/{pages,copy,links,inline,fonts,iris,projects,sitemap}.mjs`.
- Mudar: `scripts/validate-site.mjs`.

**Verificar:** `npm run build && npm run test:smoke`.

- [ ] `refactor: move the smoke page loader into helpers`
- [ ] `refactor: move the page and metadata checks into their own file`
- [ ] `refactor: move the copy parity checks into their own file`
- [ ] `refactor: move the link checks into their own file`
- [ ] `refactor: move the inline style and script checks into their own file`
- [ ] `refactor: move the font checks into their own file`
- [ ] `refactor: move the iris checks into their own file`
- [ ] `refactor: move the project, sitemap and robots checks into their own file`

### Tarefa 3: tokens do tema escuro

**Arquivos:**
- Criar: `src/styles/tokens.css` e `scripts/browser/theme.mjs`.
- Mudar: `src/styles/site.css`, `src/layouts/Base.astro` e `src/components/Iris.astro`.

**Interfaces:**
- Produz os tokens:
  - cores: `--bg`, `--ink`, `--muted`, `--trace`, `--line`, `--select-bg`, `--select-ink`;
  - fontes: `--mono` e `--sans`;
  - outros: `--pad` e `--ease`.
- Os valores são os da tabela do spec. No escuro, `--muted` e `--trace` valem os dois `#858585`.

**Verificar:** `npm run build && npm run test:smoke && npm run test:browser`.

- [ ] `test: expect a black page with #FAFAF8 text`
  - O `theme.mjs` espera fundo `rgb(0, 0, 0)` e texto `rgb(250, 250, 248)`.
  - Falha: o fundo ainda é `#FAFAF8`.
- [ ] `feat: dark theme tokens` — o `tokens.css` entra antes do `site.css`, e o `:root` de cores sai do `site.css`.
- [ ] `refactor: move the old colour tokens onto the new ones` — `--muted-text`, `--faint` e `--dark-*` viram os tokens novos.
- [ ] `style: buttons in inverse video`
- [ ] `style: dotted link underlines in the trace colour`
- [ ] `style: text selection in inverse video`
- [ ] `style: paper grain tuned for a black page`
- [ ] `style: iris strokes and outline in the ink colour` — `currentColor` no `Iris.astro`.
- [ ] `style: work rows and the cursor preview on the new tokens`
- [ ] `style: contact block as part of the page, set off by a line`
- [ ] `style: the 404 on the new tokens`
- [ ] `style: project facts, cover frame and history log on the new tokens`

### Tarefa 4: tema claro e troca de tema

**Arquivos:**
- Criar: `src/scripts/theme.js`.
- Mudar:
  - `src/styles/tokens.css`, `src/layouts/Base.astro`, `src/scripts/site.js`, `src/site.json`;
  - `public/_headers`, `docker/nginx.conf`, `scripts/validate-security-headers.mjs`;
  - `scripts/smoke/inline.mjs` e `scripts/browser/theme.mjs`.

**Interfaces:**
- Produz `html[data-theme="claro"]`, `localStorage.tema`, `button[data-theme-toggle][aria-pressed]` e o evento `theme:change`.
- O script inline novo é: `document.documentElement.classList.add("js");try{if(localStorage.getItem("tema")==="claro")document.documentElement.dataset.theme="claro"}catch(e){}`.

**Verificar:** `npm run build && npm run test:smoke && npm run test:browser && npm run test:headers`.

- [ ] `test: expect the light tokens under data-theme="claro"` — falha: a página continua preta.
- [ ] `feat: light theme tokens`
- [ ] `test: expect a saved light theme before the first paint, on / and on /en/`
  - O `addInitScript` grava `tema=claro`, e no `domcontentloaded` o `html` tem `data-theme="claro"`.
  - Falha: atributo ausente.
- [ ] `feat: apply the saved theme in the inline script and update its CSP hash in the three places`
- [ ] `test: expect the theme button to switch, remember the theme and keep it after a language switch` — falha: não há botão.
- [ ] `feat: theme button with aria-pressed` — fica no `Base` por enquanto e vai para a barra do topo na tarefa 6.
- [ ] `feat: Portuguese label for the theme button`
- [ ] `feat: English label for the theme button`
- [ ] `feat: switch and save the theme from the button` — o `theme.js`, importado pelo `site.js`, ainda sem `try/catch`.
- [ ] `test: expect the theme to switch when storage throws`
  - O `addInitScript` troca o `localStorage` por um que lança erro.
  - Falha: erro de página.
- [ ] `feat: keep switching the theme when storage is blocked`
- [ ] `feat: theme-color meta follows the theme` — `#000000` ou `#FAFAF8`.
- [ ] `feat: color-scheme meta announces both themes`

### Tarefa 5: fontes e escala

**Arquivos:**
- Mudar: `src/styles/tokens.css`, `src/styles/site.css`, `src/layouts/Base.astro` e `scripts/smoke/fonts.mjs`.
- Criar: `scripts/browser/type.mjs`.

**Verificar:** `npm run build && npm run test:smoke && npm run test:browser`.

- [ ] `test: expect body text in Geist Mono` — falha: a família ainda é Geist.
- [ ] `feat: Geist Mono for the body, 15 px on the desk and 14 px on phones`
- [ ] `style: Geist Sans only for the name and project titles`
- [ ] `feat: type scale tokens` — `--t-1` a `--t-6`: 13, 15, 18, 24, 40 e 72 px.
- [ ] `test: expect the mono font to be preloaded` — falha: o preload ainda é o da `geist-latin`.
- [ ] `feat: preload the mono font instead of the sans one`
- [ ] `style: tabular numbers for every counter`

### Tarefa 6: barra do topo

**Arquivos:**
- Criar: `src/components/desk/TopBar.astro`, `src/styles/desk.css` e `scripts/browser/topbar.mjs`.
- Mudar: `src/layouts/Base.astro`, `src/components/LanguageSwitcher.astro`, `src/site.json`, `src/scripts/site.js` e `scripts/browser/phone.mjs`.
- Apagar: `src/components/Nav.astro`.

**Interfaces:** `header.topbar[data-topbar]` contém o nome (link para a home do idioma), o GitHub, `.lang` e o botão de tema.

**Verificar:** `npm run build && npm run test:browser`.

- [ ] `test: expect the top bar with the name, GitHub, languages and theme at 1440, 390 and 320 px` — falha: não há `[data-topbar]`.
- [ ] `feat: TopBar component with name, GitHub, language switch and theme button`
- [ ] `style: top bar on the desk`
- [ ] `style: top bar in one row on phones down to 320 px`
- [ ] `feat: Portuguese labels for the top bar`
- [ ] `feat: English labels for the top bar`
- [ ] `test: drop the menu checks the top bar replaces`
- [ ] `refactor: remove the old menu, its script and its styles`
- [ ] `style: skip link above the top bar on the new tokens`

### Tarefa 7: grade da área de trabalho e painel

**Arquivos:**
- Mudar: `src/pages/[...locale]/index.astro`, `src/styles/desk.css` e `src/site.json`.
- Criar: `src/styles/panel.css` e `scripts/browser/desk.mjs`.

**Interfaces:**
- `main#conteudo.desk[data-desk]` com as áreas `topbar wheel panel terminal face status hud`.
- `section.panel[data-region="panel"]`.
- `div#terminal.terminal[data-region="terminal"][role="region"][tabindex="0"][aria-labelledby="terminal-title"]`.

**Verificar:** `npm run build && npm run test:smoke && npm run test:browser`.

- [ ] `test: expect the terminal area in the middle of a one-screen grid at 1440 px`
  - Usa as `grid-template-areas` e a altura igual à janela.
  - Falha: não há `.desk`.
- [ ] `feat: desk grid with named areas, today's sections inside the terminal area`
- [ ] `style: one-screen grid from 1200 px`
- [ ] `test: expect the grid without the face column from 900 to 1199 px` — falha: as áreas são as de 1200 px.
- [ ] `style: grid without the face column from 900 to 1199 px`
- [ ] `test: expect one scrolling column below 900 px` — falha: ainda são colunas.
- [ ] `style: transcript column below 900 px`
- [ ] `test: expect the terminal area to scroll inside and take keyboard focus at 1440 px` — falha: sem `tabindex` nem rótulo.
- [ ] `feat: terminal area as a labelled, focusable scroll region`
- [ ] `feat: Portuguese label for the terminal area`
- [ ] `feat: English label for the terminal area`
- [ ] `test: expect the panel above the terminal with the iris and its caption` — falha: a íris ainda está no topo antigo.
- [ ] `feat: panel area with the commit iris, moved from the old hero`
- [ ] `feat: Portuguese label for the panel`
- [ ] `feat: English label for the panel`
- [ ] `style: panel at each of the three widths`

### Tarefa 8: interpretador de comandos

**Arquivos:**
- Criar: `src/lib/commands.js` e `tests/unit/commands.test.mjs`.

**Interfaces:** `COMMANDS`, `parseCommand(input, slugs)` e `complete(prefix, slugs)`, como no plano geral.

**Verificar:** `node --test tests/unit/commands.test.mjs`. O primeiro commit cria o módulo com `parseCommand` sempre devolvendo `{ error: 'unknown' }`, para os testes falharem por asserção.

- [ ] `test: parse help and ajuda`
- [ ] `feat: parse help`
- [ ] `test: parse whoami and sobre`
- [ ] `feat: parse whoami`
- [ ] `test: parse fetch with and without a name`
- [ ] `feat: parse fetch`
- [ ] `test: parse the project listing in its four spellings`
- [ ] `feat: parse the project listing`
- [ ] `test: parse cat with a slug, and report an unknown slug as bad-arg`
- [ ] `feat: parse cat`
- [ ] `test: parse stack and its flags in both languages`
- [ ] `feat: parse stack`
- [ ] `test: parse the links listing in its four spellings`
- [ ] `feat: parse the links listing`
- [ ] `test: parse the theme command with or without a colon, and report a missing argument`
- [ ] `feat: parse the theme command`
- [ ] `test: parse lang en and lang pt, and report any other language as bad-arg`
- [ ] `feat: parse the language command`
- [ ] `test: parse clear and limpar`
- [ ] `feat: parse clear`
- [ ] `test: report an unknown command with the word typed`
- [ ] `feat: report unknown commands`
- [ ] `test: ignore capitals and extra spaces`
- [ ] `feat: normalise case and spaces`
- [ ] `test: complete command names from a prefix`
- [ ] `feat: complete command names`
- [ ] `test: complete project slugs after cat`
- [ ] `feat: complete slugs after cat`

### Tarefa 9: números do `fetch` e grupos do `stack`

**Arquivos:**
- Criar: `src/lib/stats.js`, `src/lib/stack.js`, `tests/unit/stats.test.mjs` e `tests/unit/stack.test.mjs`.
- Mudar: `src/lib/site-iris.js`, `src/site.json` e `scripts/smoke/copy.mjs`.

**Interfaces:** `fetchStats(iris, projects)`, `stackGroups(groups)` e `siteHistory`.

**Verificar:** `npm run test:unit && npm run build && npm run test:smoke`.

- [ ] `refactor: export the loaded history next to the iris`
- [ ] `test: fetchStats takes commits, changes and the first and last dates from the iris`
- [ ] `feat: fetchStats with the git numbers`
- [ ] `test: fetchStats counts projects and published versions`
- [ ] `feat: count projects and versions in fetchStats`
- [ ] `test: stackGroups splits the languages group from the others by id`
- [ ] `feat: stackGroups`
- [ ] `test: every skill group has an id, the same in both languages` — smoke. Falha: os grupos não têm `id`.
- [ ] `feat: ids for the skill groups in both languages`

### Tarefa 10: respostas do terminal

**Arquivos:**
- Criar:
  - `src/components/terminal/{CmdLine,Whoami,Fetch,Projects,ProjectCat,Stack,Links,Help}.astro`;
  - `src/styles/terminal.css` e `scripts/smoke/terminal.mjs`.
- Mudar: `src/site.json` e `src/pages/[...locale]/index.astro`.

**Interfaces:**
- Cada resposta é `section.cmd#cmd-<id>[data-cmd]`, com `h2.cmd-line#cmd-<id>-title`.
- O `CmdLine` recebe `{ id, input }` e escreve `span.cmd-prompt` (`<nome>@dev ~`) e `code.cmd-input`.

**Verificar:** `npm run build && npm run test:smoke`. Os testes de smoke conferem as duas línguas.

- [ ] `test: expect every command section to open with the prompt and its command` — falha: não há `section.cmd`.
- [ ] `feat: CmdLine component`
- [ ] `style: command line with the prompt in the muted colour and the command in ink`
- [ ] `test: expect whoami to print the name, role, intro and about text`
- [ ] `feat: whoami output`
- [ ] `feat: Portuguese copy for whoami`
- [ ] `feat: English copy for whoami`
- [ ] `style: whoami with the name in Geist Sans, fitted by data-fit`
- [ ] `test: expect fetch to print commits, changes, first and last dates, projects and versions`
- [ ] `feat: fetch output from fetchStats`
- [ ] `feat: Portuguese labels for fetch`
- [ ] `feat: English labels for fetch`
- [ ] `style: fetch as aligned key and value columns`
- [ ] `test: expect ls projetos/ to list every project with a link`
- [ ] `feat: project listing output`
- [ ] `feat: Portuguese copy for the project listing`
- [ ] `feat: English copy for the project listing`
- [ ] `style: project listing with the covers on phones`
- [ ] `test: expect a cat per project with summary, facts, links and history`
- [ ] `feat: cat output per project`
- [ ] `feat: Portuguese labels for the project facts`
- [ ] `feat: English labels for the project facts`
- [ ] `style: project facts as key and value columns`
- [ ] `feat: git log of the project history inside cat` — reaproveita o `History.astro`.
- [ ] `feat: link from cat to the project page`
- [ ] `test: expect stack to print the languages group and then the other groups`
- [ ] `feat: stack output from stackGroups`
- [ ] `feat: Portuguese copy for stack`
- [ ] `feat: English copy for stack`
- [ ] `style: stack groups in columns`
- [ ] `test: expect ls links/ to print only the filled contacts` — reaproveita as checagens de campo vazio.
- [ ] `feat: links output`
- [ ] `feat: Portuguese copy for links`
- [ ] `feat: English copy for links`
- [ ] `style: links in one row of dotted underlines`
- [ ] `test: expect help to list every command as a link to its output` — `a[data-run][href="#cmd-…"]`.
- [ ] `feat: help output with one link per command`
- [ ] `feat: Portuguese descriptions for help`
- [ ] `feat: English descriptions for help`
- [ ] `style: help in two columns, command and description`

### Tarefa 11: a transcrição no lugar das seções antigas

**Arquivos:**
- Mudar: `src/pages/[...locale]/index.astro`, `src/layouts/Base.astro`, `src/scripts/site.js`, `src/styles/site.css`, `src/styles/print.css` e `scripts/browser/*.mjs`.
- Apagar: `src/components/{Marquee,WorkList,Contact}.astro`.

**Verificar:** `npm run build && npm run test:smoke && npm run test:browser`.

- [ ] `test: expect the outputs in transcript order inside the terminal area` — falha: as seções antigas ainda estão lá.
- [ ] `test: adapt the reduced-motion and no-JavaScript checks to the transcript` — falha até o próximo commit.
- [ ] `test: adapt the print check to the transcript` — falha até o próximo commit.
- [ ] `feat: the terminal transcript replaces the hero, work, about, skills and contact sections`
- [ ] `refactor: remove the technology band, now the stack output` — componente, script, estilos e checagens.
- [ ] `refactor: remove the work list and its cursor preview, now the project listing`
- [ ] `refactor: remove the contact footer, now the links output`
- [ ] `refactor: remove the about scrub, now the typed output`
- [ ] `test: drop the landing check, whose band is gone`
- [ ] `refactor: move the print rules out of site.css into print.css`
- [ ] `style: print the transcript dark on white`
- [ ] `style: remove the editorial section styles left without markup`

### Tarefa 12: prompt e execução

**Arquivos:**
- Criar: `src/components/terminal/Prompt.astro`, `src/scripts/terminal.js` e `scripts/browser/terminal.mjs`.
- Mudar: `src/pages/[...locale]/index.astro`, `src/scripts/site.js`, `src/styles/terminal.css` e `src/site.json`.

**Interfaces:**
- Consome `parseCommand` e `complete`.
- Ouve `desk:run`.
- Dispara `desk:shown` e `terminal:state`.
- Usa `form.prompt[data-prompt]` e `input#prompt-input`.

**Verificar:** `npm run build && npm run test:browser`.

- [ ] `test: expect a labelled prompt at the end of the terminal` — falha: não há `[data-prompt]`.
- [ ] `feat: Prompt component with a labelled input`
- [ ] `feat: Portuguese label and placeholder for the prompt`
- [ ] `feat: English label and placeholder for the prompt`
- [ ] `style: prompt with a block cursor`
- [ ] `test: expect the cursor to stop blinking after 5 s` — falha: a animação continua.
- [ ] `feat: stop the cursor blink after 5 s`
- [ ] `test: expect the desk to start with whoami, fetch and links shown and the rest hidden` — falha: tudo à mostra.
- [ ] `feat: start the desk transcript with whoami, fetch and links`
- [ ] `test: expect a link to #cmd-cat-jarvis to show that output on load` — falha: o `cat` fica escondido.
- [ ] `feat: show the output a link points to on load`
- [ ] `test: expect Enter to run a command and move its output to the end` — falha: nada acontece.
- [ ] `feat: run a command from the prompt and move its output to the end`
- [ ] `test: expect the command line typed in under 0.6 s, with the full text in the DOM from the start` — falha: sem digitação.
- [ ] `feat: type the command line before the output appears`
- [ ] `test: expect no typing with reduced motion` — falha: a digitação roda.
- [ ] `feat: show outputs at once with reduced motion`
- [ ] `test: expect terminal:state typing and then idle` — falha: nenhum evento.
- [ ] `feat: announce the terminal state`
- [ ] `test: expect desk:shown with the path and the position` — falha: nenhum evento.
- [ ] `feat: announce the output shown`
- [ ] `test: expect up and down to walk the prompt history` — falha: o campo não muda.
- [ ] `feat: prompt history on the arrow keys`
- [ ] `test: expect Tab to complete commands and slugs` — falha: o foco sai do campo.
- [ ] `feat: complete with Tab`
- [ ] `test: expect clear to empty the desk transcript` — falha: nada some.
- [ ] `feat: clear the transcript`
- [ ] `test: expect tema and lang to switch the theme and the language` — falha: comando sem efeito.
- [ ] `feat: run the theme and language commands`
- [ ] `test: expect an unknown command to print an error line that points to help` — falha: nada impresso.
- [ ] `feat: print errors for unknown commands and bad arguments`
- [ ] `feat: Portuguese copy for the error lines`
- [ ] `feat: English copy for the error lines`
- [ ] `test: expect help links to run their command` — falha: só pulam para a âncora.
- [ ] `feat: run commands from help links`
- [ ] `test: expect the colon to focus the prompt only with focus in the desk, never while typing, and Tab to leave the terminal area` — falha: `:` sem efeito.
- [ ] `feat: colon focuses the prompt from the desk`
- [ ] `test: expect phones to keep every output in order and scroll to the one run` — falha: a resposta é movida.
- [ ] `feat: phones scroll to the output instead of moving it`

### Tarefa 13: documentação

**Verificar:** a leitura dos arquivos e `npm run test:smoke`.

- [ ] `docs: README sections for the themes and the terminal commands`
- [ ] `docs: README notes on editing the outputs' copy in site.json`
- [ ] `docs: TODO marks feat 1 and its checks`

### Fim da feat

**Duas revisões:**
- **Branch da feat:** o `review-package` vai da base da feat à ponta, e um revisor no Opus o lê com o `code-reviewer.md`, o spec, este plano e os `Ruling:` do ledger.
- **Interface:** a skill `web-design-guidelines` revisa a interface nova.

Cada achado real vira um par `test:`/`fix:`, numa rodada só. Esses commits entram na contagem da feat, e os itens menores vão para o `TODO.md`.

**Total previsto: 206 commits, mais os pares das revisões do fim da feat.**
