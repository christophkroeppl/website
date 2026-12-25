import { describe, expect, it } from "vitest"
import { NO_STORE, withHtmlHeaders } from "../src/lib/responses"

const html = (status = 200) =>
  new Response("<html></html>", {
    status,
    headers: { "content-type": "text/html; charset=utf-8" },
  })

describe("withHtmlHeaders", () => {
  it("applies cache and noindex in one pass", () => {
    const response = withHtmlHeaders(html(), { noindex: true })
    expect(response.headers.get("cache-control")).toContain("s-maxage=3600")
    expect(response.headers.get("x-robots-tag")).toBe("noindex")
  })

  it("never lets a shared cache keep an error page", () => {
    for (const status of [404, 500]) {
      const response = withHtmlHeaders(html(status), { noindex: false })
      expect(response.status).toBe(status)
      expect(response.headers.get("cache-control")).toBe(NO_STORE)
    }
  })

  it("leaves non-html responses untouched", () => {
    const response = new Response("{}", { headers: { "content-type": "application/json" } })
    expect(withHtmlHeaders(response, { noindex: true })).toBe(response)
  })
})
