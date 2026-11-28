# Portfólio em terminal: design

Decidido na conversa de 27/11/2026. Este documento substitui as partes de identidade visual e de layout de [2026-11-27-portfolio-design.md](./2026-11-27-portfolio-design.md). O resto daquele design continua valendo: conteúdo, rotas, idiomas, o middleware de idioma, o CSP, a íris de commits, as regras de conteúdo e os testes.

## Intenção

O usuário mandou um vídeo (um reel do Instagram) com o portfólio de outro desenvolvedor e pediu: "faça igual ao video". O objetivo do site não mudou: "pra me contratarem, quero mostrar meus projetos pra empresas". Antes disso ele já tinha pedido "algo único porém muito bonito visualmente".

O vídeo mostra um site preto com cara de terminal, de sistema operacional:

- uma abertura com um editor de código estilo vim que roda um comando;
- um rosto feito de pontos e caracteres, cujo olho acompanha o cursor e tem leituras numéricas ao lado;
- uma transição de buraco negro com raios de partículas;
- uma área de trabalho com uma roda de projetos à esquerda, um terminal no centro (`whoami`, `fetch`, `stack --languages`, `ls links/` e `git log` de trabalho e de palestras), um painel de visualização de contribuições acima do terminal, uma barra de status embaixo e o desenho de um teclado e de duas mãos rastreadas pela webcam.

Quem visita continua sendo recrutador ou líder técnico, no computador e no celular.

## Metas

- No computador, a experiência do vídeo numa tela só: roda de projetos, terminal, painel com a íris, rosto, barra de status e teclado e mouse desenhados.
- No celular, o mesmo conteúdo como uma sessão de terminal que rola.
- Abertura: editor, comando, rosto, olho, buraco negro e área de trabalho.
- O rosto feito de pontos a partir da foto que o usuário mandou.
- A íris de commits como o buraco negro e o olho do site. Ela é a assinatura que o vídeo não tem.
- Tudo que se digita também se clica, e todo o conteúdo está no HTML.
- Português na raiz e inglês em `/en/`, como hoje.

## Não metas

- Webcam e rastreamento de mãos. O usuário escolheu "sem camera".
- Número de seguidores e de estrelas do GitHub. O build não chama a API, e a maioria dos repositórios do usuário é privada, então os números públicos sairiam baixos e enganosos.
- Som.
- Deploy, pull request ou merge.

## Anti-metas

- **Um clone do site do vídeo.** O vídeo é o pavanjoshi.dev, divulgado num reel que viralizou. Nada dele entra no site: nem nome, monograma, textos, código mostrado, esquema de cores ("blackmoney"), cores de destaque salmão e verde-água, nem os bichinhos da barra de status ("worm", "ghost"). O usuário pediu algo único, e um clone seria reconhecido por quem viu o reel.
- **Uma abertura que segure o recrutador.** Ela dura no máximo 4 s, pula com qualquer tecla, clique, toque ou rolagem, e só roda na primeira visita da sessão.
- **Conteúdo que só aparece digitando.** Todo comando tem um caminho de clique, e o conteúdo inteiro está no HTML para buscadores, leitores de tela, quem navega sem JavaScript e a impressão.
- **Perder o que já funciona hoje:** sem JavaScript a página aparece inteira; com movimento reduzido, parada; a impressão sai completa; 390 e 320 px sem rolagem lateral; nome longo e título com hífen cabendo; CSP sem `'unsafe-inline'`.
- **Texto com cara de IA.** Todo texto visível passa pelo humanizer.

## Restrições

- Astro 7 estático, sem framework de UI. O comportamento fica em scripts próprios, como hoje em `src/scripts/site.js`.
- CSP sem `'unsafe-inline'`: nenhum `<style>` nem atributo `style` no HTML. Valores dinâmicos vão por CSSOM. O canvas é permitido. Há um único script inline, cujo hash fica em `public/_headers`, `docker/nginx.conf` e `scripts/validate-security-headers.mjs`. Se ele mudar para aplicar o tema antes da pintura, os três arquivos mudam juntos.
- Nada de recurso externo: as fontes, as imagens e os dados vêm do próprio site.
- **A foto do usuário fica no repositório, fora do site.** Ela está em `assets-src/rosto/foto.webp`, sem metadados de câmera ou de local, num repositório privado. Não vai para `dist/` nem para a imagem Docker (está no `.dockerignore`). Um script lê a foto desse caminho e grava só os pontos gerados (`src/data/rosto.json` ou equivalente). Ele usa o `sharp`, que já está instalado como dependência do Astro; o script o declara como devDependency na mesma versão. O build do site não usa o `sharp`.
- As validações (`check`, `build`, smoke, unitários, navegador, idioma, cabeçalhos e o job `docker`) continuam no CI, adaptadas ao novo layout.
- O web-design-guidelines revisa a interface antes da entrega.
- **Histórico de commits:** cada feat tem pelo menos 100 commits, cada um com uma mudança real e verificável. Pode ser um comportamento com o seu teste, uma tradução, uma regra de estilo ou um ajuste de documentação.
  - Commit vazio ou cosmético para bater o número não entra. Se uma feat ficar abaixo de 100 com mudanças reais, a contagem vai para o usuário decidir.
  - Commits de teste que ainda falha podem ficar no meio do histórico, nunca na ponta: o push só sai com a suíte verde.

## Abordagens consideradas

1. **Uma tela só, igual ao vídeo.** Tudo numa tela, e o terminal troca de conteúdo conforme o projeto ou o comando. É o mais fiel, mas o recrutador precisa operar a tela para achar as coisas, e não cabe no celular.
2. **Uma sessão de terminal que rola.** A página é a transcrição de uma sessão: cada parte é um comando e a sua resposta, com o olho e a barra de status fixos. É simples e igual em qualquer tela, mas fica menos "sistema operacional".
3. **As duas.** No computador, a tela única do vídeo; no celular, a sessão rolável, com o mesmo HTML. É mais trabalho, porque são dois layouts para testar.

**O usuário escolheu a 3.**

## O que o usuário decidiu

- A experiência do vídeo, preta, com o conteúdo dele ("faça igual ao video").
- A abordagem 3: tela única no computador e sessão rolável no celular.
- Sem câmera.
- O rosto feito a partir da foto que ele mandou na conversa.
- Documentação e planejamento completos antes do código, com as fases ("faz a documentação primeiro e o planejamento total, as fases").
- Pelo menos 100 commits por feat, "como será um projeto absurdamente grande".
- A foto é dele e pode virar o rosto de pontos no site e nos cartões ("sim a foto é minha").
- A foto fica guardada no repositório ("pode guardar a foto").

## O que eu decidi (para ele revisar)

### Feats e commits

Esta é a proposta que fiz na conversa. O usuário não a comentou.

1. **Fundação:** temas claro e escuro, cores, fontes, as três larguras de tela e a barra do topo.
2. **Terminal:** comandos, prompt e respostas em português e inglês.
3. **Rosto:** os pontos tirados da foto, o desenho, o olho com moldura e leituras, e a imagem parada.
4. **Painel e roda:** a íris como buraco negro, as barras por semana, os números do `fetch` e a roda de projetos.
5. **Abertura:** editor, comando, rosto, olho, buraco negro e área de trabalho.
6. **Barra de status, teclado e mouse.**
7. **Páginas de projeto, 404, impressão, cartões, celular, revisões e documentação.**

Regras das feats:

- As feats ficam todas no branch desta sessão, uma depois da outra.
- Uma feat que não chegue a 100 commits com mudanças reais se junta à vizinha.
- Os commits saem com o autor configurado nesta sessão. Só contariam no gráfico do GitHub do usuário com o e-mail dele, que ele ainda não passou.
- A íris desenha todos os commits do repositório, então ela vai passar a mostrar principalmente o próprio redesenho.

### Identidade

A paleta do usuário, invertida. Sem cor de destaque: a ênfase é a luz invertida, como a seleção e o cursor em bloco de um terminal.

| Papel | Tema escuro (padrão) | Tema claro (`:tema claro`) |
| --- | --- | --- |
| Fundo | `#000000`: preto de verdade, porque a pupila e o buraco negro são o próprio fundo | `#FAFAF8` |
| Texto | `#FAFAF8` | `#171717` |
| Secundária | `#858585` (5,7:1 sobre preto, serve para texto pequeno) | `#6E6E6E` no texto pequeno, `#858585` nos traços |
| Linhas | `#2B2B2B` | `#EAEAEA` |
| Seleção | `#EAEAEA` com texto `#000000` | `#171717` com texto `#FAFAF8` |

Outras decisões de identidade:

- **O tema claro continua existindo.** É o visual que o usuário escolheu antes, agora como alternativa. A escolha fica salva no navegador.
- **Fontes:** Geist Mono em todo o terminal, com corpo de 15 px no computador. A Geist Sans aparece só no nome grande (o bloco `whoami` e o topo do celular) e no título das páginas de projeto.
- **Links:** sublinhado pontilhado.
- **Foco:** contorno de 1 px com afastamento.
- **Rótulos da barra de status:** em minúsculas, em colunas, sem caixa alta e sem pontos separando itens.
- **Onde vai a ousadia:** o rosto, a íris e o buraco negro. O resto é um terminal quieto e alinhado à esquerda.

### Layout

- **A partir de 1200 px:** roda à esquerda; terminal no centro, com o painel da íris acima; rosto à direita; barra de status e teclado com mouse embaixo. A tela tem a altura da janela, e o terminal rola por dentro, numa região que recebe foco pelo teclado.
- **De 900 a 1199 px:** sai a coluna do rosto, e ele vai para dentro do painel, ao lado da íris.
- **Abaixo de 900 px:** a sessão rolável. Na ordem: topo, rosto e íris, `whoami`, `fetch`, `ls projetos/` (com as capas), `stack`, `ls links/` e um prompt para digitar. A barra de status vai no fim, sem ficar fixa. Não há teclado nem mouse desenhados.

Esboço da tela grande:

```
┌ reenji ────────────────────────────────────── github  pt en  ◐ ┐
│ ┌────────┐  ┌───────────────────────────────┐   ·:·:::·        │
│ │ whoami │  │ íris (buraco negro) · commits  │  :·rosto·:  [ ]  │
│ │ jarvis ▸│  │ por semana · números            │   ·:::·   olho   │
│ │ argus  │  ├───────────────────────────────┤   leituras        │
│ │ rokid  │  │ reenji@dev ~                   │                   │
│ │ stack  │  │ › cat projetos/jarvis.md       │                   │
│ │ links  │  │ ...                            │                   │
│ └────────┘  │ reenji@dev ~ › █               │                   │
│             └───────────────────────────────┘                   │
│ reenji  ~/projetos/jarvis [2/6]  commits 366  projetos 3  olho … │
│                [ teclado desenhado ]           [ mouse ]          │
└───────────────────────────────────────────────────────────────────┘
```

### Abertura

1. Um editor estilo vim mostra um arquivo de verdade deste repositório, `src/lib/iris.js`, com números de linha, modo NORMAL e o caminho do arquivo.
2. A linha de comando digita `:!node iris.js`.
3. Os pontos voam e formam o rosto.
4. A câmera entra no olho, que vira a íris de commits: o buraco negro com os traços saindo.
5. A área de trabalho aparece, e a íris pousa no painel.

Regras da abertura:

- Dura no máximo 4 s.
- Pula com qualquer tecla, clique, toque ou rolagem, e também por um botão "pular" que recebe foco.
- Roda na primeira visita da sessão, nunca com movimento reduzido e nunca sem JavaScript.
- Fica escondida dos leitores de tela. O conteúdo já está embaixo dela, e o foco vai para o conteúdo quando ela termina.

### Terminal e comandos

Os comandos seguem o costume de shell, em inglês. As respostas saem no idioma da página, e há apelidos em português (`ajuda`, `sobre`, `projetos`, `contato`).

| Comando | Resposta |
| --- | --- |
| `help` / `ajuda` | A lista de comandos, cada um clicável. |
| `whoami` / `sobre` | Nome, profissão, apresentação e o texto de "Sobre mim". |
| `fetch reenji` | Números do histórico do Git: commits, alterações, primeiro e último commit, projetos e versões publicadas. Sem números inventados. |
| `ls projetos/` / `projetos` | A lista de projetos, com link. |
| `cat projetos/<slug>.md` | Resumo, ficha (ano, situação, stack, links), `git log` do histórico e o link para a página do projeto. |
| `stack --linguagens` e `stack --ferramentas` | Os grupos de skills de `src/site.json`, como listas. `--linguagens` mostra o grupo "Linguagens"; `--ferramentas`, os outros grupos com os seus títulos. Não há barras: com três projetos, contar por projeto daria só 0 ou 1, e os números do vídeo contam repositórios que o site não lê. Barras só entram se o usuário der números reais. |
| `ls links/` / `contato` | Só os contatos preenchidos. |
| `:tema claro` / `:tema escuro` | Troca o tema. |
| `lang en` / `lang pt` | Troca o idioma. |
| `clear` | Limpa o terminal. |
| Comando desconhecido | "comando não encontrado: x", com a sugestão de digitar `help`. |

Comportamento do terminal:

- A roda escolhe o que o terminal mostra. Cada bloco da roda roda o comando dele, com uma digitação de até 0,6 s (instantânea com movimento reduzido).
- Todas as respostas estão no HTML como seções com título. Sem JavaScript, elas aparecem empilhadas.
- O prompt é um `<input>` com rótulo e um cursor em bloco, que para de piscar depois de 5 s.
- Atalhos: `:` foca o prompt, ↑↓ trocam o bloco da roda e Enter abre. Os atalhos de caractere só valem com o foco dentro da área de trabalho e nunca enquanto se digita num campo (WCAG 2.1.4).

### Roda

- Os blocos ficam em perspectiva, como um cilindro: `whoami` (o nome grande em Geist Sans), um bloco por projeto, `stack` (com os nomes da lista `tools` de `src/site.json`, que hoje alimenta a faixa de tecnologias) e `links`.
- Cada projeto mostra a capa, se tiver; se não, uma miniatura da íris.
- O bloco escolhido fica em vídeo inverso, com um marcador.
- A roda gira com a rolagem, o arraste e as setas, e escolhe com clique ou Enter.
- Os blocos são links para as seções, então sem JavaScript funcionam como um índice.

### Rosto

- **Os pontos:** um script (`npm run rosto`, que lê `assets-src/rosto/foto.webp`) recorta a cabeça acima da boca, sem o cigarro e a mão que aparecem na foto, e grava os pontos com o brilho de cada um.
- **O desenho:** num canvas, caracteres escolhidos pelo brilho, com um respiro leve.
- **O olho:** ganha uma moldura com leituras (a posição do cursor, normalizada) e, no computador, uma linha tracejada até o cursor.
- **Variações:** com movimento reduzido, o rosto fica parado e sem linha; sem JavaScript, aparece como imagem parada gerada pelo mesmo script.
- **No celular:** é menor e não segue o cursor.

### Painel, barra de status, teclado e mouse

- **Painel:** a íris de commits (o componente que já existe, menor), as barras de commits por semana e os números do `fetch`.
- **Barra de status:**
  - o nome;
  - o caminho atual com a posição (`~/projetos/jarvis [2/6]`);
  - commits, projetos e "desde";
  - o estado do olho (seguindo, piscando ou parado) e do terminal (digitando ou parado);
  - as dicas de tecla.
- **Teclado e mouse:** desenhados em SVG, só no computador com mouse, e escondidos dos leitores de tela. As teclas acendem enquanto estão apertadas e os botões do mouse acendem no clique, com a leitura x/y ao lado. Nada do que se digita é guardado.

### Outras páginas

- **Projeto:**
  - abre com `cat projetos/<slug>/LEIAME.md` e o título grande em Geist Sans;
  - em seguida, o resumo e a ficha em colunas chave e valor;
  - a capa numa moldura fina com legenda;
  - "O que é" e o histórico como `git log`, com o componente que já existe;
  - o próximo projeto e um `cd ..` para voltar.
  - Os endereços continuam iguais.
- **404:** "rota não encontrada: /x", com os links `cd ~` e para o outro idioma.
- **Impressão:** a sessão inteira em tinta escura sobre branco, sem abertura, sem rosto animado e sem teclado.
- **Cartões de compartilhamento:** refeitos no visual escuro, com o nome, a profissão e o rosto em pontos.

### O que sai, e pelo quê

| Sai | Entra no lugar |
| --- | --- |
| Faixa de tecnologias | `stack` |
| Prévia que segue o cursor na lista de trabalhos | As capas na roda |
| "Sobre mim" acendendo palavra por palavra | A digitação do terminal |
| Layout editorial claro como padrão | O tema claro alternativo |

O conteúdo e as rotas não mudam.

## O que fica para quem constrói

- O recorte exato da foto, a densidade dos pontos e o conjunto de caracteres, conferidos olhando o resultado.
- Os tempos de cada animação, dentro dos limites acima.
- A física da roda.
- Os tamanhos exatos de cada parte.
- O agrupamento das barras por semana.
- Como os comandos são interpretados.
- O formato da imagem parada do rosto.
- A divisão em arquivos e componentes.
- O texto final de cada resposta, passado pelo humanizer.

## Testes

- **Unitários:**
  - o script do rosto, que gera a mesma saída para a mesma imagem de teste e deixa de fora a parte de baixo do recorte;
  - o interpretador de comandos: apelidos, comando desconhecido, `help`;
  - a divisão dos grupos de skills entre `--linguagens` e `--ferramentas`.
- **Smoke:**
  - toda resposta do terminal está no HTML, nos dois idiomas;
  - a página sem JavaScript tem todo o conteúdo;
  - continuam valendo a paridade de textos e o hash do CSP.
- **Navegador:**
  - a abertura roda uma vez por sessão e pula com tecla e com clique;
  - com movimento reduzido, a abertura não roda;
  - a roda troca o que o terminal mostra;
  - digitar `help` e `projetos` funciona;
  - o tema troca e fica salvo;
  - o celular de 390 e 320 px não tem rolagem lateral;
  - continuam valendo a cópia do site com nome longo e título com hífen, a impressão completa e em tinta escura, a 404 nos dois idiomas, nenhum erro de script e nenhuma violação de CSP.
