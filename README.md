# Portfólio

Site pessoal estático feito com Astro, em português na raiz e em inglês sob `/en/`. A página inicial é uma área de trabalho: a barra do topo, o painel com a íris de commits e um terminal com as respostas de cada comando (quem eu sou, os números do Git, os projetos, as skills, os contatos). Cada projeto tem uma página própria com ficha, imagem, texto e histórico.

Até 27/11/2026 este repositório guardava o site e o backend do Argus. Eles continuam no histórico do Git: o último estado do Argus é o commit `a68a5a3`.

## Editar o conteúdo

### Seus dados e os textos do site

Tudo fica em [`src/site.json`](./src/site.json):

- `person`: nome exibido, GitHub, e-mail, LinkedIn e o endereço do currículo em PDF. Campo vazio não aparece na página. Os links vão completos, com `https://`. O currículo também pode ser um arquivo guardado em `public/`, escrito como `/curriculo.pdf`. Um valor que não funcionaria como link faz o build parar e diz qual campo corrigir.
- `tools`: a lista de tecnologias. Hoje nenhuma parte da página a mostra; o bloco `stack` da roda de projetos vai usá-la.
- `locales`: os textos da interface em `pt-BR` e `en`. Os dois idiomas precisam ter as mesmas chaves, e o `npm run test:smoke` confere isso.

Onde fica o texto de cada resposta do terminal, dentro de `locales.<idioma>`:

- `whoami`: a profissão e a apresentação em `hero.role` e `hero.intro`, o "Sobre mim" em `about.text` e o comentário que o abre em `terminal.whoami.about`.
- `fetch`: os rótulos em `fetch`. Os números não se editam: saem do Git e dos arquivos de projeto.
- `ls projetos/` e `cat`: o resumo, a ficha e o histórico vêm dos arquivos de projeto; a contagem e a dica em `terminal.projetos`, os rótulos da ficha e o link da página em `terminal.cat`.
- `stack`: os grupos em `skills.groups`. Cada grupo tem um `id`, igual nos dois idiomas; o de `id: "linguagens"` sai primeiro e responde a `stack --linguagens`. Os comentários das duas partes ficam em `stack`.
- `ls links/`: os rótulos em `links`; os endereços vêm de `person`.
- `help`: a descrição de cada comando em `help`.
- O campo do prompt (`terminal.prompt`), as linhas de erro (`terminal.errors`, onde `{word}` é o que foi digitado e `{help}` vira o link), a barra do topo (`topbar`), o tema (`theme`) e os nomes das áreas para leitores de tela (`desk`).

Depois de trocar o nome ou a profissão, gere de novo as imagens de compartilhamento com `npm run social-card`.

### Adicionar um projeto

Crie dois arquivos com o mesmo nome, um em cada idioma: `src/content/projects/pt-br/<slug>.md` e `src/content/projects/en/<slug>.md`. O `<slug>` vira o endereço da página, `/projetos/<slug>/`. O cabeçalho segue este formato:

```markdown
---
title: Nome do projeto
summary: Uma ou duas frases que aparecem na lista e no topo da página.
year: 2026
order: 4                      # posição na lista, do menor para o maior
status: em desenvolvimento    # opcional
cover: /projects/<slug>/cover.webp   # opcional, de preferência na proporção 2:1
coverAlt: O que a imagem mostra, para quem usa leitor de tela
stack: [Python, Supabase]
links:
  - label: Código no GitHub
    href: https://github.com/...
history:                      # opcional, do mais novo para o mais antigo
  - { date: "2026-11-20", version: v1.0.0, text: "Primeira versão pública" }
---

O texto aqui embaixo vira a seção "O que é" da página do projeto.
```

As datas e os textos do histórico vão entre aspas: dentro de `{ }`, uma vírgula fora das aspas corta o texto ali. Um `cover` sem `coverAlt`, um texto cortado por vírgula, um campo obrigatório faltando, uma data fora do formato ou um link sem `https://` fazem o build falhar com a mensagem do erro. Coloque a imagem em `public/projects/<slug>/`.

## A íris de commits

O olho do topo é desenhado com o histórico do Git deste repositório ([`src/lib/iris.js`](./src/lib/iris.js)): cada traço é um arquivo alterado num commit, em ordem de data no sentido horário a partir do topo. Quanto maior a mudança, mais comprido o traço, e os commits mais novos saem mais escuros.

O build lê o `git log` direto, então a íris ganha traços a cada commit. Onde o histórico completo não existe (clone raso ou a imagem Docker, que não leva o `.git`), o build usa a cópia salva em [`src/data/iris.json`](./src/data/iris.json). Atualize essa cópia de vez em quando com `npm run iris`. O CI busca o histórico completo.

## Temas

O tema escuro é o padrão: fundo preto, texto `#FAFAF8`. O claro é a paleta anterior do site, com fundo `#FAFAF8`, e fica em `html[data-theme="claro"]`. As cores dos dois estão em [`src/styles/tokens.css`](./src/styles/tokens.css).

O botão de meia-lua na barra do topo troca o tema, e o comando `:tema claro` (ou `:tema escuro`) faz o mesmo no terminal. A escolha fica salva no navegador (`localStorage.tema`) e vale na próxima visita e no outro idioma. O script inline do `<head>` aplica o tema salvo antes da primeira pintura, então a página não pisca em preto. Na impressão o papel é sempre branco, com o tema claro.

## O terminal

Todas as respostas do terminal já estão no HTML, cada uma numa seção com o título da linha de comando (`reenji@dev ~ › whoami`). Sem JavaScript elas aparecem uma embaixo da outra. Com JavaScript, no computador (900 px ou mais) a sessão começa com `whoami`, `fetch` e `ls links/`, e as outras esperam o seu comando; no celular todas ficam na ordem da página, e um comando rola até a resposta.

| Comando | O que mostra |
| --- | --- |
| `help`, `ajuda` | A lista de comandos. Cada um com resposta na página é um link que o roda. |
| `whoami`, `sobre` | O nome, a profissão, a apresentação e o texto de "Sobre mim". |
| `fetch` | Commits, arquivos alterados, primeiro e último commit, projetos e versões publicadas. Os números saem do Git e dos arquivos de projeto. |
| `ls projetos/`, `projetos`, `projects` | A lista de projetos, com link para cada página. |
| `cat projetos/<slug>.md`, `cat <slug>` | Resumo, ficha, `git log` do histórico e o link para a página do projeto. |
| `stack`, `stack --linguagens`, `stack --ferramentas` | Os grupos de skills: as linguagens primeiro, depois os outros grupos. |
| `ls links/`, `links`, `contato`, `contact` | Só os contatos preenchidos em `person`. |
| `:tema claro`, `:tema escuro` (ou `theme light`, `theme dark`) | Troca o tema. |
| `lang en`, `lang pt` | Vai para a mesma página no outro idioma. |
| `clear`, `limpar` | Limpa o terminal. |

Maiúsculas e espaços extras não importam. Um comando desconhecido, ou um argumento que falta ou não existe, imprime uma linha de erro com um link para `help`. No campo, ↑ e ↓ andam pelo histórico e Tab completa comandos e projetos. Com o foco dentro da área de trabalho, `:` leva ao campo; dentro de um campo de texto o `:` é só um caractere.

O interpretador fica em [`src/lib/commands.js`](./src/lib/commands.js) e não sabe nada da página. Quem mostra as respostas é [`src/scripts/terminal.js`](./src/scripts/terminal.js), que também avisa o resto da área de trabalho pelos eventos `terminal:state` (digitando ou parado) e `desk:shown` (a resposta na tela, o caminho e a posição na roda), e roda comandos que chegam por `desk:run`.

## O rosto e a abertura

O rosto da coluna da direita é desenhado com pontos tirados de uma foto do dono do portfólio. A foto fica em `assets-src/rosto/foto.webp` e nunca vai para o site: só o `npm run rosto` a lê, com o `sharp`, e grava os pontos em [`src/data/rosto.json`](./src/data/rosto.json) e o rosto parado em [`public/rosto.svg`](./public/rosto.svg). O recorte, a posição do olho e os limites de brilho ficam em `DEFAULTS`, em [`scripts/build-face.mjs`](./scripts/build-face.mjs); veja [`assets-src/README.md`](./assets-src/README.md).

Na página, [`src/scripts/face.js`](./src/scripts/face.js) desenha cada ponto como um caractere, mais denso onde o ponto é mais claro, na cor do texto do tema. O rosto "respira" devagar, para fora da tela ou numa aba escondida, e fica parado com movimento reduzido. Sobre o olho há uma moldura que pisca quando o cursor entra nela, leituras da posição do cursor e, com mouse, uma linha tracejada do olho até o cursor. O evento `face:state` (`tracking`, `blinking` ou `still`) avisa o resto da área de trabalho. Sem JavaScript, ou se o canvas falhar, aparece o `rosto.svg`.

Na primeira visita da sessão roda a abertura (até 4 s): um editor com o `src/lib/iris.js` deste repositório, o comando `:!node iris.js`, os pontos do rosto chegando, um zoom no olho, o olho virando a íris de commits e a área de trabalho. Os passos e os tempos estão em [`src/lib/intro.js`](./src/lib/intro.js). Qualquer tecla, clique, toque ou rolagem pula a abertura, e há um botão "Pular a abertura". Ela não roda com movimento reduzido, sem JavaScript, nem quando se chega por um link para uma resposta do terminal (`/#cmd-…`). A sessão é lembrada em `sessionStorage['intro-vista']`.

## Idiomas

Cada página é gerada nos dois idiomas, já com `lang`, título, Open Graph, canonical e `hreflang`. As rotas por idioma ficam em [`src/i18n/paths.ts`](./src/i18n/paths.ts).

Nas Cloudflare Pages, o middleware em [`functions/_middleware.js`](./functions/_middleware.js) roda nas rotas de [`public/_routes.json`](./public/_routes.json) e decide o idioma de quem chega pela raiz nesta ordem: a escolha feita no seletor (cookie `site-locale`), o idioma do navegador (`Accept-Language`) e, quando o navegador não pede português nem inglês, o país (Brasil fica em português, o resto vai para `/en/…`). Robôs de busca e as rotas `/en/…` nunca são redirecionados, e um link com `?lang=pt-BR` ou `?lang=en` leva ao idioma pedido e grava a escolha. `npm run test:locale` cobre essas regras.

## Desenvolvimento

```bash
npm install
npm run dev
```

O servidor local usa a porta 3000.

## Build e validação

```bash
npm run check
npm run build
npm run test:locale
npm run test:smoke
npm run test:unit
npm run test:browser
npm run test:headers
```

- `test:smoke` lê o `dist/`: páginas nos dois idiomas, metadados, links internos, paridade de textos e de projetos, a íris, o hash do CSP, as fontes locais, o sitemap e a 404.
- `test:unit` testa a íris (leitura do `git log`, um traço por alteração, sentido horário, tamanho e tom dos traços e a volta para a cópia salva), as regras de conteúdo de `src/lib/schemas.js` e o tamanho dos nomes longos.
- `test:browser` abre o build no Chromium: a abertura animada, a prévia dos projetos, o seletor de idioma, a página de projeto, a página com movimento reduzido e sem JavaScript, o destino do botão "Ver trabalhos", a impressão, o celular de 390 px com o menu e a 404 nos dois idiomas. Também monta uma cópia do site com um nome longo e um título com hífen e confere que eles cabem em 390, 320 e 1280 px e no cartão de compartilhamento. No CI, o Chromium é instalado antes com `npx playwright install --with-deps chromium`.
- `test:headers` confere que `public/_headers` e `docker/nginx.conf` mandam os mesmos cabeçalhos de segurança.

Depois de mudar as regras de conteúdo em `src/lib/schemas.js`, apague a pasta `node_modules/.astro` antes do build local. O cache de conteúdo do Astro não percebe essa mudança e reaproveita o que já tinha validado. O CI começa sempre sem esse cache.

## Animações e segurança

Quem pede menos movimento no sistema, ou navega sem JavaScript, vê a página inteira e parada: sem digitação no terminal, e o cursor do campo não pisca. O cursor para de piscar depois de 5 segundos de qualquer jeito. Se o script não carregar, uma regra de CSS mostra a íris depois de 3 segundos.

O CSP não aceita código inline: nenhuma tag `<style>` nem atributo `style` no HTML. O único script inline, em [`src/layouts/Base.astro`](./src/layouts/Base.astro), marca a página com a classe `js` e aplica o tema salvo antes da primeira pintura, e é liberado pelo hash SHA-256. O script da página sempre sai como arquivo, por menor que fique (`assetsInlineLimit: 0` em `astro.config.mjs`). Se mudar esse script, atualize o hash em `public/_headers`, `docker/nginx.conf` e `scripts/validate-security-headers.mjs`; o `test:smoke` mostra o valor esperado.

As fontes Geist e Geist Mono são servidas pelo próprio site, com as licenças: veja [`public/fonts/README.md`](./public/fonts/README.md).

## Deploy

O site é publicado manualmente nas Cloudflare Pages, no projeto `reenji` definido em [`wrangler.toml`](./wrangler.toml). O site do Argus fica no projeto `argusdev`, então este deploy não o substitui.

```bash
npm run build
npx wrangler pages deploy --branch main
```

Sem `--branch main`, um deploy feito de outra branch vira só uma prévia. Defina `PUBLIC_SITE_URL` no build quando o domínio estiver decidido; o padrão é `https://reenji.pages.dev`. Para testar o middleware localmente, rode `npx wrangler pages dev` depois do build.

## Container

O Docker Compose constrói o site e o serve com Nginx:

```bash
docker compose up --build -d
```

Abra `http://localhost:8081`, ou defina `SITE_PORT` para usar outra porta. `/healthz` responde 200 e é usado pelo healthcheck. O Nginx não roda o middleware de idioma: `/` serve o português e `/en/` o inglês, sem redirecionamento automático. O job `docker` do CI constrói a imagem, sem publicá-la, e confere essas respostas.
