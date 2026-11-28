---
title: Argus platform
summary: Site in Portuguese and English, with accounts, plans and payments through Stripe and Pix.
year: 2026
order: 2
status: live
cover: /projects/plataforma-argus/cover.webp
coverAlt: Home page of the Argus site, with the headline “IA que entende. E entra em ação.” and the pixel art mascot.
stack: [Astro, Supabase, Postgres, Deno, Stripe, Cloudflare Pages, GitHub Actions]
links:
  - label: Live site
    href: https://argusdev.pages.dev
history:
  - { date: "2026-11-23", text: "Orders and payments with Stripe and Pix, reconciled automatically every hour" }
  - { date: "2026-10-26", text: "Site live in Portuguese and English, with accounts and plans" }
  - { date: "2026-10-02", text: "First commit" }
---

This is the Argus site, with sign-up, plans and payment. The browser only talks to a same-origin gateway that forwards calls to functions on Supabase, and the database is Postgres with row-level security. Stripe and Pix payments go through orders that are reconciled every hour. The site ships in Portuguese and English, and the language is picked from the visitor's country.
