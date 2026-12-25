import type { APIRoute } from "astro"
import { robotsTxt } from "../lib/crawl"
import { machineResponse } from "../lib/responses"

export const prerender = false

export const GET: APIRoute = () => machineResponse(robotsTxt(), "text/plain")
