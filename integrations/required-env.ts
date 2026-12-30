import type { AstroIntegration } from "astro"
import { loadEnv } from "vite"
import { buildContext } from "./build"

export const requiredEnv = ["PUBLIC_TURNSTILE_SITE_KEY", "PUBLIC_CONTACT_NAME", "CONTACT_ADDRESS"]

export function assertRequiredEnv(env: Record<string, string>): void {
  const missing = requiredEnv.filter((name) => !env[name]?.trim())
  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(", ")}. Set them in .env, see .env.schema.`,
    )
  }
}

export function requireBuildEnv(): AstroIntegration {
  return {
    name: "require-build-env",
    hooks: {
      "astro:config:setup": ({ command, config }) => {
        if (command !== "build") return
        const { root, mode } = buildContext(config.root, command)
        assertRequiredEnv(loadEnv(mode, root, ""))
      },
    },
  }
}
