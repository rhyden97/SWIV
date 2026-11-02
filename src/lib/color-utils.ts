export interface OklchColor {
  l: number
  c: number
  h: number
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

function round(value: number, decimals: number): number {
  const factor = 10 ** decimals
  return Math.round(value * factor) / factor
}

function srgbToLinear(channel: number): number {
  return channel <= 0.04045
    ? channel / 12.92
    : ((channel + 0.055) / 1.055) ** 2.4
}

function linearToSrgb(channel: number): number {
  const clamped = clamp(channel, 0, 1)
  return clamped <= 0.0031308
    ? 12.92 * clamped
    : 1.055 * clamped ** (1 / 2.4) - 0.055
}

export function parseOklch(value: string): OklchColor | null {
  const trimmed = value.trim()
  const match = trimmed.match(
    /^oklch\(\s*([+-]?\d*\.?\d+%?)\s+([+-]?\d*\.?\d+)\s+([+-]?\d*\.?\d+)(?:\s*\/\s*([+-]?\d*\.?\d+%?))?\s*\)$/i
  )
  if (!match) return null

  const rawL = match[1]
  const l = rawL.endsWith("%")
    ? parseFloat(rawL.slice(0, -1)) / 100
    : parseFloat(rawL)
  const c = parseFloat(match[2])
  const h = parseFloat(match[3])

  if (Number.isNaN(l) || Number.isNaN(c) || Number.isNaN(h)) {
    return null
  }

  return {
    l: clamp(l, 0, 1),
    c: Math.max(0, c),
    h: ((h % 360) + 360) % 360,
  }
}

export function formatOklch(l: number, c: number, h: number): string {
  const normL = round(clamp(l, 0, 1), 3)
  const normC = round(Math.max(0, c), 3)
  const normH = normC < 0.001 ? 0 : round(((h % 360) + 360) % 360, 1)
  return `oklch(${normL} ${normC} ${normH})`
}

export function oklchToLinearRgb(oklch: string): {
  r: number
  g: number
  b: number
} {
  const parsed = parseOklch(oklch)
  if (!parsed) {
    const clean = oklch.trim().replace(/^#/, "")
    if (/^[0-9a-f]{6}$/i.test(clean)) {
      return {
        r: srgbToLinear(parseInt(clean.slice(0, 2), 16) / 255),
        g: srgbToLinear(parseInt(clean.slice(2, 4), 16) / 255),
        b: srgbToLinear(parseInt(clean.slice(4, 6), 16) / 255),
      }
    }
    return { r: 0, g: 0, b: 0 }
  }

  const hRad = (parsed.h * Math.PI) / 180
  const a = parsed.c * Math.cos(hRad)
  const b = parsed.c * Math.sin(hRad)

  const l_ = parsed.l + 0.3963377774 * a + 0.2158037573 * b
  const m_ = parsed.l - 0.1055613458 * a - 0.0638541728 * b
  const s_ = parsed.l - 0.0894841775 * a - 1.291485548 * b

  const l3 = l_ * l_ * l_
  const m3 = m_ * m_ * m_
  const s3 = s_ * s_ * s_

  const r = clamp(+4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3, 0, 1)
  const g = clamp(-1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3, 0, 1)
  const bl = clamp(-0.0041960863 * l3 - 0.7034186147 * m3 + 1.707614701 * s3, 0, 1)

  return { r, g, b: bl }
}

export function oklchToHex(oklch: string): string {
  const parsed = parseOklch(oklch)
  if (!parsed && /^#[0-9a-f]{6}$/i.test(oklch.trim())) {
    return oklch.trim().toLowerCase()
  }

  const { r: rLin, g: gLin, b: bLin } = oklchToLinearRgb(oklch)
  const r = Math.round(linearToSrgb(rLin) * 255)
  const g = Math.round(linearToSrgb(gLin) * 255)
  const bl = Math.round(linearToSrgb(bLin) * 255)

  return `#${[r, g, bl].map((v) => clamp(v, 0, 255).toString(16).padStart(2, "0")).join("")}`
}

export function getRelativeLuminance(oklch: string): number {
  const { r, g, b } = oklchToLinearRgb(oklch)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function getContrastRatio(fgOklch: string, bgOklch: string): number {
  const l1 = getRelativeLuminance(fgOklch)
  const l2 = getRelativeLuminance(bgOklch)
  const lighter = Math.max(l1, l2)
  const darker = Math.min(l1, l2)
  return round((lighter + 0.05) / (darker + 0.05), 2)
}

export type WcagRating = "AAA" | "AA" | "AA Large" | "Fail"

export function getWcagRating(ratio: number): WcagRating {
  if (ratio >= 7) return "AAA"
  if (ratio >= 4.5) return "AA"
  if (ratio >= 3) return "AA Large"
  return "Fail"
}

export function hexToOklch(hex: string): string {
  const clean = hex.trim().replace(/^#/, "")
  const expanded =
    clean.length === 3
      ? clean
          .split("")
          .map((ch) => ch + ch)
          .join("")
      : clean

  if (!/^[0-9a-f]{6}$/i.test(expanded)) {
    return "oklch(0 0 0)"
  }

  const r = srgbToLinear(parseInt(expanded.slice(0, 2), 16) / 255)
  const g = srgbToLinear(parseInt(expanded.slice(2, 4), 16) / 255)
  const b = srgbToLinear(parseInt(expanded.slice(4, 6), 16) / 255)

  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)

  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s

  const C = Math.hypot(A, B)
  const H = C < 0.0002 ? 0 : (Math.atan2(B, A) * 180) / Math.PI

  return formatOklch(L, C, H)
}

export function autoForegroundForOklch(bgOklch: string): string {
  const parsed = parseOklch(bgOklch)
  if (!parsed) return "oklch(0.985 0 0)"
  return parsed.l > 0.64 ? "oklch(0.16 0.01 260)" : "oklch(0.985 0.004 260)"
}
