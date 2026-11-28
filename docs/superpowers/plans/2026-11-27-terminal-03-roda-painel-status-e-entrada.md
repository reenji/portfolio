# Feat 3: roda, painel, status e entrada

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A área de trabalho fica completa. Entram:
- a íris como buraco negro no painel, com os números e as barras de commits por semana;
- a roda de projetos, que escolhe o que o terminal mostra;
- a barra de status, que acompanha o terminal e o olho;
- o teclado e o mouse desenhados, que acendem com o que o visitante faz.

**Architecture:**
- A matemática da roda, as semanas e o teclado ficam em módulos puros: `wheel.js`, `weekly.js` e `keyboard.js`.
- Os componentes ficam em `src/components/desk/`.
- O comportamento fica em `wheel.js`, `status.js` e `hud.js`, em `src/scripts/`. Eles conversam com o terminal e o rosto pelos eventos do plano geral.

**Tech Stack:** Astro 7, JavaScript sem framework, SVG, CSS 3D via CSSOM, `node --test` e Playwright.

**Spec:** [docs/superpowers/specs/2026-11-27-terminal-portfolio-design.md](../specs/2026-11-27-terminal-portfolio-design.md). Plano geral: [00](./2026-11-27-terminal-00-geral.md). Começa depois das feats 1 e 2.

## Global Constraints

As do plano geral valem aqui inteiras. Desta feat:

- **Teclado e mouse desenhados.** Aparecem só no computador com mouse e ficam escondidos dos leitores de tela. Nada do que se digita vai para armazenamento, cookie ou rede.
- **Roda.** Abaixo de 900 px ela some, e o `ls projetos/` faz o papel dela. Sem JavaScript, ela é uma lista de links.
- **Barras por semana.** Contam só commits do histórico, sem números inventados.

## Review Focus

- **Só teclado na roda.** A roda é uma parada só do Tab, e as setas trocam o bloco. O teste está na tarefa 3.
- **Digitação guardada em algum lugar.** Os testes do teclado espionam armazenamento, cookies e rede durante a digitação. Estão na tarefa 5.
- **Movimento reduzido.** A roda troca sem giro animado, e o painel fica parado. Os testes estão nas tarefas 1 e 3.
- **Tela de toque.** Sem teclado e mouse desenhados e sem dicas de tecla. Os testes estão nas tarefas 4 e 5.
- **Depois da abertura.** A íris do painel não repete a varredura. O teste está na tarefa 1.

---

### Tarefa 1: íris como buraco negro e números no painel

**Arquivos:**
- Criar: `src/components/desk/PanelNumbers.astro`, `src/scripts/panel.js`, `scripts/smoke/panel.mjs` e `scripts/browser/panel.mjs`.
- Mudar: `src/components/Iris.astro`, `src/styles/panel.css`, `src/scripts/site.js` e `src/site.json`.

**Interfaces:** consome `fetchStats` da feat 1 e o fim da abertura da feat 2 (`sessionStorage['intro-vista']` e `data-step="desk"`).

**Verificar:** `npm run build && npm run test:smoke && npm run test:browser`.

- [ ] `refactor: move the iris behaviour out of site.js into panel.js`
- [ ] `test: expect the pupil filled with the page background on both themes` — falha: a pupila usa a cor do texto.
- [ ] `style: pupil in the background colour, the black hole`
- [ ] `style: soft ring around the iris outline`
- [ ] `style: iris sized to the panel row`
- [ ] `style: iris caption under the iris in the panel`
- [ ] `test: expect the panel to show commits, changes and the first and last dates` — falha: só a íris.
- [ ] `feat: panel numbers from fetchStats`
- [ ] `feat: Portuguese labels for the panel numbers`
- [ ] `feat: English labels for the panel numbers`
- [ ] `style: panel numbers in a column beside the iris`
- [ ] `style: iris and numbers stacked above the transcript on phones`
- [ ] `test: expect the panel iris not to sweep again right after the intro` — falha: a varredura repete.
- [ ] `feat: skip the iris sweep when the intro has just shown it`

### Tarefa 2: barras de commits por semana

**Arquivos:**
- Criar: `src/lib/weekly.js`, `tests/unit/weekly.test.mjs` e `src/components/desk/WeekBars.astro`.
- Mudar: `src/styles/panel.css`, `src/site.json` e `scripts/smoke/panel.mjs`.

**Interfaces:** `commitsPerWeek(history) → { week, commits }[]`. Consome `siteHistory`.

**Verificar:** `npm run test:unit && npm run build && npm run test:smoke`. O primeiro commit cria o módulo devolvendo `[]`.

- [ ] `test: count commits per week, weeks starting on Monday`
- [ ] `feat: commitsPerWeek groups commits by Monday`
- [ ] `test: label each week with its Monday as YYYY-MM-DD`
- [ ] `feat: Monday dates as week labels`
- [ ] `test: fill the weeks without commits with zero`
- [ ] `feat: fill the empty weeks`
- [ ] `test: expect the panel to draw one bar per week, its count in a title` — smoke. Falha: não há barras.
- [ ] `feat: WeekBars component with SVG bars`
- [ ] `feat: Portuguese label and bar titles`
- [ ] `feat: English label and bar titles`
- [ ] `style: bars in the trace colour, the current week in ink`

### Tarefa 3: roda de projetos

**Arquivos:**
- Criar: `src/lib/wheel.js`, `tests/unit/wheel.test.mjs`, `src/components/desk/{Wheel,MiniIris}.astro`, `src/scripts/wheel.js` e `src/styles/wheel.css`.
- Criar os testes `scripts/smoke/wheel.mjs` e `scripts/browser/wheel.mjs`.
- Mudar: `src/pages/[...locale]/index.astro`, `src/scripts/site.js` e `src/site.json`.

**Interfaces:**
- `tileTransform(index, selected, total) → { angle, depth, opacity }`.
- Dispara `desk:run` com `source: 'wheel'`.
- Ouve `desk:shown`.
- Marcação: `nav.wheel[data-region="wheel"]` e `a.tile[data-tile][href="#cmd-…"]`.

**Verificar:** `npm run test:unit && npm run build && npm run test:smoke && npm run test:browser`.

- [ ] `test: tileTransform puts the selected tile flat and in front` — falha: módulo vazio.
- [ ] `feat: tileTransform for the selected tile`
- [ ] `test: tileTransform turns the other tiles away by their distance and fades them`
- [ ] `feat: angle, depth and opacity by distance`
- [ ] `test: expect a wheel with tiles for whoami, each project, stack and links, each linking to its output` — falha: não há `.wheel`.
- [ ] `feat: Wheel component with one tile per output`
- [ ] `feat: whoami tile with the name in Geist Sans`
- [ ] `style: whoami tile`
- [ ] `feat: project tiles with their covers`
- [ ] `test: expect a small iris on project tiles without a cover` — falha: tile vazio.
- [ ] `feat: MiniIris for projects without a cover`
- [ ] `feat: stack tile with the names from the tools list`
- [ ] `style: stack tile as a grid of names`
- [ ] `feat: links tile`
- [ ] `feat: Portuguese labels for the wheel and its tiles`
- [ ] `feat: English labels for the wheel and its tiles`
- [ ] `test: expect the tiles placed on a cylinder by script` — falha: tiles sem transformação.
- [ ] `feat: place the tiles on a cylinder through CSSOM`
- [ ] `style: selected tile in inverse video`
- [ ] `style: marker beside the selected tile`
- [ ] `test: expect the wheel to turn with the mouse wheel` — falha: nada gira.
- [ ] `feat: turn the wheel with the mouse wheel`
- [ ] `test: expect the wheel to turn when dragged` — falha: nada gira.
- [ ] `feat: turn the wheel by dragging`
- [ ] `feat: settle on the nearest tile after a turn`
- [ ] `test: expect the arrow keys to move the selection while the wheel has focus` — falha: a página rola.
- [ ] `feat: arrow keys on the focused wheel`
- [ ] `test: expect one tile in the tab order, aria-current on the selected one` — falha: todos os tiles no Tab.
- [ ] `feat: roving tabindex and aria-current`
- [ ] `test: expect a click or Enter on a tile to run its command in the terminal` — falha: só pula para a âncora.
- [ ] `feat: tiles send desk:run`
- [ ] `test: expect the wheel to follow outputs run from the prompt` — falha: a seleção fica.
- [ ] `feat: select the tile of the output shown`
- [ ] `test: expect no turning animation with reduced motion` — falha: há transição.
- [ ] `feat: turn without animation with reduced motion`
- [ ] `style: plain list of tiles without JavaScript`
- [ ] `test: expect no wheel below 900 px` — falha: a roda aparece.
- [ ] `style: hide the wheel below 900 px`

### Tarefa 4: barra de status

**Arquivos:**
- Criar: `src/components/desk/StatusBar.astro`, `src/scripts/status.js`, `src/styles/status.css`, `scripts/smoke/status.mjs` e `scripts/browser/status.mjs`.
- Mudar: `src/pages/[...locale]/index.astro`, `src/scripts/site.js` e `src/site.json`.

**Interfaces:**
- `footer.status[data-region="status"]`.
- Ouve `desk:shown`, `face:state` e `terminal:state`.

**Verificar:** `npm run build && npm run test:smoke && npm run test:browser`.

- [ ] `test: expect a status bar with the name, the path, counters, eye and terminal states and key hints` — falha: não há `.status`.
- [ ] `feat: StatusBar component`
- [ ] `feat: commits, projects and since from fetchStats`
- [ ] `feat: Portuguese labels, states and key hints`
- [ ] `feat: English labels, states and key hints`
- [ ] `style: status bar in lowercase columns`
- [ ] `style: status bar at the end of the transcript on phones, not fixed`
- [ ] `style: status bar lines in the light theme`
- [ ] `test: expect the path and position to follow desk:shown` — falha: o caminho fica.
- [ ] `feat: path and position from desk:shown`
- [ ] `test: expect the eye state to follow face:state` — falha: o estado fica.
- [ ] `feat: eye state from face:state`
- [ ] `test: expect the terminal state to follow terminal:state` — falha: o estado fica.
- [ ] `feat: terminal state from terminal:state`
- [ ] `test: expect no key hints on touch screens` — falha: as dicas aparecem.
- [ ] `feat: hide the key hints without a fine pointer`

### Tarefa 5: teclado e mouse desenhados

**Arquivos:**
- Criar: `src/lib/keyboard.js`, `tests/unit/keyboard.test.mjs`, `src/components/desk/InputHud.astro`, `src/scripts/hud.js` e `src/styles/hud.css`.
- Criar os testes `scripts/smoke/hud.mjs` e `scripts/browser/hud.mjs`.
- Mudar: `src/pages/[...locale]/index.astro` e `src/scripts/site.js`.

**Interfaces:**
- `ROWS` e `keyFor(code)`.
- `div.hud[data-region="hud"][aria-hidden="true"]`.
- A disposição é ABNT2, com Ç.

**Verificar:** `npm run test:unit && npm run build && npm run test:smoke && npm run test:browser`.

- [ ] `test: keyboard rows follow the ABNT2 layout, with Ç` — falha: módulo vazio.
- [ ] `feat: ABNT2 keyboard rows`
- [ ] `test: keyFor maps event codes to keys and ignores unknown codes`
- [ ] `feat: keyFor`
- [ ] `test: expect a keyboard and mouse drawing on the desk, hidden from screen readers` — falha: não há `.hud`.
- [ ] `feat: InputHud with the keyboard in SVG`
- [ ] `style: keyboard outline in the trace colour`
- [ ] `feat: mouse in SVG with two buttons and a wheel`
- [ ] `style: mouse outline`
- [ ] `test: expect a key to light while held, with nothing typed reaching storage, cookies or the network` — falha: nada acende.
- [ ] `feat: light a key on keydown`
- [ ] `test: expect the key to go dark on release` — falha: ela continua acesa.
- [ ] `feat: clear a key on keyup`
- [ ] `test: expect every key to go dark when the window loses focus` — falha: teclas presas.
- [ ] `feat: clear all keys on blur`
- [ ] `test: expect the mouse buttons to light while pressed` — falha: nada acende.
- [ ] `feat: light the mouse buttons`
- [ ] `test: expect a cursor position readout beside the mouse` — falha: não há leitura.
- [ ] `feat: cursor position readout`
- [ ] `test: expect no keyboard or mouse on touch screens and phones` — falha: o desenho aparece.
- [ ] `feat: keyboard and mouse only with a fine pointer on the desk`
- [ ] `style: keyboard and mouse in the light theme`

### Tarefa 6: documentação

- [ ] `docs: README sections for the wheel, the status bar and the drawn keyboard and mouse`
- [ ] `docs: TODO marks feat 3 and its checks`

### Fim da feat

**Revisão do branch da feat:** o `review-package` vai da base da feat à ponta, e um revisor no Opus o lê com o `code-reviewer.md`, o spec, este plano e os `Ruling:` do ledger.

Cada achado real vira um par `test:`/`fix:`, numa rodada só, e esses commits entram na contagem da feat.

**Total previsto: 103 commits, mais os pares da revisão do fim da feat.**
