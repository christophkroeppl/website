import { cloudflare } from "@cloudflare/vite-plugin"
import { defineConfig } from "vite-plus"

export default defineConfig({
  plugins: [cloudflare()],
  fmt: {
    astro: true,
    ignorePatterns: [".agents/**", "src/generated/**", "docs/**/*.html"],
    overrides: [
      {
        files: [".vscode/extensions.json"],
        options: { printWidth: 1 },
      },
    ],
    semi: false,
    sortPackageJson: true,
    useTabs: false,
  },
  lint: {
    options: {
      typeAware: true,
      typeCheck: true,
    },
  },
  staged: {
    "*": [() => "bun run typecheck", "vp check --fix"],
  },
})
