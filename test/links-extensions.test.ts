import { describe, expect, it } from "vitest"
import { hasAssetExtension } from "../src/links/extensions"

describe("link path extensions", () => {
  it("shares asset detection with the links host", () => {
    expect(hasAssetExtension("/_astro/BaseLayout.css")).toBe(true)
    expect(hasAssetExtension("/llms.txt")).toBe(false)
    expect(hasAssetExtension("/projekte.md")).toBe(false)
  })
})
