import Bitcoin from "../icons/bitcoin.svg"
import BitcrInverse from "../icons/bitcr-inverse.svg"
import Bitcr from "../icons/bitcr.svg"
import Facebook from "../icons/facebook.svg"
import FreeCitiesFoundation from "../icons/free-cities-foundation.svg"
import GitHub from "../icons/github.svg"
import Instagram from "../icons/instagram.svg"
import LinkedIn from "../icons/linkedin.svg"
import Website from "../icons/website.svg"
import X from "../icons/x.svg"
import type { Link } from "../links/types"

export const primaryLinks: Link[] = [
  {
    slug: "linkedin",
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/christoph-kroeppl/",
    icon: LinkedIn,
  },
  {
    slug: "instagram",
    label: "Instagram",
    href: "https://www.instagram.com/christoph.kroeppl/",
    icon: Instagram,
  },
  {
    slug: "facebook",
    label: "Facebook",
    href: "https://www.facebook.com/christoph.kroeppl/",
    icon: Facebook,
  },
  { slug: "x", label: "Twitter", href: "https://x.com/christophkrppl/", icon: X },
  { slug: "github", label: "GitHub", href: "https://github.com/christophkroeppl/", icon: GitHub },
  {
    slug: "ambassador",
    label: "Ambassador",
    href: "https://free-cities.org/people/christoph-kroppl/",
    icon: FreeCitiesFoundation,
  },
  { slug: "website", label: "Website", href: "https://kroeppl.ch/", icon: Website },
]

export const moreLinks: Link[] = [
  {
    slug: "free-cities-foundation",
    label: "Free Cities Foundation",
    href: "https://free-cities.org/",
    icon: FreeCitiesFoundation,
  },
  {
    slug: "bitcoin-whitepaper",
    label: "Bitcoin — Whitepaper",
    href: "https://bitcoin.org/en/bitcoin-paper",
    icon: Bitcoin,
  },
  { slug: "bitcredit", label: "BitCredit", href: "https://www.bitcr.org/", icon: Bitcr },
  {
    slug: "bcr-use-cases",
    label: "BCR — Use Cases",
    href: "https://www.bit.cr/",
    icon: BitcrInverse,
  },
]

export const links: Link[] = [...primaryLinks, ...moreLinks]
