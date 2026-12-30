import type { APIRoute } from "astro"
import { sitemapXml } from "../lib/crawl"

export const GET: APIRoute = () => new Response(sitemapXml())
