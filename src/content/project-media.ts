import type { Locale } from "../i18n/locales"

export type Upstream = { repo: string; rev: string } | "working tree"

export type MediaFile = { url: string; path: string }

export type ProjectMedia = {
  upstream: Upstream
  aspect: string
  caption: Record<Locale, string>
} & (
  | { kind: "html"; src: MediaFile }
  | {
      kind: "compare"
      before: MediaFile & { label: string }
      after: MediaFile & { label: string }
      orientation: "horizontal" | "vertical"
    }
)

const projectMedia: Record<string, ProjectMedia> = {
  "bases-mcp": {
    kind: "html",
    upstream: {
      repo: "christophkroeppl/bases-mcp",
      rev: "3442b72bcc5c5512de6e558b3622a9e0fa31f4d5",
    },
    src: { url: "/generated/projects/bases-mcp.html", path: "docs/architecture.html" },
    aspect: "1435 / 700",
    caption: { de: "Architektur von bases-mcp", en: "bases-mcp architecture" },
  },
  guarden: {
    kind: "html",
    upstream: {
      repo: "christophkroeppl/guarden",
      rev: "ff49d0c3d89fa5b0437c2803dec3ee7e66b5a82a",
    },
    src: { url: "/generated/projects/guarden.html", path: "docs/architecture.html" },
    aspect: "1210 / 1004",
    caption: { de: "Architektur von guarden", en: "guarden architecture" },
  },
  "kroeppl-ch": {
    kind: "html",
    upstream: "working tree",
    src: { url: "/generated/projects/kroeppl-ch.html", path: "docs/architecture.html" },
    aspect: "1160 / 972",
    caption: { de: "Architektur von kroeppl.ch", en: "kroeppl.ch architecture" },
  },
  "oc-go-usage-display": {
    kind: "compare",
    upstream: {
      repo: "christophkroeppl/oc-go-usage-display",
      rev: "8bab88e3183c9941f3f9b34e9ce07ed78d21c046",
    },
    before: {
      url: "/generated/projects/oc-go/opencode.webp",
      path: "docs/compare/opencode.webp",
      label: "OpenCode",
    },
    after: {
      url: "/generated/projects/oc-go/kilo.webp",
      path: "docs/compare/kilo.webp",
      label: "Kilo",
    },
    aspect: "16/10",
    orientation: "vertical",
    caption: {
      de: "OpenCode und Kilo im Vergleich: dasselbe Plugin, zwei Hosts.",
      en: "OpenCode and Kilo compared: the same plugin, two hosts.",
    },
  },
}

export function mediaFor(projectId: string): ProjectMedia {
  const media = projectMedia[projectId]
  if (!media) throw new Error(`No entry for project "${projectId}" in src/content/project-media.ts`)
  return media
}
