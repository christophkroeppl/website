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

export function phoneWithCallingCode(code: string, nationalNumber: string): string {
  const input = nationalNumber.trim()
  const digits = input.replace(/\D/g, "")
  if (input.startsWith("+")) return digits ? `+${digits}` : ""
  return `+${code.replace(/\D/g, "")}${digits}`
}
