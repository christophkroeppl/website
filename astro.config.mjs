import { fileURLToPath } from "node:url"
import { defineConfig, fontProviders } from "astro/config"
import cloudflare from "@astrojs/cloudflare"
import localizedRoutes from "astro-localized-routes"
import tailwindcss from "@tailwindcss/vite"
import { defaultLocale, locales } from "./src/i18n/config.ts"
import { localizedRoutes as routes } from "./src/i18n/routes.ts"
import { requireBuildEnv } from "./integrations/required-env"
import { projectMedia } from "./integrations/project-media"
import { revealOutlines } from "./integrations/reveals"
import { callingCodes } from "./integrations/calling-codes"
import { ogImages } from "./integrations/og-images"
import { siteUrl } from "./src/content/site.ts"

// @cloudflare/vite-plugin denies the dev server every module cloudflare.config.ts imports.
// Pages need this one too, and Vite's deny list overrides `server.fs.allow`.
function servePublicSiteModule() {
  const siteModule = fileURLToPath(new URL("./src/content/site.ts", import.meta.url))
  return {
    name: "serve-public-site-module",
    enforce: "post",
    config({ server }) {
      if (!server?.fs?.deny) return
      server.fs.deny = server.fs.deny.filter((pattern) => pattern !== siteModule)
    },
  }
}

export default defineConfig({
  site: siteUrl,
  output: "static",
  session: false,
  trailingSlash: "always",
  adapter: cloudflare(),
  fonts: [
    {
      provider: fontProviders.local(),
      name: "Inter",
      cssVariable: "--font-inter",
      options: {
        variants: [
          {
            weight: "100 900",
            style: "normal",
            src: ["./src/assets/fonts/inter-latin-var.woff2"],
          },
        ],
      },
    },
  ],
  integrations: [
    requireBuildEnv(),
    localizedRoutes({
      locales,
      defaultLocale,
      routes,
      removeOriginalPageRoutes: true,
    }),
    projectMedia(),
    revealOutlines(),
    callingCodes(),
    ogImages(),
  ],
  prefetch: false,
  vite: {
    plugins: [tailwindcss(), servePublicSiteModule()],
  },
})
