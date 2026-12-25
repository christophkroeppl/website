import { siteHost } from "../content/site"
import { hasAssetExtension } from "./extensions"

export const LINKS_HOST = `links.${siteHost}`

const SHARED_PREFIXES = ["/_astro/", "/_image/", "/fonts/", "/favicon"]
const SHARED_PATHS = new Set(["/api/contact", "/api/contact/"])

export type LinksHostPolicy =
  | { kind: "rewrite"; target: string }
  | { kind: "pass"; noindex: boolean }
  | { kind: "block" }

export function isLinksHost(hostname: string): boolean {
  return hostname === LINKS_HOST
}

export function linksHostPolicy(hostname: string, pathname: string): LinksHostPolicy {
  if (!isLinksHost(hostname)) return { kind: "pass", noindex: false }

  if (pathname === "/" || pathname === "/en" || pathname === "/en/") {
    return { kind: "rewrite", target: pathname === "/" ? "/links/" : "/en/links/" }
  }

  if (isLinksPath(pathname)) return { kind: "pass", noindex: true }
  if (SHARED_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
    return { kind: "pass", noindex: true }
  }
  if (SHARED_PATHS.has(pathname)) return { kind: "pass", noindex: true }
  if (pathname === "/robots.txt" || hasAssetExtension(pathname)) {
    return { kind: "pass", noindex: true }
  }

  return { kind: "block" }
}

function isLinksPath(pathname: string): boolean {
  return (
    pathname === "/links" ||
    pathname.startsWith("/links/") ||
    pathname === "/en/links" ||
    pathname.startsWith("/en/links/")
  )
}
