import type { SvgComponent } from "astro/types"

export type Link = {
  slug: string
  label: string
  href: string
  icon: SvgComponent
}
