import type { APIRoute } from "astro"
import { robotsTxt } from "../lib/crawl"

export const GET: APIRoute = () => new Response(robotsTxt())
