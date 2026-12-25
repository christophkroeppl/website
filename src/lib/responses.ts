const HTML_CACHE = "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400"
export const MACHINE_CACHE = "public, max-age=3600"
export const NO_STORE = "no-store"

/** Cacheable response for robots.txt, the sitemap, llms.txt and the Markdown twins. */
export function machineResponse(
  body: string,
  type: "text/plain" | "text/markdown" | "application/xml",
  headers: Record<string, string> = {},
): Response {
  return new Response(body, {
    headers: {
      "content-type": `${type}; charset=utf-8`,
      "cache-control": MACHINE_CACHE,
      ...headers,
    },
  })
}

export function notFound(): Response {
  return new Response("Not Found", {
    status: 404,
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": NO_STORE,
      "x-robots-tag": "noindex",
    },
  })
}

/** Sets cache and robots headers on HTML; error pages must never end up in a shared cache. */
export function withHtmlHeaders(response: Response, { noindex }: { noindex: boolean }): Response {
  if (!response.headers.get("content-type")?.includes("text/html")) return response

  const result = new Response(response.body, response)
  result.headers.set("cache-control", response.ok ? HTML_CACHE : NO_STORE)
  if (noindex) result.headers.set("x-robots-tag", "noindex")
  return result
}
