export type CallingCode = {
  country: string
  code: string
  names: { de: string; en: string }
}

export function flagEmoji(country: string): string {
  return String.fromCodePoint(
    ...country
      .toUpperCase()
      .split("")
      .map((letter) => 0x1f1e6 + letter.charCodeAt(0) - 65),
  )
}

export function dialablePhone(typed = "", callingCode = ""): string {
  const number = typed.trim()
  if (!/\d/.test(number)) return ""
  const isInternational = /^[^\d+]*(\+|00)/.test(number)
  return isInternational || !callingCode ? number : `${callingCode} / ${number}`
}
