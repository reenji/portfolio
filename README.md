# Portfólio

Site pessoal estático feito com Astro, em português na raiz e em inglês sob `/en/`. A página inicial tem o topo com a íris de commits, uma faixa de tecnologias, os trabalhos selecionados, "Sobre mim", skills e ferramentas e o contato. Cada projeto tem uma página própria com ficha, imagem, texto e histórico.

Até 27/11/2026 este repositório guardava o site e o backend do Argus. Eles continuam no histórico do Git: o último estado do Argus é o commit `a68a5a3`.

## Editar o conteúdo

### Seus dados e os textos do site

Tudo fica em [`src/site.json`](./src/site.json):

- `person`: nome exibido, GitHub, e-mail, LinkedIn e o endereço do currículo em PDF. Campo vazio não aparece na página. Os links vão completos, com `https://`. O currículo também pode ser um arquivo guardado em `public/`, escrito como `/curriculo.pdf`. Um valor que não funcionaria como link faz o build parar e diz qual campo corrigir.
- `tools`: as tecnologias da faixa que corre na página inicial.
- `locales`: os textos da interface em `pt-BR` e `en`. Os dois idiomas precisam ter as mesmas chaves, e o `npm run test:smoke` confere isso.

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

Quem pede menos movimento no sistema, ou navega sem JavaScript, vê a página inteira e parada. Se o script não carregar, uma regra de CSS mostra o topo depois de 3 segundos.

O CSP não aceita código inline: nenhuma tag `<style>` nem atributo `style` no HTML. O único script inline, em [`src/layouts/Base.astro`](./src/layouts/Base.astro), marca a página com a classe `js` antes da primeira pintura e é liberado pelo hash SHA-256. Se mudar esse script, atualize o hash em `public/_headers`, `docker/nginx.conf` e `scripts/validate-security-headers.mjs`; o `test:smoke` mostra o valor esperado.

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
