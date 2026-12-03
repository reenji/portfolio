---
title: Argus platform
summary: Site in Portuguese and English, with accounts, plans and payments through Stripe and Pix.
year: 2026
order: 3
status: offline
cover: /projects/plataforma-argus/cover.webp
coverAlt: Home page of the Argus site, with the headline “IA que entende. E entra em ação.” and the pixel art mascot.
stack: [Astro, Supabase, Postgres, Deno, Stripe, Cloudflare Pages, GitHub Actions]
history:
  - { date: "2026-11-23", text: "Orders and payments with Stripe and Pix, reconciled automatically every hour" }
  - { date: "2026-10-26", text: "Site live in Portuguese and English, with accounts and plans" }
  - { date: "2026-10-02", text: "First commit" }
---

This was the Argus site, with sign-up, plans and payment. The browser only talked to a same-origin gateway that forwarded calls to functions on Supabase, and the database was Postgres with row-level security. Stripe and Pix payments went through orders that were reconciled every hour. The site shipped in Portuguese and English, with the language picked from the visitor's country. It is now offline.
