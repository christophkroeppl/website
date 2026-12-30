import { mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { embedDiagram, readMedia } from "../integrations/project-media"

const source = `<!DOCTYPE html>
<html data-embed="true">
<head><style>.diagram-nav { display: flex; }</style></head>
<body>
  <div class="container">
    <div class="diagram-container">
      <svg viewBox="0 0 100 50"></svg>
      <div class="diagram-nav">
        <button id="btn-route-probe"></button>
        <button data-view="out"></button>
        <button data-view="reset"><span data-view-percent>100%</span></button>
        <button data-view="in"></button>
      </div>
    </div>
  </div>
</body>
</html>`

const tokens = {
  base100: "#fff",
  base200: "#eee",
  base300: "#ddd",
  baseContent: "#111",
  primary: "#00f",
  secondary: "#0f0",
  accent: "#f0f",
  warning: "#fa0",
  error: "#f00",
  mix: (value: string, percent: number) => `color-mix(in oklab, ${value} ${percent}%, transparent)`,
}

describe("embedDiagram", () => {
  it("keeps the zoom stepper and adds a pinch handler exactly once", () => {
    const result = embedDiagram(source, tokens)

    expect(result.match(/id="project-media-embed"/g)).toHaveLength(1)
    expect(result.match(/id="project-media-embed-viewer"/g)).toHaveLength(1)
    expect(result).toContain(
      'html[data-embed="true"] .diagram-nav { display: inline-flex !important; }',
    )
    expect(result).toMatch(/html\[data-embed="true"\] \.diagram-nav > button:not\(\[data-view\]\)/)
    expect(result).toContain("touch-action: none !important")
    expect(result).toContain("pointerdown'")
    expect(result).toContain("zoomIn()")

    expect(embedDiagram(result, tokens)).toBe(result)
  })
})

describe("readMedia", () => {
  const upstream = { repo: "owner/project", rev: "0123abc" }
  let root: string

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), "project-media-"))
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    rmSync(root, { recursive: true, force: true })
  })

  it("fetches the pinned revision once and then reads the cache", async () => {
    const fetchMock = vi.fn(async () => new Response("upstream"))
    vi.stubGlobal("fetch", fetchMock)

    expect((await readMedia(root, "docs/a.html", upstream)).toString()).toBe("upstream")
    expect((await readMedia(root, "docs/a.html", upstream)).toString()).toBe("upstream")
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock).toHaveBeenCalledWith(
      "https://raw.githubusercontent.com/owner/project/0123abc/docs/a.html",
      expect.anything(),
    )

    await readMedia(root, "docs/a.html", { ...upstream, rev: "4567def" })
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it.each([
    ["an HTTP error", () => new Response("missing", { status: 404 })],
    ["an empty file", () => new Response("")],
  ])("rejects %s without caching it", async (_name, respond) => {
    vi.stubGlobal("fetch", async () => respond())
    await expect(readMedia(root, "docs/a.html", upstream)).rejects.toThrow(
      "Failed project media owner/project/docs/a.html@0123abc",
    )

    vi.stubGlobal("fetch", async () => new Response("recovered"))
    expect((await readMedia(root, "docs/a.html", upstream)).toString()).toBe("recovered")
  })

  it("reads this repository's own file from the working tree", async () => {
    writeFileSync(join(root, "local.html"), "local")
    expect((await readMedia(root, "local.html", "working tree")).toString()).toBe("local")
  })
})
