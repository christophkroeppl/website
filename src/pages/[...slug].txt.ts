import type { APIRoute } from "astro"
import { localePrefix, locales } from "../i18n/locales"
import { descriptionsFor } from "../lib/content"
import { llmsFull, llmsIndex } from "../lib/llms"
import { machineResponse, notFound } from "../lib/responses"
import { otherLocale } from "../lib/seo"

export const prerender = false

export const GET: APIRoute = async ({ params }) => {
  const path = `/${params.slug}.txt`
  const lang = locales.find((locale) => path.startsWith(`${localePrefix(locale)}/llms`))

  if (lang && path === `${localePrefix(lang)}/llms-full.txt`) {
    // Repeats every page, so keep it out of search results like the Markdown twins.
    return machineResponse(await llmsFull(lang), "text/plain", {
      "x-robots-tag": "noindex, follow",
    })
  }

  if (lang && path === `${localePrefix(lang)}/llms.txt`) {
    const [own, other] = await Promise.all([
      descriptionsFor(lang),
      descriptionsFor(otherLocale(lang)),
    ])
    return machineResponse(llmsIndex(lang, own, other), "text/plain")
  }

  return notFound()
}
