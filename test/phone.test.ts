import { describe, expect, it } from "vitest"
import { callingCodes } from "../src/generated/calling-codes"
import { flagEmoji, phoneWithCallingCode } from "../src/lib/phone"

describe("phoneWithCallingCode", () => {
  it("prepends the selected calling code to the entered number", () => {
    expect(phoneWithCallingCode("+43", " 664 123 456 ")).toBe("+43664123456")
  })

  it("normalizes punctuation and a code without a plus", () => {
    expect(phoneWithCallingCode("49", "(30) 1234-5678")).toBe("+493012345678")
  })

  it("keeps an explicitly international number as entered", () => {
    expect(phoneWithCallingCode("+43", "+1 213 373 4253")).toBe("+12133734253")
  })
})

describe("calling code options", () => {
  it("defaults to Austria with +43", () => {
    expect(callingCodes[0]).toMatchObject({ country: "AT", code: "+43" })
  })

  it("renders a flag for every country calling code", () => {
    expect(flagEmoji("AT")).toBe("🇦🇹")
    for (const entry of callingCodes) {
      expect(flagEmoji(entry.country)).toMatch(/^[\u{1F1E6}-\u{1F1FF}]{2}$/u)
    }
  })
})
