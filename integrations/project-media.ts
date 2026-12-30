import crypto from "node:crypto"
import fs from "node:fs"
import path from "node:path"
import type { AstroIntegration } from "astro"
import { mediaFor, type Upstream } from "../src/content/project-media"
import { buildContext, emitGenerated } from "./build"
import { resolveTheme, type ResolvedTheme } from "./theme"

const CACHE_DIR = ".cache/project-media"
const PROJECTS_DIR = "src/content/pages/projects"

export async function readMedia(root: string, file: string, upstream: Upstream): Promise<Buffer> {
  if (upstream === "working tree") return fs.promises.readFile(path.join(root, file))

  const { repo, rev } = upstream
  const key = crypto.createHash("sha256").update(`${repo}:${rev}:${file}`).digest("hex")
  const cached = path.join(CACHE_DIR, `${key}${path.extname(file)}`)
  if (fs.existsSync(path.join(root, cached))) return fs.promises.readFile(path.join(root, cached))

  try {
    const response = await fetch(`https://raw.githubusercontent.com/${repo}/${rev}/${file}`, {
      signal: AbortSignal.timeout(15000),
      headers: { "user-agent": "website-build" },
    })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)

    const buffer = Buffer.from(await response.arrayBuffer())
    if (buffer.length === 0) throw new Error("empty response")

    emitGenerated(root, cached, buffer)
    return buffer
  } catch (error) {
    throw new Error(`Failed project media ${repo}/${file}@${rev}`, { cause: error })
  }
}

const STYLE_ID = "project-media-embed"
const SCRIPT_ID = "project-media-embed-viewer"

function buildThemeCss(theme: ResolvedTheme): string {
  const category = (name: string, value: string, percent = 16) => `
      --${name}-fill: ${theme.mix(value, percent)} !important;
      --${name}-stroke: ${value} !important;`

  return `
    html[data-theme] {
      color-scheme: light;
      --bg: ${theme.base100} !important;
      --grid: ${theme.base200} !important;
      --canvas-dot: ${theme.mix(theme.baseContent, 14)} !important;
      --text: ${theme.baseContent} !important;
      --text-muted: ${theme.mix(theme.baseContent, 70)} !important;
      --text-dim: ${theme.mix(theme.baseContent, 45)} !important;
      --text-faint: ${theme.mix(theme.baseContent, 35)} !important;
      --panel: ${theme.mix(theme.base100, 76)} !important;
      --panel-border: ${theme.base300} !important;
      --lane-fill: ${theme.mix(theme.base200, 72)} !important;
      --lane-stroke: ${theme.base300} !important;
      --arrow: ${theme.mix(theme.baseContent, 50)} !important;
      --arrow-emphasis: ${theme.primary} !important;
      --mask: ${theme.base100} !important;
${category("frontend", theme.accent)}
${category("backend", theme.primary)}
${category("database", theme.secondary)}
${category("cloud", theme.warning)}
${category("security", theme.error, 14)}
${category("messagebus", theme.secondary, 14)}
${category("external", theme.baseContent)}
    }`
}

export function embedDiagram(html: string, theme: ResolvedTheme): string {
  if (!html.includes('class="diagram-container"')) {
    throw new Error("Archify output is missing .diagram-container")
  }

  const clean = html
    .replace(new RegExp(`<style id="${STYLE_ID}">[\\s\\S]*?</style>\\s*`, "g"), "")
    .replace(new RegExp(`<script id="${SCRIPT_ID}">[\\s\\S]*?</script>\\s*`, "g"), "")

  const style = `<style id="${STYLE_ID}">
    html, body { width: 100%; height: 100%; margin: 0; padding: 0; overflow: hidden; background: transparent; }
${buildThemeCss(theme)}
    body > *:not(.container) { display: none !important; }
    .container { width: 100% !important; height: 100% !important; max-width: none !important; margin: 0 !important; padding: 0 !important; border: 0 !important; }
    .container > *:not(.diagram-container) { display: none !important; }
    .diagram-container { width: 100% !important; height: 100% !important; margin: 0 !important; padding: 0 !important; border: 0 !important; touch-action: none !important; }
    .diagram-container > svg { display: block; width: 100% !important; height: 100% !important; min-width: 0 !important; }
    html[data-embed="true"] .diagram-nav { display: inline-flex !important; }
    html[data-embed="true"] .diagram-nav > button:not([data-view]) { display: none !important; }
    @media (max-width: 639px) {
      html[data-embed="true"] .diagram-container { padding: 0 0 3.75rem !important; }
    }
  </style>`

  const script = `<script id="${SCRIPT_ID}">
    (function () {
      if (window.__projectMediaViewer) return
      window.__projectMediaViewer = true

      var attempts = 0
      var container
      var active = new Map()
      var startDistance = 0
      var startScale = 1

      function clamp(scale) {
        return Math.max(1, Math.min(3, Math.round(scale * 4) / 4))
      }

      function applyScale(scale) {
        var view = window.Archify.view
        var target = clamp(scale)
        while (view.state().scale < target) view.zoomIn()
        while (view.state().scale > target) view.zoomOut()
      }

      function distance() {
        var points = Array.from(active.values())
        if (points.length < 2) return 0
        return Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y)
      }

      function inDiagram(event) {
        return container && event.target instanceof Element && container.contains(event.target)
      }

      function onDown(event) {
        if (event.pointerType !== 'touch' || !inDiagram(event)) return
        active.set(event.pointerId, { x: event.clientX, y: event.clientY })
        if (active.size === 2) {
          startDistance = Math.max(distance(), 1)
          startScale = window.Archify.view.state().scale
        }
        if (active.size >= 2) {
          event.preventDefault()
          event.stopPropagation()
        }
      }

      function onMove(event) {
        if (!active.has(event.pointerId)) return
        active.set(event.pointerId, { x: event.clientX, y: event.clientY })
        if (active.size < 2) return
        event.preventDefault()
        event.stopPropagation()
        if (startDistance > 0) applyScale(startScale * distance() / startDistance)
      }

      function onEnd(event) {
        if (!active.delete(event.pointerId)) return
        if (active.size >= 2) {
          event.preventDefault()
          event.stopPropagation()
          return
        }
        startDistance = 0
      }

      function installPinch() {
        window.addEventListener('pointerdown', onDown, true)
        window.addEventListener('pointermove', onMove, true)
        window.addEventListener('pointerup', onEnd, true)
        window.addEventListener('pointercancel', onEnd, true)
        window.addEventListener('lostpointercapture', onEnd, true)
      }

      function init() {
        var view = window.Archify && window.Archify.view
        if (!view || typeof view.zoomIn !== 'function') {
          if (attempts++ < 60) requestAnimationFrame(init)
          return
        }
        container = document.querySelector('.diagram-container')
        if (!container) return
        if (window.matchMedia('(max-width: 639px)').matches && view.state().scale === 1) {
          for (var i = 0; i < 4; i++) view.zoomIn()
        }
        installPinch()
      }

      init()
    })()
  </script>`

  const withStyle = clean.includes("</head>")
    ? clean.replace("</head>", `${style}</head>`)
    : `${style}${clean}`

  return withStyle.includes("</body>")
    ? withStyle.replace("</body>", `${script}</body>`)
    : `${withStyle}${script}`
}

export function projectMedia(): AstroIntegration {
  return {
    name: "project-media",
    hooks: {
      "astro:config:setup": async ({ command, config, logger }) => {
        if (command === "sync") return

        const { root } = buildContext(config.root, command)
        const theme = resolveTheme(root)
        const pages = fs.readdirSync(path.join(root, PROJECTS_DIR))
        const projectIds = new Set(pages.map((page) => page.replace(/\..*$/, "")))

        await Promise.all(
          [...projectIds].flatMap((id) => {
            const media = mediaFor(id)
            const files = media.kind === "html" ? [media.src] : [media.before, media.after]
            return files.map(async (file) => {
              const source = await readMedia(root, file.path, media.upstream)
              const body = file.url.endsWith(".html")
                ? embedDiagram(source.toString("utf8"), theme)
                : source
              emitGenerated(root, path.join("public", file.url), body)
              logger.info(`${file.path} -> ${file.url}`)
            })
          }),
        )
      },
    },
  }
}
