import { describe, expect, it } from "vitest"
import { robotsTxt, sitemapXml } from "../src/lib/crawl"
import { defaultLocale, locales } from "../src/i18n/locales"
import { pagePaths, type PageId } from "../src/i18n/routes"
import { siteHost, siteUrl } from "../src/content/site"
import { inLanguage } from "../src/lib/seo"

const ids = Object.keys(pagePaths) as PageId[]

describe("robotsTxt", () => {
  it("allows crawling, blocks the api and points at the sitemap", () => {
    const body = robotsTxt()

    expect(body).toContain("User-agent: *")
    expect(body).toContain("Content-Signal: search=yes, ai-input=yes, ai-train=no")
    expect(body).toContain("Allow: /")
    expect(body).toContain("Disallow: /api/")
    expect(body).toContain(`Sitemap: ${siteUrl}/sitemap.xml`)
  })
})

describe("sitemapXml", () => {
  const entries = sitemapXml()
    .split("<url>")
    .slice(1)
    .map((url) => ({
      loc: /<loc>([^<]+)<\/loc>/.exec(url)?.[1],
      alternates: Object.fromEntries(
        [...url.matchAll(/hreflang="([^"]+)" href="([^"]+)"/g)].map(([, lang, href]) => [
          lang,
          href,
        ]),
      ),
    }))

  it("lists every localized page exactly once", () => {
    const locations = entries.map((entry) => entry.loc)

    expect(locations).toHaveLength(ids.length * locales.length)
    expect(new Set(locations).size).toBe(locations.length)

    for (const page of ids) {
      for (const lang of locales) {
        expect(locations).toContain(`${siteUrl}${pagePaths[page][lang]}`)
      }
    }
  })

  it("points every alternate at the right url", () => {
    for (const page of ids) {
      const expected = {
        ...Object.fromEntries(
          locales.map((lang) => [inLanguage(lang), `${siteUrl}${pagePaths[page][lang]}`]),
        ),
        "x-default": `${siteUrl}${pagePaths[page][defaultLocale]}`,
      }

      for (const lang of locales) {
        const loc = `${siteUrl}${pagePaths[page][lang]}`
        expect(entries.find((entry) => entry.loc === loc)?.alternates, page).toEqual(expected)
      }
    }
  })

  it("never lists the links subdomain or error pages", () => {
    const body = sitemapXml()

    expect(body).not.toContain(`links.${siteHost}`)
    expect(body).not.toContain("/404")
  })
})
