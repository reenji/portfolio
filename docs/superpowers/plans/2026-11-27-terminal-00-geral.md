# Portfólio em terminal: plano geral

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Trocar o portfólio editorial claro pela experiência de terminal do design, em quatro feats com pelo menos 100 commits reais cada.

**Architecture:** O site continua Astro 7 estático e é montado assim:
- Cada parte da tela é um componente em `src/components/desk/`, e cada resposta do terminal é um componente em `src/components/terminal/`.
- A lógica sem DOM fica em `src/lib/`, testada no Node.
- O comportamento fica em módulos de `src/scripts/` que o `site.js` importa, gerando um único arquivo de script externo.
- As partes conversam por eventos no `document`.

**Tech Stack:** Astro 7, JavaScript sem framework, SVG e canvas, CSS sem estilo inline (por causa do CSP), `sharp` só no script do rosto, `node --test` e Playwright.

**Spec:** [docs/superpowers/specs/2026-11-27-terminal-portfolio-design.md](../specs/2026-11-27-terminal-portfolio-design.md). Ele substitui a identidade visual e o layout de [2026-11-27-portfolio-design.md](../specs/2026-11-27-portfolio-design.md), que continua valendo no resto.

## Fases

| Feat | Plano | Entrega | Depende de | Commits previstos |
| --- | --- | --- | --- | --- |
| 1. Fundação, painel e terminal | [01](./2026-11-27-terminal-01-fundacao-painel-e-terminal.md) | Temas, fontes, grade, barra do topo, painel com a íris, comandos, respostas e prompt | — | 206 + revisões |
| 2. Rosto e abertura | [02](./2026-11-27-terminal-02-rosto-e-abertura.md) | Pontos da foto, rosto no canvas, olho com moldura e leituras, abertura | 1 | 102 + revisão |
| 3. Roda, painel, status e entrada | [03](./2026-11-27-terminal-03-roda-painel-status-e-entrada.md) | Íris como buraco negro, barras por semana, roda de projetos, barra de status, teclado e mouse | 1 e 2 | 103 + revisão |
| 4. Páginas, impressão e revisão | [04](./2026-11-27-terminal-04-paginas-impressao-e-revisao.md) | Página de projeto, 404, impressão, cartões, ajustes do celular, humanizer, revisões, documentação | 1 a 3 | 59 + ~32 das revisões e dos prints |

Os totais contam as linhas de commit de cada plano. Ao todo são uns 500 commits.

**Por que 4 feats e não as 7 propostas.** Ao contar os commits reais de cada tarefa, cinco das sete ficavam abaixo de 100:

| Feat proposta | Commits reais |
| --- | --- |
| Fundação | ~70 |
| Rosto | ~60 |
| Abertura | ~45 |
| Painel e roda | ~65 |
| Status, teclado e mouse | ~45 |

Pela regra do design, cada uma se juntou à vizinha. Se a feat 4 fechar abaixo de 100, ela é contada junto com a 3.

## Global Constraints

- **CSP sem `'unsafe-inline'`.**
  - Nenhum `<style>` nem atributo `style` no HTML.
  - Valores dinâmicos vão por CSSOM (`element.style.setProperty`, `element.style.x = …`).
  - Um único script inline, com o hash em `public/_headers`, `docker/nginx.conf` e `scripts/validate-security-headers.mjs`, sempre os três juntos.
  - O canvas é permitido.
- **Nada externo:** fontes, imagens, dados e scripts vêm do próprio site.
- **Conteúdo completo sem JavaScript.** Todo o conteúdo fica no HTML, e todo comando tem um caminho de clique. Sem JavaScript, as respostas aparecem empilhadas.
- **Movimento reduzido.** Com `prefers-reduced-motion: reduce`: sem abertura, sem digitação animada, sem respiro do rosto e sem giro animado da roda.
- **Celular.** 390 e 320 px sem rolagem lateral. A cópia do site com "Maximiliano Vasconcelos" e "OLHOS-DE-DEUS" continua cabendo.
- **Impressão:** o conteúdo inteiro, em tinta escura sobre branco.
- **Idiomas.** Português e inglês com as mesmas chaves em `src/site.json`, o que o smoke confere. Os comandos ficam em inglês, com apelidos em português, e as respostas saem no idioma da página.
- **Texto:** todo texto visível passa pelo humanizer antes do fim da feat 4.
- **Acessibilidade.** Atalho de caractere só vale com o foco dentro da área de trabalho, e nunca enquanto se digita num campo (WCAG 2.1.4). A abertura, o teclado, o mouse e as leituras do olho ficam escondidos dos leitores de tela.
- **Cores e fontes:** exatamente as da tabela do spec, nos dois temas.
  - O escuro é o padrão. O claro é `html[data-theme="claro"]`.
  - Geist Mono no terminal. Geist Sans só no nome e nos títulos de projeto.
- **A foto** fica em `assets-src/rosto/foto.webp` e nunca vai para `dist/` nem para a imagem Docker.
- **Branch:** `claude/blissful-knuth-fjwcie`. Sem pull request, deploy, merge, tag nem force push.

## Review Focus

Cada linha tem o seu teste na tarefa indicada.

- **Visitante só de teclado.** Precisa chegar a toda resposta e a todo projeto sem mouse, e o foco nunca fica preso na área de rolagem do terminal nem na roda. Testes: feat 1, tarefa 12 ("colon focuses…") e feat 3, tarefa 3 (roving tabindex).
- **Leitor de tela.** A digitação animada nunca esvazia o texto: o comando e a resposta estão no DOM desde o começo. Testes: feat 1, tarefa 12 (typing) e feat 2, tarefas 6 e 7 (abertura escondida dos leitores de tela).
- **Canvas que falha** (navegador antigo ou contexto 2D negado). O rosto fica na imagem parada, sem erro de script. Teste: feat 2, tarefa 4.
- **Link direto** para uma resposta (`/#cmd-cat-jarvis`) ou para um projeto. Não roda abertura, e a resposta certa aparece. Testes: feat 2, tarefa 7 e feat 1, tarefa 12.
- **Tema com idioma.** O tema claro em `/en/`, o tema mantido ao trocar de idioma e a impressão nos dois temas. Testes: feat 1, tarefa 4 e feat 4, tarefa 3.

## Contratos entre as feats

### Módulos sem DOM (`src/lib/`, testados no Node)

| Módulo | Exporta | Feat |
| --- | --- | --- |
| `commands.js` | `COMMANDS` e `parseCommand(input: string, slugs: string[]) → { id, arg? } \| { error: 'unknown' \| 'missing-arg' \| 'bad-arg', word }` | 1 |
| | `complete(prefix: string, slugs: string[]) → string[]` | 1 |
| `stats.js` | `fetchStats(iris: { commits, changes, first, last }, projects: { data: { history } }[]) → { commits, changes, first, last, projects, releases }` | 1 |
| `stack.js` | `stackGroups(groups: { id, title, items }[]) → { languages, tools }`. O grupo `id: "linguagens"` vai para `languages`, os outros para `tools`. | 1 |
| `face-points.js` | `facePoints(gray: Uint8Array, width, height, { step, threshold }) → [x, y, b][]`. `x` e `y` vão de 0 a 1 com três casas, e `b` vai de 0 a 9. | 2 |
| `intro.js` | `INTRO_STEPS: { id, at, duration }[]`, com ids `editor`, `command`, `face`, `eye`, `iris` e `desk`, e `introTotal() → number` (≤ 4000 ms) | 2 |
| `weekly.js` | `commitsPerWeek(history: { date, sizes }[]) → { week, commits }[]`. `week` é a segunda-feira em `YYYY-MM-DD`, e as semanas vazias entram com 0. | 3 |
| `wheel.js` | `tileTransform(index, selected, total) → { angle, depth, opacity }` | 3 |
| `keyboard.js` | `ROWS: { code, label, w }[][]` e `keyFor(code: string) → string \| null` | 3 |

`commands.js` aceita estas entradas:

| Comando | Formas aceitas |
| --- | --- |
| `help` | `help`, `ajuda` |
| `whoami` | `whoami`, `sobre` |
| `fetch` | `fetch` e `fetch <qualquer>` |
| `projetos` | `ls projetos/`, `ls projetos`, `projetos`, `projects` |
| `cat` | `cat projetos/<slug>.md`, `cat <slug>` |
| `stack` | `stack`, `stack --linguagens`, `--languages`, `--ferramentas`, `--tools` |
| `links` | `ls links/`, `links`, `contato`, `contact` |
| `tema` | `tema` ou `theme`, seguido de `claro`, `escuro`, `light` ou `dark` |
| `lang` | `lang en`, `lang pt` |
| `clear` | `clear`, `limpar` |

Regras gerais do interpretador:
- Um `:` no começo é ignorado.
- Maiúsculas e espaços extras não importam.

`src/lib/site-iris.js` passa a exportar também `siteHistory`, o histórico carregado. Isso acontece na feat 1.

### Dados

- `src/data/rosto.json` (feat 2): `{ "w": number, "h": number, "eye": { "x": number, "y": number, "r": number }, "points": [[x, y, b], …] }`.
- `public/rosto.svg` (feat 2): o rosto parado, para quem navega sem JavaScript.
- `src/site.json`:
  - os grupos de skills ganham `id`, iguais nos dois idiomas (feat 1);
  - as chaves novas por feat ficam em `topbar`, `theme`, `terminal`, `fetch`, `stack`, `links`, `help`, `face`, `intro`, `panel`, `wheel`, `status` e `hud`.

### DOM

| Elemento | Marcação | Feat |
| --- | --- | --- |
| Página | `main#conteudo.desk[data-desk]`, com áreas de grade `topbar`, `wheel`, `panel`, `terminal`, `face`, `status`, `hud` | 1 |
| Barra do topo | `header.topbar[data-topbar]`, com `button[data-theme-toggle][aria-pressed]` | 1 |
| Painel | `section.panel[data-region="panel"]`, com a íris | 1 |
| Terminal | `div#terminal.terminal[data-region="terminal"][role="region"][tabindex="0"][aria-labelledby="terminal-title"]` | 1 |
| Resposta | `section.cmd#cmd-<id>[data-cmd="<id>"]`, com `h2.cmd-line#cmd-<id>-title` (`span.cmd-prompt` mais `code.cmd-input`). Ids: `help`, `whoami`, `fetch`, `projetos`, `cat-<slug>`, `stack`, `links`. | 1 |
| Prompt | `form.prompt[data-prompt]`, com `input#prompt-input` e rótulo | 1 |
| Links que rodam comando | `a[data-run="<entrada>"][href="#cmd-<id>"]` | 1 |
| Rosto | `figure.face[data-region="face"]`, com `canvas[data-face-canvas]`, `img.face-still` e `div.face-hud[aria-hidden="true"]` | 2 |
| Abertura | `div.intro[data-intro][aria-hidden="true"][hidden]` | 2 |
| Roda | `nav.wheel[data-region="wheel"]`, com `a.tile[data-tile="<id>"][href="#cmd-<id>"]` | 3 |
| Barra de status | `footer.status[data-region="status"]` | 3 |
| Teclado e mouse | `div.hud[data-region="hud"][aria-hidden="true"]` | 3 |

### Eventos no `document` (CustomEvent, dados em `detail`)

| Evento | Dados | Quem dispara | Quem ouve |
| --- | --- | --- | --- |
| `desk:run` | `{ input, source: 'prompt' \| 'wheel' \| 'help' }` | prompt, roda, ajuda | terminal |
| `desk:shown` | `{ id, path, index, total }` | terminal | roda, status |
| `terminal:state` | `{ state: 'typing' \| 'idle' }` | terminal | status |
| `face:state` | `{ state: 'tracking' \| 'blinking' \| 'still' }` | rosto | status |
| `theme:change` | `{ theme: 'claro' \| 'escuro' }` | tema | rosto (a íris troca de cor sozinha, pelo CSS) |

### Armazenamento

- `localStorage.tema` (`'claro'` ou `'escuro'`).
- `sessionStorage['intro-vista']`.
- Todo acesso fica dentro de `try/catch`, e a página funciona sem eles.

### Scripts e estilos

- `src/scripts/site.js` importa, conforme cada feat os cria: `theme.js`, `terminal.js`, `face.js`, `intro.js`, `wheel.js`, `status.js`, `hud.js`.
- Os estilos ficam em arquivos por área, importados pelo `Base.astro`: `tokens.css`, `base.css`, `desk.css`, `terminal.css`, `face.css`, `intro.css`, `panel.css`, `wheel.css`, `status.css`, `hud.css`, `pages.css` e `print.css`.
- O `site.css` encolhe a cada feat e é apagado na feat 4.

### Testes

- Navegador: `scripts/browser/harness.mjs`, com `serve`, `open`, `overflowPast` e a cópia de estresse, mais um arquivo por área. O `scripts/validate-browser.mjs` só chama os arquivos.
- Smoke: `scripts/smoke/*.mjs`, chamados por `scripts/validate-site.mjs`.
- Unitários: `tests/unit/*.test.mjs`.

## Regras de commit

- **Cada linha `- [ ]` dos planos de feat é um commit.**
  - As linhas `test:` escrevem um teste e mostram ele falhando com o comando da tarefa. A falha esperada está na linha.
  - As outras linhas fazem a mudança e rodam o mesmo comando, que tem de passar.
- **Mensagens** em inglês, no imperativo, com prefixo (`test:`, `feat:`, `style:`, `fix:`, `refactor:`, `docs:`, `chore:`). O corpo explica o porquê quando ele não é óbvio. No fim vão as duas linhas de atribuição da sessão.
- **Mudanças reais.** Nenhum commit vazio, cosmético ou dividido só para contar.
  - Se uma linha do plano já não fizer sentido, ela sai, com um `Ruling:` no ledger.
  - Se a implementação pedir um commit que o plano não previu, ele entra, também com o seu `Ruling:`.
- **Push só com a suíte verde.** Commit de teste falhando nunca fica na ponta do que vai para o remoto.
- **Contagem.** No fim de cada feat, `git rev-list --count <base da feat>..HEAD` vai para o ledger e para o relatório.

## Como executar cada feat

1. **Começo:** `superpowers:executing-plans` com o plano da feat. Cada plano tem o seu ledger e o seu workspace (`sdd-workspace`).
2. **Por tarefa:** `task-start` e depois as linhas na ordem.
   - Fechamento com `task-done -- bash -c 'npm run --silent check && npm run --silent build && npm run --silent test:smoke && npm run --silent test:browser && npm run --silent test:unit && npm run --silent test:locale && npm run --silent test:headers'`.
   - Push depois de cada `task-done` verde.
3. **Fim da feat:**
   - revisão do branch inteiro da feat por um revisor no Opus, com uma única rodada de correções;
   - revisão de interface com o `web-design-guidelines`, nas feats 1 e 4;
   - revisão de segurança com o agente `argus-security`, na feat 4;
   - conferência do CI no GitHub;
   - relatório para o usuário no formato do `CLAUDE.md`.
4. **Entre feats:** o usuário pode pedir mudança de rumo. Uma mudança que altere o spec volta para o design antes de seguir.

## Fora do escopo

- Câmera e rastreamento de mãos.
- Números de seguidores e de estrelas do GitHub.
- Som.
- Deploy, pull request ou merge.
- Mudar o autor dos commits. Isso só acontece se o usuário passar o e-mail.
- Os itens menores adiados no `TODO.md`. Eles só entram se o usuário pedir.
