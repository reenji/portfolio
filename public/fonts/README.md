# Fontes locais

O site usa Geist e Geist Mono, servidas daqui para a página não depender de serviço de fontes:

- `geist-latin.woff2` e `geist-latin-ext.woff2`: Geist variável, pesos 100 a 900.
- `geist-mono-latin.woff2` e `geist-mono-latin-ext.woff2`: Geist Mono variável, pesos 100 a 900.

Os arquivos vêm sem alteração dos pacotes `@fontsource-variable/geist@5.3.0` e `@fontsource-variable/geist-mono@5.3.0`, que redistribuem as fontes do [repositório da Geist](https://github.com/vercel/geist-font) sob a SIL Open Font License 1.1. As licenças vão junto: `OFL-Geist.txt` e `OFL-Geist-Mono.txt`.

`src/styles/fonts.css` declara as duas famílias com os intervalos Unicode de cada subconjunto. Os arquivos saem com cache de 30 dias (`public/_headers`), então uma versão nova de fonte entra com outro nome de arquivo.
