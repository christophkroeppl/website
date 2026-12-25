import { siteUrl } from "../content/site"
import { defaultLocale, localePrefix, locales, type Locale } from "../i18n/locales"
import { pathFor, type PageId } from "../i18n/routes"
import { inLanguage } from "./seo"

export function absoluteUrl(path: string): string {
  return new URL(path, siteUrl).href
}

export function canonicalFor(page: PageId, lang: Locale): string {
  return absoluteUrl(pathFor(page, lang))
}

/** hreflang alternates for a page, including `x-default`. */
export function pageAlternates(page: PageId): { hreflang: string; href: string }[] {
  return [
    ...locales.map((lang) => ({ hreflang: inLanguage(lang), href: canonicalFor(page, lang) })),
    { hreflang: "x-default", href: canonicalFor(page, defaultLocale) },
  ]
}

export function markdownPath(lang: Locale, page: PageId): string {
  if (page === "home") return `${localePrefix(lang)}/index.md`
  return `${pathFor(page, lang).replace(/\/$/, "")}.md`
}
