import type { APIRoute } from "astro"
import { revealOutlines, type GeneratedReveal } from "../../../generated/reveals"
import { isLocale } from "../../../i18n/locales"

export const prerender = false

const CACHE = "public, max-age=3600"
const NO_STORE = "no-store"

function respond(status: number, body?: unknown, cache = NO_STORE) {
  return new Response(body === undefined ? null : JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": cache,
    },
  })
}

export const GET: APIRoute = ({ url, params }) => {
  const id = params.id
  const lang = url.searchParams.get("lang")
  const part = url.searchParams.get("part")

  if (!lang || !isLocale(lang)) {
    return respond(400)
  }
  if (part && part !== "label" && part !== "lines") {
    return respond(400)
  }

  const entry = (revealOutlines as Record<string, GeneratedReveal | undefined>)[id ?? ""]
  if (!entry) return respond(404)

  const lines = entry.lines[lang]
  if (part !== "label" && (!lines || lines.length === 0)) {
    return respond(404)
  }

  if (part === "label") {
    return respond(200, { viewBox: entry.viewBox, label: entry.labels[lang] }, CACHE)
  }

  return respond(200, { viewBox: entry.viewBox, lines }, CACHE)
}
