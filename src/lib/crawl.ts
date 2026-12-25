import { locales } from "../i18n/locales"
import { pageIds } from "../i18n/routes"
import { absoluteUrl, canonicalFor, pageAlternates } from "./urls"

export function robotsTxt(): string {
  return `User-agent: *
Content-Signal: search=yes, ai-input=yes, ai-train=no
Allow: /
Disallow: /api/

Sitemap: ${absoluteUrl("/sitemap.xml")}
`
}

// Hand-written because @astrojs/sitemap only sees prerendered routes. URLs come from
// the static route table, so they never contain characters that need XML escaping.
export function sitemapXml(): string {
  const urls = pageIds.flatMap((page) => {
    const alternates = pageAlternates(page)
      .map(
        ({ hreflang, href }) =>
          `    <xhtml:link rel="alternate" hreflang="${hreflang}" href="${href}" />\n`,
      )
      .join("")

    return locales.map(
      (lang) => `  <url>\n    <loc>${canonicalFor(page, lang)}</loc>\n${alternates}  </url>\n`,
    )
  })

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join("")}</urlset>
`
}
