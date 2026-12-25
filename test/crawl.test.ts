import { describe, expect, it } from "vitest"
import { robotsTxt, sitemapXml } from "../src/lib/crawl"
import { LINKS_HOST } from "../src/links/host"
import { defaultLocale, locales } from "../src/i18n/locales"
import { pagePaths, type PageId } from "../src/i18n/routes"
import { siteUrl } from "../src/content/site"
import { inLanguage } from "../src/lib/seo"
import { GET as robots } from "../src/pages/robots.txt"
import { GET as sitemap } from "../src/pages/sitemap.xml"

const ids = Object.keys(pagePaths) as PageId[]

type Context = Parameters<typeof robots>[0]

function context(url: string): Context {
  return { site: new URL(siteUrl), url: new URL(url) } as Context
}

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

describe("robots endpoint", () => {
  it("serves plain text with caching", async () => {
    const response = await robots(context(`${siteUrl}/robots.txt`))

    expect(response.status).toBe(200)
    expect(response.headers.get("content-type")).toBe("text/plain; charset=utf-8")
    expect(response.headers.get("cache-control")).toBe("public, max-age=3600")
    expect(await response.text()).toBe(robotsTxt())
  })

  it("serves the same body on the links host so noindex stays visible", async () => {
    const response = await robots(context(`https://${LINKS_HOST}/robots.txt`))

    expect(await response.text()).toBe(robotsTxt())
  })

  it("keeps the robots body independent of the request site", async () => {
    const a = await robots(context("https://example.com/robots.txt"))
    const b = await robots(context("https://other.example/robots.txt"))
    expect(await a.text()).toBe(await b.text())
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

    expect(body).not.toContain(LINKS_HOST)
    expect(body).not.toContain("/404")
  })
})

describe("sitemap endpoint", () => {
  it("serves xml with caching", async () => {
    const response = await sitemap(context(`${siteUrl}/sitemap.xml`))

    expect(response.status).toBe(200)
    expect(response.headers.get("content-type")).toBe("application/xml; charset=utf-8")
    expect(response.headers.get("cache-control")).toBe("public, max-age=3600")
  })
})
