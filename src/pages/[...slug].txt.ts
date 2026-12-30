import type { APIRoute, GetStaticPaths, InferGetStaticPropsType } from "astro"
import { localePrefix, locales, type Locale } from "../i18n/locales"
import { descriptionsFor } from "../lib/content"
import { llmsFull, llmsIndex } from "../lib/llms"
import { otherLocale } from "../lib/seo"

async function llmsShort(lang: Locale): Promise<string> {
  const [own, other] = await Promise.all([
    descriptionsFor(lang),
    descriptionsFor(otherLocale(lang)),
  ])
  return llmsIndex(lang, own, other)
}

export const getStaticPaths = (() =>
  locales.flatMap((lang) =>
    ["llms", "llms-full"].map((name) => ({
      params: { slug: `${localePrefix(lang)}/${name}`.slice(1) },
      props: { lang, full: name === "llms-full" },
    })),
  )) satisfies GetStaticPaths

type Props = InferGetStaticPropsType<typeof getStaticPaths>

export const GET: APIRoute<Props> = async ({ props: { lang, full } }) =>
  new Response(await (full ? llmsFull(lang) : llmsShort(lang)))
