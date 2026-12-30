import type { APIRoute, GetStaticPaths, InferGetStaticPropsType } from "astro"
import { locales } from "../i18n/locales"
import { pageIds } from "../i18n/routes"
import { pageMarkdown } from "../lib/markdown"
import { markdownPath } from "../lib/urls"

export const getStaticPaths = (() =>
  locales.flatMap((lang) =>
    pageIds.map((page) => ({
      params: { slug: markdownPath(lang, page).replace(/^\/|\.md$/g, "") },
      props: { lang, page },
    })),
  )) satisfies GetStaticPaths

type Props = InferGetStaticPropsType<typeof getStaticPaths>

export const GET: APIRoute<Props> = async ({ props }) =>
  new Response(await pageMarkdown(props.lang, props.page))
