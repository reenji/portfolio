# Estado e pendências do portfólio

Um item só aparece como feito quando há evidência: um teste que rodou, com data, ou um commit no repositório.

## Terminal, feat 2 (rosto e abertura), verificado em 28/11/2026

Plano: `docs/superpowers/plans/2026-11-27-terminal-02-rosto-e-abertura.md`.

- [x] Pontos do rosto a partir da foto: grade, média por célula, limites de brilho (cabelo e céu de fora), baldes de 0 a 9 e coordenadas de 0 a 1 (`tests/unit/face-points.test.mjs`, `build-face.test.mjs`, sempre com imagens de teste, nunca com a foto).
- [x] `npm run rosto` gera `src/data/rosto.json` e `public/rosto.svg`; o recorte para na ponta do nariz, antes dos dedos e do cigarro, conferido olhando. A foto não vai para o site (`smoke/face.mjs`).
- [x] Rosto na coluna da direita a partir de 1200 px, na linha do painel de 900 a 1199 px e menor acima do painel no celular (`desk.mjs`).
- [x] Desenho em caracteres no canvas: nítido em telas densas, redesenho ao mudar de tamanho, respiração leve, pausa fora da tela e em aba escondida, parado com movimento reduzido, metade dos pontos no celular, na cor do texto nos dois temas; sem canvas ou sem pontos fica o `rosto.svg` (`face.mjs`).
- [x] Moldura do olho com cantos, leituras do cursor, linha tracejada só com mouse e sem movimento reduzido, `face:state` e piscada ao entrar na moldura (`face.mjs`).
- [x] Abertura de até 4 s com o `iris.js` deste repositório, uma vez por sessão, pulável por tecla, clique, toque, rolagem ou botão; sem abertura com movimento reduzido ou num link para uma resposta; nada atrás dela recebe foco, e depois o foco vai para o terminal; funciona com `sessionStorage` bloqueado (`intro.mjs`, `tests/unit/intro.test.mjs`, `smoke/intro.mjs`).
- [x] `npm run check`, `build`, `test:smoke`, `test:browser`, `test:unit`, `test:locale` e `test:headers` passam no ambiente de desenvolvimento.
- [x] Revisão do fim da feat (revisor no Opus), em 28/11/2026. Corrigido, cada item com um teste que falhava antes: o rosto cobria a legenda da íris de 900 a 1199 px; uma visita que começava num link para uma resposta deixava a abertura cair no meio dela depois; o rosto lia estilos a cada quadro e desenhava atrás da abertura; o teste de teclado da abertura não conseguia falhar.

### Menores da feat 2, para depois

- [ ] Com JavaScript, leitores de tela perdem o texto alternativo do rosto (`visibility: hidden` na imagem parada); a legenda continua nomeando a figura.
- [ ] As leituras do cursor forçam um layout por movimento; a linha tracejada fica parada quando o cursor sai da janela e não acompanha a rolagem.
- [ ] No celular as leituras ficam em 0.00; esconder com `(pointer: coarse)`.
- [ ] O canvas da abertura não tem a mesma proteção do rosto contra `getContext` nulo ou com erro.
- [ ] O tamanho dos caracteres supõe `step` 5; gravar o `step` no `rosto.json`.
- [ ] A checagem "a foto não vai para o site" olha só dois caminhos; comparar os bytes de todo o `dist/`.
- [ ] Os pontos do rosto (cerca de 50 KB) vão no script de todas as páginas; um `import()` só na inicial pouparia isso.
- [ ] De 900 a 1199 px as leituras do cursor encostam na base do rosto.

## Terminal, feat 1 (fundação, painel e terminal), verificado em 28/11/2026

Plano: `docs/superpowers/plans/2026-11-27-terminal-01-fundacao-painel-e-terminal.md`.

- [x] Tema escuro como padrão e tema claro salvo no navegador, aplicado antes da primeira pintura; botão na barra do topo e `:tema` no terminal. Testado em `scripts/browser/theme.mjs` e `terminal.mjs`.
- [x] Geist Mono no corpo (15 px no computador, 14 px no celular), Geist Sans só no nome e nos títulos de projeto, escala `--t-1` a `--t-6` e a fonte mono pré-carregada (`type.mjs`, `smoke/fonts.mjs`).
- [x] Barra do topo com nome, GitHub, idiomas e tema numa linha de 1440 a 320 px, com alvos de 44 px no toque (`topbar.mjs`). O menu antigo saiu.
- [x] Área de trabalho em grade: uma tela a partir de 900 px, sem a coluna do rosto até 1199 px, uma coluna rolável abaixo de 900 px; o terminal rola por dentro e recebe foco (`desk.mjs`).
- [x] Interpretador de comandos com apelidos, `:`, maiúsculas e espaços, e completar com Tab (`tests/unit/commands.test.mjs`); números do `fetch` e grupos do `stack` (`stats.test.mjs`, `stack.test.mjs`).
- [x] Todas as respostas no HTML nos dois idiomas (`smoke/terminal.mjs`), com o layout conferido em 1440 e 390 px (`answers.mjs`). A transcrição substituiu o topo antigo, a faixa de tecnologias, a lista de trabalhos, "Sobre mim", as skills e o rodapé de contato.
- [x] Prompt com cursor em bloco que para de piscar em 5 s, digitação de até 0,6 s (nenhuma com movimento reduzido), histórico, Tab, `clear`, `lang`, linhas de erro, links do `help`, atalho `:` e eventos `terminal:state`, `desk:shown` e `desk:run` (`terminal.mjs`).
- [x] Impressão: a transcrição inteira, escura no papel branco, sem a barra do topo nem o prompt (`print.mjs`).
- [x] `npm run check`, `build`, `test:smoke`, `test:browser`, `test:unit`, `test:locale` e `test:headers` passam no ambiente de desenvolvimento.
- [x] Revisões do fim da feat: branch (revisor no Opus) e interface (web-design-guidelines), em 28/11/2026. Oito achados corrigidos, cada um com um teste que falhava antes: a página do computador rolava 173 px, o cursor em bloco não andava, o foco do prompt quase não aparecia, o prompt ficava fora da tela, leitores de tela não ouviam o resultado de um comando, os flags do `stack` eram ignorados, um link com escape quebrado parava o script, e o celular mostrava os `cat`.
- [ ] CI do GitHub nos commits da feat.

### Menores da feat 1, para depois

- [ ] Placeholders do prompt terminando em "…".
- [ ] Números do `fetch` com `Intl.NumberFormat` (1.203 / 1,203).
- [ ] `width` e `height` nas capas da lista de projetos (o `aspect-ratio` já evita o salto).
- [ ] Ordem dos títulos: o `h1` (o nome no `whoami`) vem depois de `h2`s.
- [ ] Barra do topo sem `env(safe-area-inset-*)`.
- [ ] `ls links/` vazio quando nenhum contato está preenchido.
- [ ] Trocar só o `#` (`hashchange`) não mostra a resposta; cruzar 900 px deixa linhas de erro antigas; `:` sozinho dá um erro vazio; `cat projetos/jarvis` sem `.md` é recusado.
- [ ] A resposta fica fora da árvore de acessibilidade durante a digitação (`visibility: hidden`, até 0,6 s); o terminal é uma parada de Tab sem função no celular.
- [ ] Na página de projeto não há mais contatos além do GitHub; quando e-mail, LinkedIn ou currículo forem preenchidos, considerar o `ls links/` ali (feat 4).

## Verificado em 27/11/2026

- [x] O build gera a página inicial e as páginas dos três projetos em português e inglês, mais a 404, o sitemap e o robots.
- [x] `npm run check`, `test:locale`, `test:smoke`, `test:unit`, `test:browser` e `test:headers` passam no ambiente de desenvolvimento.
- [x] O CI do GitHub passou nos jobs `validate` e `docker` (execução 45970368997, commit `a07e1e6`). A imagem responde 200 em `/healthz` e serve `/en/`, a 404, o CSP e as páginas de projeto com a íris tirada de `src/data/iris.json`.
- [x] A íris é desenhada do `git log` no build e da cópia em `src/data/iris.json` quando não há histórico.
- [x] Com movimento reduzido ou sem JavaScript, a página aparece inteira. Num celular de 390 px não há rolagem lateral; essa checagem foi corrigida para conseguir falhar.
- [x] Um nome mais longo ("Maximiliano Vasconcelos") e um título com hífen ("OLHOS-DE-DEUS") cabem em 390, 320 e 1280 px e no cartão de compartilhamento. O teste no navegador monta uma cópia do site com eles.
- [x] Imprimir ou salvar como PDF mostra a página inteira, com o contato em tinta escura. (O rodapé de contato saiu na feat 1 do terminal; veja acima.)
- [x] Revisão de segurança e revisão do branch inteiro feitas. O que elas acharam de importante foi corrigido, cada correção com um teste que falhava antes.

## Depende de você

- [ ] Nome a exibir (hoje "reenji"), e-mail, LinkedIn e currículo em PDF, em `src/site.json`. Depois, `npm run social-card`.
- [ ] O texto de "Sobre mim". Hoje ele só traz fatos dos repositórios.
- [ ] O seu papel em cada projeto e as decisões que você tomou. As páginas ainda não têm essa seção.
- [ ] Rokid XR: a descrição e o status são suposições a partir do nome do repositório, e não há imagem.
- [ ] O projeto "Rabu": nenhum repositório com esse nome foi encontrado.
- [ ] Quais outros repositórios entram (por exemplo OLHOS-DE-DEUS, analise-bolsa, Ghost, aegisnet-red).
- [ ] Conferir a lista de skills, montada a partir do que aparece nos projetos.
- [ ] Criar o projeto `reenji` nas Cloudflare Pages (ou renomear em `wrangler.toml`), definir `PUBLIC_SITE_URL` e fazer o deploy.

## Argus

- [ ] O site do Argus continua no ar em `https://argusdev.pages.dev`, publicado a partir do estado anterior deste repositório (commit `a68a5a3`).
- [ ] Quando esta branch entrar na `main`, os workflows `payment-reconcile.yml` e `supabase-keepalive.yml` param. Sem o keepalive, o projeto Supabase gratuito pausa depois de uma semana sem atividade. Antes do merge, decida se o site e o backend do Argus vão para outro repositório ou se serão desativados.
- [ ] A página "Plataforma do Argus" diz que o site está "no ar" e que a conciliação roda "a cada hora". Se o backend for desativado, esse texto precisa mudar.
- [ ] `CLAUDE.md` e `.claude/` ainda descrevem o Argus (Supabase, licenças, planos) e precisam ser atualizados para o portfólio. A skill `argus-security` ainda cita o projeto Supabase de produção e um `connect-src` que o CSP não tem mais.

## Melhorias menores, para depois

- [ ] Atualizar o Astro para 7.4.7 ou mais novo. O `npm audit` aponta um aviso moderado que não afeta este site estático.
- [ ] O servidor de desenvolvimento escuta em todas as interfaces (`--host 0.0.0.0`), e o Docker Compose publica a porta para a rede. Isso já era assim antes do portfólio.
- [ ] Fixar as actions do CI por SHA e as imagens Docker por digest, e usar `persist-credentials: false` no checkout.
- [ ] A íris lê o git da pasta onde o build roda, sem limite de tempo. Com `log.showSignature=true` no git, alguns traços saem com coordenadas inválidas.
- [ ] Cabeçalhos opcionais: HSTS (só faz diferença com domínio próprio), `connect-src 'none'` e `server_tokens off` no Nginx.
- [ ] Com o foco do teclado, a prévia do projeto aparece fora da tela.
- [ ] Se o script da página não carregar, o menu do celular e o botão de pausa da faixa não fazem nada.
- [ ] A 404 em inglês mantém em português o link de pular, o rótulo de idioma e a descrição.
- [ ] O servidor do teste no navegador não manda o CSP, então uma violação em tempo de execução só apareceria no site publicado.
- [ ] Um teste para o redirecionamento de `/en//evil.example/?lang=pt-BR`. Hoje ele fica no próprio site porque o `Location` é absoluto.
- [ ] O GitHub aparece duas vezes no contato enquanto só ele está preenchido. O Jarvis mostra a versão no campo "Situação". Um arquivo de projeto com letra maiúscula no nome quebra o `test:smoke`. O `package.json` ainda se chama `argus-site`.

## Ainda não verificado

- [ ] Auditoria manual de teclado e leitor de tela em navegadores reais.
- [ ] Lighthouse do site publicado em `/` e `/en/`.
- [ ] Safari num iPhone de verdade.
