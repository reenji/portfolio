---
title: Plataforma do Argus
summary: Site em português e inglês, com contas, planos e pagamentos com Stripe e Pix.
year: 2026
order: 2
status: no ar
cover: /projects/plataforma-argus/cover.webp
coverAlt: Página inicial do site do Argus, com o título “IA que entende. E entra em ação.” e o mascote em pixel art.
stack: [Astro, Supabase, Postgres, Deno, Stripe, Cloudflare Pages, GitHub Actions]
links:
  - label: Site no ar
    href: https://argusdev.pages.dev
history:
  - { date: "2026-11-23", text: "Pedidos e pagamentos com Stripe e Pix, com conciliação automática a cada hora" }
  - { date: "2026-10-26", text: "Site no ar em português e inglês, com contas e planos" }
  - { date: "2026-10-02", text: "Primeiro commit" }
---

É o site do Argus, com cadastro, planos e pagamento. O navegador fala só com um gateway na mesma origem, que repassa as chamadas para funções no Supabase, e o banco é Postgres com regras de acesso por linha (RLS). Os pagamentos com Stripe e Pix passam por pedidos conciliados a cada hora. O site sai em português e inglês, e o idioma é escolhido pelo país de quem visita.
