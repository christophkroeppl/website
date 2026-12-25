import { cloudflareTest } from "@cloudflare/vitest-plugin"
import { fileURLToPath } from "node:url"
import { defineConfig } from "vite-plus"

// These read the file system or load native modules, so they run outside workerd.
const nodeTests = [
  "test/icons.test.ts",
  "test/links-deps.test.ts",
  "test/daisyui-include.test.ts",
  "test/og-images.test.ts",
  "test/build-emission.test.ts",
  "test/outline.test.ts",
]

export default defineConfig({
  plugins: [cloudflareTest({ config: true })],
  resolve: {
    alias: {
      "virtual:astro-localized-routes": fileURLToPath(
        new URL("./test/mocks/localized-routes.ts", import.meta.url),
      ),
    },
  },
  test: {
    projects: [
      {
        extends: true,
        test: {
          include: ["test/**/*.test.ts"],
          exclude: nodeTests,
        },
      },
      {
        extends: false,
        test: {
          include: nodeTests,
          environment: "node",
        },
      },
    ],
  },
})
