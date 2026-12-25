import type { APIRoute } from "astro"
import { sitemapXml } from "../lib/crawl"
import { machineResponse } from "../lib/responses"

export const prerender = false

export const GET: APIRoute = () => machineResponse(sitemapXml(), "application/xml")
