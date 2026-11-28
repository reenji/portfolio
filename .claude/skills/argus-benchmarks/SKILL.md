---
name: argus-benchmarks
description: Medições reproduzíveis de desempenho e acessibilidade do site Argus (Lighthouse, tamanho de build, tempo de build) com registro de ambiente e resultados. Use quando pedirem benchmark, auditoria de performance, Lighthouse, Core Web Vitals, peso de página ou comparação antes/depois.
---

# Benchmarks do site Argus

## Quando usar

- Pedido de medir desempenho, acessibilidade, SEO ou peso do site.
- Comparação antes/depois de uma mudança.
- Não use para os benchmarks do app desktop, da API ou do serviço web. Eles vivem no repositório do produto (`docs/benchmarks/` em https://github.com/reenji/Argus) e têm metodologia própria.

## Regras

- Só registre números que você mediu nesta execução. Nunca estime, arredonde para cima ou copie de outra fonte.
- Teste não executado é "não executado", nunca "aprovado".
- Não apague nem reescreva relatórios anteriores; acrescente um novo.
- Não rode Lighthouse contra produção ou domínios de terceiros sem o usuário pedir.

## Procedimento

1. Registre o ambiente:
   ```sh
   git rev-parse --short HEAD; git status --short
   node -v; npm -v; lighthouse --version; uname -srm
   ```
   Anote também CPU e se a máquina estava ociosa.
2. Gere o build e meça tempo e tamanho:
   ```sh
   /usr/bin/time -v npm run build 2>&1 | grep -E "Elapsed|Maximum resident"
   du -sb dist; find dist -name '*.html' -exec du -b {} + | sort -n
   ```
3. Sirva o build localmente: `npm run preview` (porta 3000) em segundo plano.
4. Rode o Lighthouse com o Chromium do Playwright, três vezes por página, em modo mobile e desktop:
   ```sh
   CHROME_PATH=$(ls -d ~/.cache/ms-playwright/chromium-*/chrome-linux*/chrome | sort -V | tail -1) \
   lighthouse http://localhost:3000/planos/ --quiet --chrome-flags="--headless=new" \
     --output=json --output=html --output-path=./benchmarks/lighthouse/<data>-planos-mobile-1
   ```
   Repita para `/`, `/conta/`, `/terminal/`, `/changelog/`; para desktop use `--preset=desktop`.
5. Reporte a mediana das três execuções por métrica (Performance, Accessibility, Best Practices, SEO, LCP, CLS, TBT) e guarde os JSON brutos.
6. Escreva o relatório em `benchmarks/<AAAA-MM-DD>-<assunto>.md` com: commit, ambiente, comandos exatos, tabela de medianas, links para os brutos e limitações.

## Verificação

- Cada número da tabela aparece em um JSON salvo nesta execução.
- O relatório cita o commit medido e se havia alterações locais.

## Critérios de sucesso

- Outra pessoa consegue repetir os comandos e obter a mesma ordem de grandeza.
- Ambiente, amostra (n=3), dados brutos e limites estão registrados.

## Erros e limitações

- Medição local não representa produção (CDN, cache, rede). Diga isso no relatório.
- As páginas de licença buscam dados no Supabase; a latência da rede entra nas métricas. Registre se a API respondeu.
- Se o Chromium não abrir, rode `playwright-cli install` de novo ou aponte `CHROME_PATH` para outro Chromium e registre qual.
