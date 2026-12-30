import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { assertRequiredEnv, requiredEnv } from "../integrations/required-env"

const complete = Object.fromEntries(requiredEnv.map((name) => [name, "value"]))

describe("assertRequiredEnv", () => {
  it("accepts a complete environment", () => {
    expect(() => assertRequiredEnv(complete)).not.toThrow()
  })

  it("names every missing, empty or blank variable", () => {
    const env = { PUBLIC_CONTACT_NAME: "", CONTACT_ADDRESS: "  " }
    expect(() => assertRequiredEnv(env)).toThrow(
      "Missing required environment variables: PUBLIC_TURNSTILE_SITE_KEY, PUBLIC_CONTACT_NAME, CONTACT_ADDRESS.",
    )
  })

  it("requires the same variables as .env.schema", () => {
    const schema = readFileSync(".env.schema", "utf8")
    const required = [...schema.matchAll(/^# @required\b.*\n(?:#.*\n)*(\w+)=/gm)].map(
      ([, name]) => name,
    )
    expect(required).toEqual(requiredEnv)
  })
})
