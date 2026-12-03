---
title: Portfolio
summary: This site, in Portuguese and English, designed as a Victorian printed sheet. The eye at the top is drawn from its own Git history.
year: 2026
order: 2
status: live
cover: /projects/portfolio/cover.webp
coverAlt: Home page of the portfolio on parchment, with the name reenji in italic letters between gilt rules and ornaments.
stack: [Astro, TypeScript, Cloudflare Pages, Playwright, Docker]
links:
  - label: Code on GitHub
    href: https://github.com/reenji/portfolio
history:
  - { date: "2026-12-03", text: "Victorian redesign: parchment, ornaments and the iris as a medallion" }
  - { date: "2026-11-28", text: "Interactive terminal, opening and dotted face" }
  - { date: "2026-11-27", text: "First commit" }
---

The site picks its language from the visitor's country and loads nothing from another server. Fonts, images and scripts come from the site itself, and its security policy (CSP) forbids inline code. The eye at the top is drawn at build time from this repository's Git history, one stroke per changed file. Every page goes through HTML and browser tests before it goes live.
