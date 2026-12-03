---
title: Portfólio
summary: Este site, em português e inglês, desenhado como uma folha impressa vitoriana. O olho do topo é feito com o histórico do Git dele mesmo.
year: 2026
order: 2
status: no ar
cover: /projects/portfolio/cover.webp
coverAlt: Página inicial do portfólio em papel de pergaminho, com o nome reenji em letras itálicas entre filetes dourados e ornamentos.
stack: [Astro, TypeScript, Cloudflare Pages, Playwright, Docker]
links:
  - label: Código no GitHub
    href: https://github.com/reenji/portfolio
history:
  - { date: "2026-12-03", text: "Redesign vitoriano: pergaminho, ornamentos e a íris como medalhão" }
  - { date: "2026-11-28", text: "Terminal interativo, abertura e rosto em pontos" }
  - { date: "2026-11-27", text: "Primeiro commit" }
---

O site escolhe o idioma pelo país de quem visita e não carrega nada de outro servidor. Fontes, imagens e scripts saem dele mesmo, e a política de segurança (CSP) proíbe código inline. O olho do topo é desenhado no build a partir do histórico do Git deste repositório, com um traço por arquivo alterado. Antes de ir ao ar, cada página passa por testes de HTML e de navegador.
