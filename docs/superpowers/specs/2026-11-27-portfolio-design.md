# Portfólio: design

Decidido na conversa de 26 e 27/11/2026. Este documento registra o que foi pedido, o que eu decidi no lugar do usuário e o que fica para depois.

## Intenção

O repositório deixa de ser o site do Argus e passa a ser o portfólio do usuário. Nas palavras dele, o objetivo é "pra me contratarem, quero mostrar meus projetos pra empresas". Quem visita é recrutador ou líder técnico: precisa entender rápido quem ele é, ver os projetos com detalhe e achar o contato.

## Metas

- Página inicial com as seções pedidas pelo usuário, nesta ordem: topo (nome, profissão e apresentação curta), trabalhos selecionados, sobre mim, skills e ferramentas, contato.
- Uma página por projeto: o que é, ficha (versão, ano, tecnologias, links) e histórico em forma de log do Git (a direção C escolhida pelo usuário).
- Assinatura visual: um olho cuja íris é desenhada com o histórico do Git deste repositório. Cada traço é um arquivo alterado num commit, em ordem cronológica no sentido horário; o comprimento cresce com o tamanho da mudança e o tom escurece com a data.
- As animações do protótipo aprovado: abertura (contorno desenhado, íris varrida, contador de commits, pupila e piscada, nome letra por letra), olho seguindo o cursor e piscando ao clique, faixa de tecnologias correndo, lista de trabalhos com prévia de imagem que segue o cursor, "Sobre mim" acendendo palavra por palavra na rolagem, contato em bloco escuro com o nome gigante, fade-in nas seções.
- Português na raiz e inglês em `/en/`, com o middleware de idioma que já existe.
- Adicionar um projeto é criar dois arquivos Markdown (português e inglês) e, se houver, uma imagem.

## Não metas

- Contas, planos, pagamentos, painel admin e gateway `/api`: saem junto com o Argus.
- Tema escuro alternável. O visual é claro, com o rodapé escuro.
- Deploy, mudança no projeto do Cloudflare Pages ou no Supabase, pull request ou merge.
- CMS ou painel para editar conteúdo.

## Anti-metas

- Parecer modelo pronto ou texto de IA. Todo texto visível passa pelo humanizer.
- Animação que esconda conteúdo de quem não roda JavaScript ou pediu menos movimento. Com `prefers-reduced-motion: reduce`, a página aparece inteira e parada.
- Publicar suposição como fato. O que eu não pude confirmar fica listado no `TODO.md`.

## Restrições

- Astro 7 estático, sem framework de UI, sem bundler extra e sem `sharp`. As imagens são otimizadas antes e servidas de `public/`.
- CSP sem `'unsafe-inline'`: nenhum `<style>` nem atributo `style` no HTML. O único script inline marca a página com a classe `js` antes da pintura e é liberado por hash. Valores dinâmicos de animação vão por CSSOM, que o CSP permite.
- Fontes servidas pelo próprio site com a licença junto: Geist e Geist Mono (SIL OFL 1.1).
- Paleta do usuário: fundo `#FAFAF8`, texto `#171717`, secundária `#858585` e destaque `#EAEAEA`. O `#858585` tem contraste de 3,5:1 sobre o fundo, então fica só em texto grande e traços; texto secundário pequeno usa `#6E6E6E` (4,9:1).
- Fonte Geist (o usuário pediu Inter ou Geist; a Geist tem a versão mono usada nas partes de Git), bordas finas, fade-in e hover suave, minimalismo editorial com bastante espaço vazio e tipografia grande.
- As validações do repositório (`check`, `build`, smoke, idioma, cabeçalhos, unitários e navegador) continuam no CI, adaptadas ao portfólio.

## Abordagens consideradas

1. **Reaproveitar o projeto Astro atual (escolhida).** Mantém build estático, rotas por idioma, middleware, cabeçalhos de segurança, Docker e CI já testados. Sai o que é do Argus.
2. **Projeto novo do zero** (Astro limpo ou Next.js). Joga fora a infraestrutura pronta sem ganho para um site estático.
3. **Construtor externo** (Framer, Webflow). Tira o site do repositório e não permite gerar a íris a partir do Git.

Só a primeira atende o pedido sem perder o que já funciona.

## O que o usuário decidiu

- Transformar o repositório em portfólio, com o Argus fora dele.
- Estrutura das seções, paleta, Inter ou Geist, bordas finas, fade-in e hover suave, minimalismo editorial.
- Direção C (histórico do Git), a íris de commits e o protótipo animado ("sim, pode construir o site").
- Usar as skills `frontend-design`, `web-design-guidelines` e `humanizer`.

## O que eu decidi (para ele revisar)

- Português e inglês. Ele não respondeu a pergunta; a estrutura já existia.
- O Argus sai num commit separado, fácil de reverter. Os workflows `payment-reconcile.yml` e `supabase-keepalive.yml` saem junto e só param quando isso entrar na `main`. Sem o keepalive, o projeto Supabase gratuito pausa depois de uma semana sem atividade.
- `wrangler.toml` passa a apontar para um projeto Pages chamado `reenji`, para um deploy do portfólio não sobrescrever o site do Argus em `argusdev`. As variáveis do backend saem. O endereço público fica configurável em `PUBLIC_SITE_URL`.
- O cookie de idioma passa a se chamar `site-locale`.
- A íris é calculada no build a partir do `git log`. Quando o histórico não está disponível (clone raso, imagem Docker), o build usa a cópia em `src/data/iris.json`, atualizada com `npm run iris`. O CI busca o histórico completo.
- Projetos iniciais: Jarvis (lançado como Argus), Plataforma do Argus (site, contas e pagamentos) e Rokid XR. A descrição do Rokid XR é uma suposição a confirmar.
- Nada inventado no conteúdo: e-mail, LinkedIn e currículo ficam ocultos até serem configurados em `src/site.json`. O nome exibido é "reenji" até ele informar outro.
- `CLAUDE.md` e `.claude/` continuam como estão; atualizar as instruções dos agentes para o portfólio fica como tarefa separada.

## Estrutura

- `src/site.json`: dados da pessoa (nome, links) e todo o texto da interface em `pt-BR` e `en`, com as mesmas chaves.
- `src/content/projects/pt-br/*.md` e `src/content/projects/en/*.md`: um arquivo por projeto e idioma, validados por esquema em `src/content.config.ts`.
- `src/lib/iris.js`: leitura do `git log` e geometria da íris, sem dependência do Astro, para testar com `node --test`.
- `src/pages/[...locale]/index.astro` e `src/pages/[...locale]/projetos/[slug].astro`, mais `404.astro`, `robots.txt.ts` e `sitemap.xml.ts`.
- Componentes: navegação com menu no celular, seletor de idioma, íris, faixa de tecnologias, lista de trabalhos, histórico e contato.
- `src/scripts/site.js`: menu, escolha de idioma e as animações. `src/styles/`: fontes e estilos.

## Testes

- Unitários da íris: leitura do `git log`, um traço por alteração, pontos dentro do círculo, resultado igual para a mesma entrada, histórico vazio.
- Smoke do build: páginas nos dois idiomas, metadados, `hreflang`, links internos, paridade de textos e de projetos, hash do CSP, ausência de estilo inline, fontes locais com licença, íris presente.
- Navegador: abertura completa sem erros, movimento reduzido mostra tudo, prévia ao passar o mouse, celular sem rolagem lateral, menu, cookie de idioma, página de projeto e 404 nos dois idiomas.
- Middleware de idioma e cabeçalhos de segurança adaptados.

## Fica para depois

- Conteúdo que só o usuário tem: nome, e-mail, LinkedIn, currículo, texto do "Sobre mim", o papel dele em cada projeto, descrição e imagens do Rokid XR, o projeto "Rabu".
- Domínio e projeto do Cloudflare Pages; deploy.
- O destino do site e do backend do Argus (outro repositório ou desativação).
- Instruções dos agentes em `CLAUDE.md` e `.claude/`.
