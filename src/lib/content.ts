import { getCollection, getEntry, type CollectionEntry, type CollectionKey } from "astro:content"
import { isLocale, type Locale } from "../i18n/locales"
import type { PageId } from "../i18n/routes"
import { useTranslations } from "../i18n/ui"

/** Collections with one Markdown file per locale, e.g. `cv/de.md`. */
type PageCollection = "home" | "contact" | "cv" | "privacy" | "links"
/** Collections with many ordered entries per locale, e.g. `skills/ai.de.md`. */
type ListCollection = "projects" | "experience" | "skills"

async function pageEntry<C extends PageCollection>(
  collection: C,
  lang: Locale,
): Promise<CollectionEntry<C>> {
  const entry = await getEntry(collection as CollectionKey, lang)
  if (!entry) throw new Error(`No ${collection} content for locale "${lang}"`)
  return entry as CollectionEntry<C>
}

async function listEntries<C extends ListCollection>(
  collection: C,
  lang: Locale,
): Promise<CollectionEntry<C>[]> {
  const entries: CollectionEntry<ListCollection>[] = await getCollection(collection)
  return entries
    .flatMap((entry) => {
      const [, id, locale] = /^(.+)\.([^.]+)$/.exec(entry.id) ?? []
      if (!id || !locale || !isLocale(locale)) {
        throw new Error(`Cannot derive locale from content id "${entry.id}"`)
      }
      return locale === lang ? [{ ...entry, id }] : []
    })
    .toSorted((a, b) => a.data.order - b.data.order) as CollectionEntry<C>[]
}

export const cvFor = (lang: Locale) => pageEntry("cv", lang)
export const homeFor = (lang: Locale) => pageEntry("home", lang)
export const contactFor = (lang: Locale) => pageEntry("contact", lang)
export const linksFor = (lang: Locale) => pageEntry("links", lang)
export const privacyFor = (lang: Locale) => pageEntry("privacy", lang)

export const rolesFor = (lang: Locale) => listEntries("experience", lang)
export const skillsFor = (lang: Locale) => listEntries("skills", lang)

export async function projectsFor(lang: Locale) {
  const entries = await listEntries("projects", lang)
  return entries.map((entry) => ({ ...entry, data: { ...entry.data, id: entry.id } }))
}

export async function descriptionFor(lang: Locale, page: PageId): Promise<string> {
  if (page === "projects") return useTranslations(lang)("projects.description")
  return (await pageEntry(page, lang)).data.description
}

export async function descriptionsFor(lang: Locale): Promise<Record<PageId, string>> {
  const [home, contact, cv, projects, privacy] = await Promise.all([
    descriptionFor(lang, "home"),
    descriptionFor(lang, "contact"),
    descriptionFor(lang, "cv"),
    descriptionFor(lang, "projects"),
    descriptionFor(lang, "privacy"),
  ])

  return { home, contact, cv, projects, privacy }
}

export function pickById<T extends { id: string }>(items: T[], ids: string[], source: string): T[] {
  const byId = new Map(items.map((item) => [item.id, item]))
  return ids.map((id) => {
    const item = byId.get(id)
    if (!item) throw new Error(`${source} references unknown id "${id}"`)
    return item
  })
}
