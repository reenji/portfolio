# Feat 2: rosto e abertura

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** O rosto do dono do portfólio, feito de pontos a partir da foto dele, aparece desenhado em caracteres na coluna da direita. O olho tem moldura, leituras do cursor e uma linha tracejada até ele. Na primeira visita roda a abertura: editor, comando, rosto, olho, íris e área de trabalho.

**Architecture:**
- Os pontos saem de uma função pura, `src/lib/face-points.js`.
- Um script (`scripts/build-face.mjs`, com `sharp`) lê `assets-src/rosto/foto.webp` e grava `src/data/rosto.json` e `public/rosto.svg`.
- `src/scripts/face.js` desenha os pontos num canvas e cuida do olho.
- `src/lib/intro.js` define os passos da abertura, e `src/scripts/intro.js` os executa. A abertura reaproveita os pontos e a marcação da íris do painel.

**Tech Stack:** `sharp` (só no script), canvas 2D, SVG, `node --test` e Playwright.

**Spec:** [docs/superpowers/specs/2026-11-27-terminal-portfolio-design.md](../specs/2026-11-27-terminal-portfolio-design.md). Plano geral: [00](./2026-11-27-terminal-00-geral.md). Começa depois da feat 1.

## Global Constraints

As do plano geral valem aqui inteiras. Desta feat:

- **Recorte:** a cabeça acima da boca, sem o cigarro e sem a mão. O recorte é conferido olhando o `public/rosto.svg` gerado.
- **A foto nunca vai para o site.** O build não lê `assets-src/`.
- **A abertura:**
  - dura no máximo 4 s;
  - roda só na primeira visita da sessão;
  - não roda com movimento reduzido, sem JavaScript, nem quando se chega por um link para uma resposta.
- **Sem JavaScript,** o rosto é a imagem parada.

## Review Focus

- **Canvas indisponível:** `getContext` devolve `null` ou lança erro. O rosto fica na imagem parada, sem erro. O teste está na tarefa 4.
- **Tema claro:** a imagem parada e o desenho continuam visíveis. O teste está na tarefa 4.
- **Link direto para uma resposta:** não roda abertura. O teste está na tarefa 7.
- **`sessionStorage` bloqueado:** a abertura termina e a página funciona. O teste está na tarefa 7.
- **Só teclado durante a abertura:** o botão "pular" recebe foco, nada atrás dela recebe foco e depois o foco vai para o terminal. O teste está na tarefa 7.

---

### Tarefa 1: pontos do rosto

**Arquivos:**
- Criar: `src/lib/face-points.js` e `tests/unit/face-points.test.mjs`.

**Interfaces:** `facePoints(gray, width, height, { step, threshold }) → [x, y, b][]`, com:
- `x` e `y` de 0 a 1, com três casas;
- `b` de 0 a 9.

**Verificar:** `node --test tests/unit/face-points.test.mjs`. O primeiro commit cria o módulo devolvendo `[]`.

- [ ] `test: sample a grayscale gradient on a grid of step pixels`
- [ ] `feat: sample grayscale pixels on a grid`
- [ ] `test: average the pixels of each cell instead of reading one`
- [ ] `feat: average each grid cell`
- [ ] `test: drop points darker than the threshold`
- [ ] `feat: drop dark points`
- [ ] `test: map brightness to a 0 to 9 bucket`
- [ ] `feat: bucket the brightness`
- [ ] `test: normalise coordinates to 0 to 1 with three decimals`
- [ ] `feat: normalise coordinates`

### Tarefa 2: script do rosto

**Arquivos:**
- Criar: `scripts/build-face.mjs`, `tests/unit/build-face.test.mjs`, `src/data/rosto.json` e `public/rosto.svg`.
- Mudar: `package.json` e `package-lock.json`.

**Interfaces:**
- `buildFace({ input, json, svg, crop, step, threshold }) → Promise<{ points: number }>`.
- `npm run rosto` usa, por padrão:
  - `input`: `assets-src/rosto/foto.webp`;
  - `json`: `src/data/rosto.json`;
  - `svg`: `public/rosto.svg`.
- O formato do JSON é o do plano geral.

**Verificar:** `node --test tests/unit/build-face.test.mjs`. As imagens de teste são geradas com `sharp` numa pasta temporária, nunca com a foto.

- [ ] `test: build points from a test image into a JSON file` — falha: módulo vazio.
- [ ] `feat: buildFace reads the image with sharp and writes the points`
- [ ] `chore: declare sharp as a devDependency at the installed version`
- [ ] `test: leave the bottom of the image out of the crop` — a imagem de teste tem uma faixa branca embaixo.
- [ ] `feat: crop box for the head above the mouth`
- [ ] `test: write the size and the eye position in the crop's coordinates`
- [ ] `feat: eye position in the points file`
- [ ] `test: write a still SVG with one circle per point`
- [ ] `feat: still SVG of the face`
- [ ] `test: stop with the path in the message when the photo is missing`
- [ ] `feat: clear error for a missing photo`
- [ ] `feat: npm run rosto with the default paths`
- [ ] `feat: face points from the owner's photo` — o commit leva o `rosto.json` e o `rosto.svg` gerados.
- [ ] `fix: tune the crop so the cigarette and the hand stay out` — muda as constantes, regenera os arquivos e confere o SVG olhando.

### Tarefa 3: componente do rosto

**Arquivos:**
- Criar: `src/components/desk/Face.astro`, `src/styles/face.css` e `scripts/smoke/face.mjs`.
- Mudar: `src/pages/[...locale]/index.astro` e `src/site.json`.

**Interfaces:** `figure.face[data-region="face"]`, com `canvas[data-face-canvas]`, `img.face-still[src="/rosto.svg"]` e `div.face-hud[aria-hidden="true"]`.

**Verificar:** `npm run build && npm run test:smoke && npm run test:browser`.

- [ ] `test: expect the face figure with a canvas, a still image with alt text and the eye frame` — falha: não há `.face`.
- [ ] `feat: Face component in the face area`
- [ ] `feat: Portuguese alt text and caption for the face`
- [ ] `feat: English alt text and caption for the face`
- [ ] `style: face area from 1200 px`
- [ ] `style: face inside the panel row from 900 to 1199 px`
- [ ] `style: smaller face above the transcript on phones`

### Tarefa 4: desenho no canvas

**Arquivos:**
- Criar: `src/scripts/face.js` e `scripts/browser/face.mjs`.
- Mudar: `src/scripts/site.js` e `src/styles/face.css`.

**Interfaces:**
- Importa `src/data/rosto.json`, que vai junto no script.
- Ouve `theme:change`.

**Verificar:** `npm run build && npm run test:browser`.

- [ ] `test: expect the canvas to draw characters after load` — falha: o canvas fica em branco.
- [ ] `feat: draw the points as characters chosen by brightness`
- [ ] `feat: sharp drawing on high-density screens`
- [ ] `test: expect a redraw at the new size after a resize` — falha: o tamanho fica velho.
- [ ] `feat: redraw on resize`
- [ ] `feat: slight breathing of the points`
- [ ] `test: expect the drawing to pause off screen and in a hidden tab` — falha: o rAF continua.
- [ ] `feat: pause the drawing off screen and in hidden tabs`
- [ ] `test: expect a single still drawing with reduced motion` — falha: anima.
- [ ] `feat: draw once with reduced motion`
- [ ] `test: expect the still image to stay when the canvas cannot draw` — o `getContext` devolve `null`. Falha: a imagem some.
- [ ] `feat: keep the still image when the canvas fails`
- [ ] `test: expect the still image when the points file is empty` — falha: erro de script.
- [ ] `feat: fall back to the still image without points`
- [ ] `style: hide the still image once the canvas has drawn`
- [ ] `test: expect the face visible on the light theme, drawn and still` — falha: pontos claros sobre fundo claro.
- [ ] `feat: draw in the ink colour and redraw on theme:change`
- [ ] `style: still face inverted on the light theme`
- [ ] `test: expect fewer points drawn on phones` — falha: mesma quantidade.
- [ ] `feat: draw every other point on phones`

### Tarefa 5: olho com moldura e leituras

**Arquivos:**
- Mudar: `src/scripts/face.js`, `src/styles/face.css`, `src/site.json` e `scripts/browser/face.mjs`.

**Interfaces:** dispara `face:state` (`tracking`, `blinking` ou `still`).

**Verificar:** `npm run build && npm run test:browser`.

- [ ] `test: expect the eye frame over the eye position, scaling with the face` — falha: não há moldura.
- [ ] `feat: eye frame from the eye position in the points file`
- [ ] `style: eye frame as a thin box with corner marks`
- [ ] `test: expect readouts of the cursor position, normalised, while it moves` — falha: valores parados.
- [ ] `feat: eye readouts from the pointer`
- [ ] `feat: update the readouts once per frame`
- [ ] `feat: Portuguese labels for the readouts`
- [ ] `feat: English labels for the readouts`
- [ ] `test: expect a dashed line from the eye to the cursor on the desk` — falha: não há linha.
- [ ] `feat: dashed line from the eye to the cursor`
- [ ] `test: expect no line without a fine pointer or with reduced motion` — falha: a linha aparece.
- [ ] `feat: no line on touch screens or with reduced motion`
- [ ] `test: expect face:state tracking while the cursor moves and still after 3 s` — falha: nenhum evento.
- [ ] `feat: announce the face state`
- [ ] `feat: blink the eye frame when the cursor enters it`

### Tarefa 6: abertura, o editor

**Arquivos:**
- Criar: `src/components/desk/Intro.astro`, `src/styles/intro.css` e `scripts/smoke/intro.mjs`.
- Mudar: `src/pages/[...locale]/index.astro`.

**Interfaces:** `div.intro[data-intro][aria-hidden="true"][hidden]`. O texto de `src/lib/iris.js` é lido no build.

**Verificar:** `npm run build && npm run test:smoke`.

- [ ] `test: expect a hidden intro with the first lines of src/lib/iris.js and their line numbers, hidden from screen readers` — falha: não há `.intro`.
- [ ] `feat: Intro component with this repository's iris.js, read at build time`
- [ ] `style: editor with line numbers and dimmed comments`
- [ ] `feat: NORMAL mode, file path and cursor position in the editor's status line`
- [ ] `style: editor status line in inverse video`
- [ ] `feat: command line for :!node iris.js`
- [ ] `style: intro over the desk`

### Tarefa 7: sequência, pulo e sessão

**Arquivos:**
- Criar: `src/lib/intro.js`, `tests/unit/intro.test.mjs`, `src/scripts/intro.js` e `scripts/browser/intro.mjs`.
- Mudar: `src/scripts/site.js`, `src/styles/intro.css` e `src/site.json`.

**Interfaces:**
- `INTRO_STEPS` e `introTotal()`.
- Usa os pontos do rosto e a marcação da íris do painel.
- Usa `sessionStorage['intro-vista']`.

**Verificar:** `npm run test:unit && npm run build && npm run test:browser`.

- [ ] `test: intro steps total 4 s or less, in the order editor, command, face, eye, iris, desk` — falha: módulo vazio.
- [ ] `feat: intro steps and timings`
- [ ] `test: expect the intro to run its steps in order on a first visit` — usa `data-step`. Falha: a abertura não aparece.
- [ ] `feat: intro controller runs the steps`
- [ ] `feat: type :!node iris.js on the command line`
- [ ] `feat: points fly in and form the face`
- [ ] `feat: zoom into the eye`
- [ ] `feat: the eye becomes the commit iris, its strokes radiating`
- [ ] `feat: the desk appears and the iris settles in the panel`
- [ ] `test: expect a key, a click, a tap or a scroll to skip to the desk` — falha: a abertura continua.
- [ ] `feat: skip on key, click, tap and scroll`
- [ ] `test: expect a focusable skip button that ends the intro` — falha: não há botão.
- [ ] `feat: skip button`
- [ ] `feat: Portuguese label for the skip button`
- [ ] `feat: English label for the skip button`
- [ ] `test: expect the intro once per session, not after a reload` — falha: ela roda de novo.
- [ ] `feat: remember the intro in session storage`
- [ ] `test: expect the intro to end when session storage throws` — falha: erro de página.
- [ ] `feat: end the intro with session storage blocked`
- [ ] `test: expect no intro with reduced motion` — falha: ela roda.
- [ ] `feat: no intro with reduced motion`
- [ ] `test: expect no intro when arriving on a link to an output` — falha: ela roda.
- [ ] `feat: no intro on links to an output`
- [ ] `test: expect nothing behind the intro to take focus, and focus in the terminal after it` — falha: o Tab chega na barra do topo.
- [ ] `feat: inert desk during the intro and focus handoff`
- [ ] `style: shorter editor and smaller type on phones`

### Tarefa 8: documentação

- [ ] `docs: README sections for the face script and the intro`
- [ ] `docs: assets-src README with the crop and how to regenerate the face`
- [ ] `docs: TODO marks feat 2 and its checks`

### Fim da feat

**Revisão do branch da feat:** o `review-package` vai da base da feat à ponta, e um revisor no Opus o lê com o `code-reviewer.md`, o spec, este plano e os `Ruling:` do ledger.

Cada achado real vira um par `test:`/`fix:`, numa rodada só, e esses commits entram na contagem da feat.

**Total previsto: 102 commits, mais os pares da revisão do fim da feat.**
