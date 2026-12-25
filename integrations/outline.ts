import opentype from "opentype.js"

export type Outline = { d: string; width: number }
export type ViewBox = { top: number; height: number; units: number }
export type Font = ReturnType<typeof opentype.parse>

const UNITS = 100

export function outline(font: Font, text: string): Outline {
  for (const char of text) {
    if (font.charToGlyphIndex(char) === 0) {
      throw new Error(`outline: no glyph for "${char}" in the bundled font`)
    }
  }
  return {
    d: font.getPath(text, 0, 0, UNITS).toPathData(1),
    width: Number(font.getAdvanceWidth(text, UNITS).toFixed(2)),
  }
}

export function fontViewBox(font: Font): ViewBox {
  const scale = UNITS / font.unitsPerEm
  return {
    top: Number((-font.ascender * scale).toFixed(2)),
    height: Number(((font.ascender - font.descender) * scale).toFixed(2)),
    units: UNITS,
  }
}
