---
order: 4
name: kroeppl.ch
tagline: "Astro on edge server – fully SEO & AEO optimized."
summary: "Prerendered site on a Cloudflare Worker, built with the cf CLI; formatting, checks and tests run through vite-plus. de/en Zod collections feed routes, JSON-LD, Markdown mirrors and llms.txt. Integrations generate social cards and reveal outlines and fetch other projects' diagrams from pinned commit SHAs. The postal address is not in the page source and loads as an outline graphic only after a click; the contact form verifies Turnstile before sending to Telegram."
stack:
  - Astro
  - TypeScript
  - Cloudflare Workers
  - Tailwind CSS
  - Markdown + Zod
  - cf cli & vite+
status: Public
license: MIT
links:
  - label: GitHub
    href: https://github.com/christophkroeppl/website
  - label: Website
    href: https://kroeppl.ch
highlights:
  - Built on vite-plus tooling and deployed as prerendered pages on a Cloudflare Worker via the new cf CLI.
  - Bilingual Zod collections feed routes, JSON-LD graphs, full-text llms.txt, and markdown mirrors scoring 100% on Lighthouse.
  - Integrations bake social cards and reveal outlines during build and fetch other projects' diagrams from pinned commit SHAs.
  - The postal address loads as a graphic only after a click, and contact forms verify Turnstile before alerting Telegram.
---

The site is prerendered and served by a Cloudflare Worker, built and deployed with cf; formatting, checks and tests run through vite-plus. Content is structured in de/en Zod collections, and other projects' images and diagrams come from pinned commits at build time rather than a runtime fetch.

SEO output such as JSON-LD, Markdown and llms.txt is generated from the same collections, canonical URLs and the sitemap from the route table. Contact details are deliberately hard to crawl: the postal address is not in the page source and loads as an outline graphic only after a click, and the form checks Turnstile before sending to Telegram.
