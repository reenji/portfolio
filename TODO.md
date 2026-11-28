# Estado e pendências do portfólio

Um item só aparece como feito quando há evidência: um teste que rodou, com data, ou um commit no repositório.

## Verificado em 27/11/2026

- [x] O build gera a página inicial e as páginas dos três projetos em português e inglês, mais a 404, o sitemap e o robots.
- [x] `npm run check`, `test:locale`, `test:smoke`, `test:unit`, `test:browser` e `test:headers` passam no ambiente de desenvolvimento.
- [x] O CI do GitHub passou nos jobs `validate` e `docker` (execução 45970368997, commit `a07e1e6`). A imagem responde 200 em `/healthz` e serve `/en/`, a 404, o CSP e as páginas de projeto com a íris tirada de `src/data/iris.json`.
- [x] A íris é desenhada do `git log` no build e da cópia em `src/data/iris.json` quando não há histórico.
- [x] Com movimento reduzido ou sem JavaScript, a página aparece inteira. Num celular de 390 px não há rolagem lateral; essa checagem foi corrigida para conseguir falhar.
- [x] Um nome mais longo ("Maximiliano Vasconcelos") e um título com hífen ("OLHOS-DE-DEUS") cabem em 390, 320 e 1280 px e no cartão de compartilhamento. O teste no navegador monta uma cópia do site com eles.
- [x] Imprimir ou salvar como PDF mostra a página inteira, com o contato em tinta escura.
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
