import { fileURLToPath } from "node:url"
import type { AstroIntegration } from "astro"
import { getCountries, getCountryCallingCode } from "libphonenumber-js"
import type { CallingCode } from "../src/lib/phone"
import { emitGenerated } from "./build"

const OUTPUT_FILE = "src/generated/calling-codes.ts"

function buildCallingCodes(): CallingCode[] {
  const de = new Intl.DisplayNames(["de"], { type: "region" })
  const en = new Intl.DisplayNames(["en"], { type: "region" })
  return getCountries()
    .map((country) => ({
      country,
      code: `+${getCountryCallingCode(country)}`,
      names: { de: de.of(country) ?? country, en: en.of(country) ?? country },
    }))
    .sort((a, b) => {
      if (a.country === "AT") return -1
      if (b.country === "AT") return 1
      return a.names.de.localeCompare(b.names.de, "de")
    })
}

export function callingCodes(): AstroIntegration {
  return {
    name: "calling-codes",
    hooks: {
      "astro:config:setup": ({ config, logger }) => {
        const entries = buildCallingCodes()
        const module = [
          `import type { CallingCode } from "../lib/phone"`,
          ``,
          `export const callingCodes: CallingCode[] = ${JSON.stringify(entries, null, 2)}`,
          ``,
        ].join("\n")
        emitGenerated(fileURLToPath(config.root), OUTPUT_FILE, module)
        logger.info(`${entries.length} calling code(s) generated into ${OUTPUT_FILE}`)
      },
    },
  }
}
