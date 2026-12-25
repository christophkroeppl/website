import type { APIRoute } from "astro"
import { locales } from "../i18n/locales"
import { pageIds } from "../i18n/routes"
import { pageMarkdown } from "../lib/markdown"
import { machineResponse, notFound } from "../lib/responses"
import { tokenCount } from "../lib/text"
import { canonicalFor, markdownPath } from "../lib/urls"

export const prerender = false

const byPath = new Map(
  locales.flatMap((lang) =>
    pageIds.map((page) => [markdownPath(lang, page), { lang, page }] as const),
  ),
)

export const GET: APIRoute = async ({ params }) => {
  const entry = byPath.get(`/${params.slug}.md`)
  if (!entry) return notFound()

  const markdown = await pageMarkdown(entry.lang, entry.page)
  return machineResponse(markdown, "text/markdown", {
    "x-robots-tag": "noindex, follow",
    link: `<${canonicalFor(entry.page, entry.lang)}>; rel="canonical"`,
    "x-markdown-tokens": String(tokenCount(markdown)),
  })
}
