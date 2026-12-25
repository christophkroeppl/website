const LINK_KEY = /^LINK_(\d{2})_(.+)$/
const DIRECT_PROTOCOL = /^(?:mailto|tel):/i

export type LinkEnv = Readonly<Record<string, string | undefined>>

export type LinkSource = {
  key: string
  order: number
  href: string
  slug: string
  label?: string
  icon?: string
}

export function parseLinkSources(env: LinkEnv): LinkSource[] {
  return Object.entries(env).flatMap(([key, raw]) => {
    if (/_(?:LABEL|ICON)$/.test(key)) return []

    const [, order, platform] = LINK_KEY.exec(key) ?? []
    const value = raw?.trim()
    if (!platform || !value) return []

    const label = env[`${key}_LABEL`]?.trim()
    const icon = env[`${key}_ICON`]?.trim()

    return [
      {
        key,
        order: Number(order),
        href: parseHref(key, value),
        slug: platform.toLowerCase().replace(/_/g, "-"),
        ...(label ? { label } : {}),
        ...(icon ? { icon } : {}),
      },
    ]
  })
}

export function parseHref(key: string, value: string): string {
  if (DIRECT_PROTOCOL.test(value)) {
    const [, target] = /^[a-z]+:(.*)$/i.exec(value) ?? []
    if (!target?.trim()) throw new Error(`${key}: missing destination in "${value}"`)
    return value
  }

  let url: URL
  try {
    url = new URL(value)
  } catch {
    throw new Error(`${key}: "${value}" is not an absolute URL`)
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error(`${key}: "${value}" must use http, https, mailto or tel`)
  }

  return url.href
}

export function humanize(value: string): string {
  return value
    .toLowerCase()
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ")
}
