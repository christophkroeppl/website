---
order: 4
name: kroeppl.ch
tagline: "Astro auf Edge-Server – optimiert für SEO & AEO."
summary: "Vorgerenderte Site auf einem Cloudflare Worker, gebaut mit dem cf-CLI; Formatierung, Checks und Tests laufen über vite-plus. de/en-Zod-Collections speisen Routen, JSON-LD, Markdown-Spiegel und llms.txt. Integrationen erzeugen Social-Cards und Konturen und holen Diagramme anderer Projekte aus gepinnten Commit-SHAs. Die Postanschrift steht nicht im Seitenquelltext und wird erst auf Klick als Kontur-Grafik geladen; das Kontaktformular prüft Turnstile vor dem Versand an Telegram."
stack:
  - Astro
  - TypeScript
  - Cloudflare Workers
  - Tailwind CSS
  - Markdown + Zod
  - cf cli & vite+
status: Öffentlich
license: MIT
links:
  - label: GitHub
    href: https://github.com/christophkroeppl/website
  - label: Website
    href: https://kroeppl.ch
highlights:
  - Deployment über Cloudflares neues cf-CLI, während vite-plus Formatierung, Tests und Linting vereinheitlicht.
  - Zweisprachige Zod-Kollektionen versorgen Routen, JSON-LD-Graphen, llms.txt und Markdown-Spiegel mit makellosem 100%-Lighthouse-Score.
  - Integrations erzeugen beim Build Social-Cards und Konturen und holen Architekturdiagramme anderer Projekte aus gepinnten Commit-SHAs.
  - Die Postanschrift lädt erst auf Klick als Grafik, während Kontaktformulare nach Turnstile-Prüfung an Telegram senden.
---

Die Site ist vorgerendert und läuft auf einem Cloudflare Worker, gebaut und deployt mit cf; Formatierung, Checks und Tests laufen über vite-plus. Inhalte sind in de/en-Zod-Collections strukturiert, Bilder und Diagramme anderer Projekte werden zur Buildzeit aus gepinnten Commits geholt statt zur Laufzeit.

SEO-Ausgaben wie JSON-LD, Markdown und llms.txt kommen aus denselben Collections, kanonische URLs und Sitemap aus der Routentabelle. Kontaktdaten sind bewusst schwer crawlbar: Die Postanschrift steht nicht im Seitenquelltext und wird erst auf Klick als Kontur-Grafik geladen, und das Formular prüft Turnstile, bevor es an Telegram sendet.
