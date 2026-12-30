import { describe, expect, it } from "vitest"
import { callingCodes } from "../src/generated/calling-codes"
import { dialablePhone, flagEmoji } from "../src/lib/phone"

describe("dialablePhone", () => {
  it.each([
    ["0664 1234567", "+43", "+43 / 0664 1234567"],
    [" 664 123 456 ", "+43", "+43 / 664 123 456"],
    ["06 6982 1234", "+39", "+39 / 06 6982 1234"],
    ["+1 213 373 4253", "+43", "+1 213 373 4253"],
    ["0043 664 1234567", "+43", "0043 664 1234567"],
    ["(+49) 30 1234", "+43", "(+49) 30 1234"],
    ["0664 1234567", undefined, "0664 1234567"],
  ])("turns %j with %s into %j", (typed, callingCode, expected) => {
    expect(dialablePhone(typed, callingCode)).toBe(expected)
  })

  it.each([undefined, "", "  ", "+", "n/a"])("ignores digit-free input %j", (typed) => {
    expect(dialablePhone(typed, "+43")).toBe("")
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
