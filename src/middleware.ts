import { defineMiddleware } from "astro:middleware"
import { notFound, withHtmlHeaders } from "./lib/responses"
import { linksHostPolicy } from "./links/host"

export const onRequest = defineMiddleware(async (context, next) => {
  const { hostname, pathname } = context.url
  const policy = linksHostPolicy(hostname, pathname)
  if (policy.kind === "block") return notFound()

  const response = await (policy.kind === "rewrite" ? next(policy.target) : next())
  return withHtmlHeaders(response, { noindex: policy.kind === "rewrite" || policy.noindex })
})
