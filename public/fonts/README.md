# Fontes locais

O site usa três famílias vitorianas, servidas daqui para a página não depender de serviço de fontes (a CSP só aceita `font-src 'self'`):

- `cormorant-garamond-latin(-ext)-wght-normal|italic.woff2`: Cormorant Garamond variável, pesos 300 a 700. Nome, títulos e capítulos.
- `crimson-pro-latin(-ext)-wght-normal|italic.woff2`: Crimson Pro variável, pesos 200 a 900. Texto corrido; o `latin` normal é pré-carregado.
- `cinzel-latin(-ext)-wght-normal.woff2`: Cinzel variável, pesos 400 a 900. Versaletes: barra do topo, rótulos, numerais e capitulares.

Os arquivos vêm sem alteração dos pacotes `@fontsource-variable/cormorant-garamond@5.2.6`, `@fontsource-variable/crimson-pro@5.2.6` e `@fontsource-variable/cinzel@5.2.6`, sob a SIL Open Font License 1.1. As licenças vão junto: `OFL-Cormorant-Garamond.txt`, `OFL-Crimson-Pro.txt` e `OFL-Cinzel.txt`.

A Geist e a Geist Mono (`geist-*.woff2`, `OFL-Geist*.txt`, de `@fontsource-variable/geist@5.3.0` e `geist-mono@5.3.0`) não aparecem mais nas páginas; ficam aqui porque `scripts/build-social-card.mjs` ainda as usa no card de compartilhamento.

`src/styles/fonts.css` declara as famílias com os intervalos Unicode de cada subconjunto. Os arquivos saem com cache de 30 dias (`public/_headers`), então uma versão nova de fonte entra com outro nome de arquivo.
