# Imagens de origem

Arquivos que servem para gerar o que o site mostra. Eles não vão para o site: ficam fora de `src/` e `public/`, e o `.dockerignore` os deixa fora da imagem Docker.

- `rosto/foto.webp`: a foto do dono do portfólio, guardada aqui a pedido dele. Só os pontos gerados a partir dela vão para o site.

## Gerar o rosto de novo

```bash
npm run rosto
```

O script ([`scripts/build-face.mjs`](../scripts/build-face.mjs)) lê a foto, recorta a cabeça e grava `src/data/rosto.json` (os pontos que a página desenha) e `public/rosto.svg` (o rosto parado, para quem não tem JavaScript). As medidas ficam em `DEFAULTS`, todas em frações da foto:

- `crop`: a caixa da cabeça acima da boca, da testa à ponta do nariz. Ela para antes dos dedos e do cigarro, que começam um pouco abaixo; ao trocar a foto, confira o `public/rosto.svg` gerado olhando para ele.
- `eye`: o centro e o raio do olho onde fica a moldura.
- `step`: o tamanho, em pixels da foto, de cada célula que vira um ponto.
- `threshold` e `ceiling`: o brilho abaixo do qual (cabelo) e acima do qual (céu) a célula não vira ponto.
- `contrast`: contraste local antes da leitura, para os olhos e o nariz se destacarem da pele.

Se a foto não estiver no lugar, o script para e diz o caminho que procurou.
