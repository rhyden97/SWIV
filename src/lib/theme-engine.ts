import {
  autoForegroundForOklch,
  getContrastRatio,
  getWcagRating,
  type WcagRating,
} from "./color-utils"

export type DensityMode = "compact" | "default" | "comfortable"
export type ShadowStyle = "none" | "subtle" | "elevated" | "crisp"
export type FontPresetId = "inter" | "jakarta" | "editorial" | "mono-tech"
export type PresetId =
  | "minimal"
  | "corporate"
  | "editorial"
  | "compact"
  | "high-contrast"

export interface KannaColorPalette {
  background: string
  foreground: string
  card: string
  cardForeground: string
  popover: string
  popoverForeground: string
  primary: string
  primaryForeground: string
  secondary: string
  secondaryForeground: string
  muted: string
  mutedForeground: string
  accent: string
  accentForeground: string
  destructive: string
  destructiveForeground: string
  success: string
  successForeground: string
  warning: string
  warningForeground: string
  border: string
  input: string
  ring: string
  sidebar: string
  sidebarForeground: string
  sidebarPrimary: string
  sidebarPrimaryForeground: string
  sidebarAccent: string
  sidebarAccentForeground: string
  sidebarBorder: string
  sidebarRing: string
}

export interface KannaThemeConfig {
  id: string
  name: string
  description: string
  fontPreset: FontPresetId
  textScale: number
  radiusRem: number
  density: DensityMode
  borderWidthPx: number
  shadowStyle: ShadowStyle
  light: KannaColorPalette
  dark: KannaColorPalette
}

export interface FontPresetDefinition {
  id: FontPresetId
  label: string
  description: string
  sans: string
  display: string
  mono: string
}

export const FONT_PRESETS: Record<FontPresetId, FontPresetDefinition> = {
  inter: {
    id: "inter",
    label: "Inter + JetBrains",
    description: "Clean neutral SaaS sans with crisp monospace metrics",
    sans: '"Inter", ui-sans-serif, system-ui, sans-serif',
    display: '"Plus Jakarta Sans", "Inter", ui-sans-serif, system-ui, sans-serif',
    mono: '"JetBrains Mono", ui-monospace, SFMono-Regular, monospace',
  },
  jakarta: {
    id: "jakarta",
    label: "Plus Jakarta Sans",
    description: "Geometric modern product typography",
    sans: '"Plus Jakarta Sans", "Inter", ui-sans-serif, system-ui, sans-serif',
    display: '"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif',
    mono: '"JetBrains Mono", ui-monospace, SFMono-Regular, monospace',
  },
  editorial: {
    id: "editorial",
    label: "Newsreader + Inter",
    description: "Editorial serif display paired with clean UI sans",
    sans: '"Inter", ui-sans-serif, system-ui, sans-serif',
    display: '"Newsreader", Georgia, Cambria, serif',
    mono: '"JetBrains Mono", ui-monospace, SFMono-Regular, monospace',
  },
  "mono-tech": {
    id: "mono-tech",
    label: "Technical Mono-Head",
    description: "High-precision UI with monospace headings and labels",
    sans: '"Inter", ui-sans-serif, system-ui, sans-serif',
    display: '"JetBrains Mono", ui-monospace, SFMono-Regular, monospace',
    mono: '"JetBrains Mono", ui-monospace, SFMono-Regular, monospace',
  },
}

const PALETTE_CSS_KEY_MAP: Record<keyof KannaColorPalette, string> = {
  background: "background",
  foreground: "foreground",
  card: "card",
  cardForeground: "card-foreground",
  popover: "popover",
  popoverForeground: "popover-foreground",
  primary: "primary",
  primaryForeground: "primary-foreground",
  secondary: "secondary",
  secondaryForeground: "secondary-foreground",
  muted: "muted",
  mutedForeground: "muted-foreground",
  accent: "accent",
  accentForeground: "accent-foreground",
  destructive: "destructive",
  destructiveForeground: "destructive-foreground",
  success: "success",
  successForeground: "success-foreground",
  warning: "warning",
  warningForeground: "warning-foreground",
  border: "border",
  input: "input",
  ring: "ring",
  sidebar: "sidebar",
  sidebarForeground: "sidebar-foreground",
  sidebarPrimary: "sidebar-primary",
  sidebarPrimaryForeground: "sidebar-primary-foreground",
  sidebarAccent: "sidebar-accent",
  sidebarAccentForeground: "sidebar-accent-foreground",
  sidebarBorder: "sidebar-border",
  sidebarRing: "sidebar-ring",
}

const DENSITY_TOKENS: Record<
  DensityMode,
  {
    controlHeightSm: string
    controlHeight: string
    controlHeightLg: string
    spaceCard: string
    spaceSection: string
  }
> = {
  compact: {
    controlHeightSm: "1.75rem",
    controlHeight: "2rem",
    controlHeightLg: "2.375rem",
    spaceCard: "1rem",
    spaceSection: "1rem",
  },
  default: {
    controlHeightSm: "2rem",
    controlHeight: "2.375rem",
    controlHeightLg: "2.75rem",
    spaceCard: "1.5rem",
    spaceSection: "1.5rem",
  },
  comfortable: {
    controlHeightSm: "2.25rem",
    controlHeight: "2.625rem",
    controlHeightLg: "3rem",
    spaceCard: "1.875rem",
    spaceSection: "2rem",
  },
}

interface ShadowScale {
  xs: string
  sm: string
  md: string
  lg: string
}

function getShadowScale(style: ShadowStyle, mode: "light" | "dark"): ShadowScale {
  if (style === "none") {
    return { xs: "none", sm: "none", md: "none", lg: "none" }
  }
  if (style === "crisp") {
    return {
      xs: "1px 1px 0 0 var(--border)",
      sm: "2px 2px 0 0 var(--border)",
      md: "4px 4px 0 0 var(--border)",
      lg: "6px 6px 0 0 var(--border)",
    }
  }
  if (style === "elevated") {
    if (mode === "dark") {
      return {
        xs: "0 1px 3px 0 rgb(0 0 0 / 0.36)",
        sm: "0 4px 10px -1px rgb(0 0 0 / 0.45), 0 2px 4px -2px rgb(0 0 0 / 0.35)",
        md: "0 12px 24px -4px rgb(0 0 0 / 0.52), 0 4px 10px -4px rgb(0 0 0 / 0.38)",
        lg: "0 24px 48px -8px rgb(0 0 0 / 0.64), 0 10px 18px -6px rgb(0 0 0 / 0.44)",
      }
    }
    return {
      xs: "0 1px 2px 0 rgb(0 0 0 / 0.06)",
      sm: "0 3px 8px -1px rgb(0 0 0 / 0.09), 0 2px 4px -2px rgb(0 0 0 / 0.06)",
      md: "0 10px 22px -4px rgb(0 0 0 / 0.11), 0 4px 8px -4px rgb(0 0 0 / 0.06)",
      lg: "0 20px 40px -8px rgb(0 0 0 / 0.15), 0 8px 16px -6px rgb(0 0 0 / 0.08)",
    }
  }

  if (mode === "dark") {
    return {
      xs: "0 1px 2px 0 rgb(0 0 0 / 0.28)",
      sm: "0 2px 4px 0 rgb(0 0 0 / 0.34), 0 1px 2px -1px rgb(0 0 0 / 0.28)",
      md: "0 6px 14px -3px rgb(0 0 0 / 0.42), 0 3px 6px -2px rgb(0 0 0 / 0.3)",
      lg: "0 16px 32px -6px rgb(0 0 0 / 0.55), 0 6px 12px -4px rgb(0 0 0 / 0.35)",
    }
  }
  return {
    xs: "0 1px 2px 0 rgb(0 0 0 / 0.04)",
    sm: "0 1px 3px 0 rgb(0 0 0 / 0.06), 0 1px 2px -1px rgb(0 0 0 / 0.06)",
    md: "0 4px 10px -2px rgb(0 0 0 / 0.07), 0 2px 4px -2px rgb(0 0 0 / 0.05)",
    lg: "0 12px 24px -6px rgb(0 0 0 / 0.1), 0 4px 8px -4px rgb(0 0 0 / 0.06)",
  }
}

export const THEME_PRESETS: Record<PresetId, KannaThemeConfig> = {
  minimal: {
    id: "minimal",
    name: "Minimal",
    description: "Neutral monochrome canvas with deep ink primary and calm spacing",
    fontPreset: "inter",
    textScale: 1,
    radiusRem: 0.5,
    density: "default",
    borderWidthPx: 1,
    shadowStyle: "subtle",
    light: {
      background: "oklch(0.992 0.002 260)",
      foreground: "oklch(0.16 0.012 260)",
      card: "oklch(1 0 0)",
      cardForeground: "oklch(0.16 0.012 260)",
      popover: "oklch(1 0 0)",
      popoverForeground: "oklch(0.16 0.012 260)",
      primary: "oklch(0.21 0.014 260)",
      primaryForeground: "oklch(0.985 0.004 260)",
      secondary: "oklch(0.96 0.005 260)",
      secondaryForeground: "oklch(0.22 0.014 260)",
      muted: "oklch(0.962 0.004 260)",
      mutedForeground: "oklch(0.51 0.014 260)",
      accent: "oklch(0.952 0.007 260)",
      accentForeground: "oklch(0.21 0.014 260)",
      destructive: "oklch(0.577 0.215 27.3)",
      destructiveForeground: "oklch(0.985 0.005 27)",
      success: "oklch(0.5 0.165 152)",
      successForeground: "oklch(0.985 0.005 152)",
      warning: "oklch(0.75 0.16 75)",
      warningForeground: "oklch(0.22 0.04 60)",
      border: "oklch(0.905 0.006 260)",
      input: "oklch(0.89 0.007 260)",
      ring: "oklch(0.52 0.03 260)",
      sidebar: "oklch(0.978 0.004 260)",
      sidebarForeground: "oklch(0.22 0.012 260)",
      sidebarPrimary: "oklch(0.21 0.014 260)",
      sidebarPrimaryForeground: "oklch(0.985 0.004 260)",
      sidebarAccent: "oklch(0.94 0.008 260)",
      sidebarAccentForeground: "oklch(0.18 0.014 260)",
      sidebarBorder: "oklch(0.905 0.006 260)",
      sidebarRing: "oklch(0.52 0.03 260)",
    },
    dark: {
      background: "oklch(0.145 0.008 260)",
      foreground: "oklch(0.96 0.005 260)",
      card: "oklch(0.185 0.009 260)",
      cardForeground: "oklch(0.96 0.005 260)",
      popover: "oklch(0.195 0.009 260)",
      popoverForeground: "oklch(0.96 0.005 260)",
      primary: "oklch(0.94 0.006 260)",
      primaryForeground: "oklch(0.17 0.01 260)",
      secondary: "oklch(0.24 0.01 260)",
      secondaryForeground: "oklch(0.94 0.005 260)",
      muted: "oklch(0.235 0.01 260)",
      mutedForeground: "oklch(0.69 0.012 260)",
      accent: "oklch(0.255 0.012 260)",
      accentForeground: "oklch(0.96 0.005 260)",
      destructive: "oklch(0.7 0.19 25)",
      destructiveForeground: "oklch(0.14 0.015 25)",
      success: "oklch(0.65 0.17 152)",
      successForeground: "oklch(0.15 0.02 152)",
      warning: "oklch(0.79 0.15 78)",
      warningForeground: "oklch(0.2 0.04 65)",
      border: "oklch(0.29 0.01 260)",
      input: "oklch(0.31 0.012 260)",
      ring: "oklch(0.66 0.025 260)",
      sidebar: "oklch(0.165 0.009 260)",
      sidebarForeground: "oklch(0.92 0.006 260)",
      sidebarPrimary: "oklch(0.94 0.006 260)",
      sidebarPrimaryForeground: "oklch(0.17 0.01 260)",
      sidebarAccent: "oklch(0.24 0.011 260)",
      sidebarAccentForeground: "oklch(0.96 0.005 260)",
      sidebarBorder: "oklch(0.27 0.01 260)",
      sidebarRing: "oklch(0.66 0.025 260)",
    },
  },
  corporate: {
    id: "corporate",
    name: "Corporate",
    description: "Structured cool slate surfaces with confident cobalt brand accents",
    fontPreset: "jakarta",
    textScale: 1,
    radiusRem: 0.375,
    density: "default",
    borderWidthPx: 1,
    shadowStyle: "subtle",
    light: {
      background: "oklch(0.982 0.006 250)",
      foreground: "oklch(0.18 0.025 255)",
      card: "oklch(1 0.002 250)",
      cardForeground: "oklch(0.18 0.025 255)",
      popover: "oklch(1 0.002 250)",
      popoverForeground: "oklch(0.18 0.025 255)",
      primary: "oklch(0.49 0.19 258)",
      primaryForeground: "oklch(0.99 0.004 258)",
      secondary: "oklch(0.945 0.016 252)",
      secondaryForeground: "oklch(0.24 0.04 255)",
      muted: "oklch(0.95 0.01 250)",
      mutedForeground: "oklch(0.49 0.024 252)",
      accent: "oklch(0.935 0.022 255)",
      accentForeground: "oklch(0.22 0.05 258)",
      destructive: "oklch(0.56 0.21 25)",
      destructiveForeground: "oklch(0.99 0.004 25)",
      success: "oklch(0.53 0.16 156)",
      successForeground: "oklch(0.99 0.004 156)",
      warning: "oklch(0.75 0.16 74)",
      warningForeground: "oklch(0.22 0.04 60)",
      border: "oklch(0.89 0.014 252)",
      input: "oklch(0.875 0.016 252)",
      ring: "oklch(0.49 0.19 258)",
      sidebar: "oklch(0.21 0.032 256)",
      sidebarForeground: "oklch(0.92 0.012 252)",
      sidebarPrimary: "oklch(0.62 0.17 258)",
      sidebarPrimaryForeground: "oklch(0.99 0.004 258)",
      sidebarAccent: "oklch(0.28 0.035 256)",
      sidebarAccentForeground: "oklch(0.97 0.006 252)",
      sidebarBorder: "oklch(0.3 0.028 256)",
      sidebarRing: "oklch(0.62 0.17 258)",
    },
    dark: {
      background: "oklch(0.14 0.018 255)",
      foreground: "oklch(0.955 0.008 250)",
      card: "oklch(0.185 0.02 255)",
      cardForeground: "oklch(0.955 0.008 250)",
      popover: "oklch(0.195 0.022 255)",
      popoverForeground: "oklch(0.955 0.008 250)",
      primary: "oklch(0.62 0.185 258)",
      primaryForeground: "oklch(0.14 0.02 258)",
      secondary: "oklch(0.245 0.024 255)",
      secondaryForeground: "oklch(0.94 0.01 250)",
      muted: "oklch(0.235 0.02 255)",
      mutedForeground: "oklch(0.68 0.02 252)",
      accent: "oklch(0.27 0.03 255)",
      accentForeground: "oklch(0.96 0.008 250)",
      destructive: "oklch(0.7 0.19 25)",
      destructiveForeground: "oklch(0.14 0.015 25)",
      success: "oklch(0.65 0.16 156)",
      successForeground: "oklch(0.14 0.02 156)",
      warning: "oklch(0.79 0.15 76)",
      warningForeground: "oklch(0.2 0.04 65)",
      border: "oklch(0.295 0.022 255)",
      input: "oklch(0.32 0.024 255)",
      ring: "oklch(0.62 0.185 258)",
      sidebar: "oklch(0.16 0.022 256)",
      sidebarForeground: "oklch(0.92 0.01 252)",
      sidebarPrimary: "oklch(0.62 0.185 258)",
      sidebarPrimaryForeground: "oklch(0.14 0.02 258)",
      sidebarAccent: "oklch(0.24 0.026 256)",
      sidebarAccentForeground: "oklch(0.96 0.008 250)",
      sidebarBorder: "oklch(0.27 0.022 256)",
      sidebarRing: "oklch(0.62 0.185 258)",
    },
  },
  editorial: {
    id: "editorial",
    name: "Editorial",
    description: "Warm archival paper surfaces, Newsreader serif headings & terracotta ink",
    fontPreset: "editorial",
    textScale: 1,
    radiusRem: 0.25,
    density: "comfortable",
    borderWidthPx: 1,
    shadowStyle: "subtle",
    light: {
      background: "oklch(0.982 0.01 82)",
      foreground: "oklch(0.2 0.022 48)",
      card: "oklch(0.996 0.006 82)",
      cardForeground: "oklch(0.2 0.022 48)",
      popover: "oklch(0.996 0.006 82)",
      popoverForeground: "oklch(0.2 0.022 48)",
      primary: "oklch(0.49 0.16 28)",
      primaryForeground: "oklch(0.99 0.006 78)",
      secondary: "oklch(0.942 0.016 78)",
      secondaryForeground: "oklch(0.26 0.03 45)",
      muted: "oklch(0.945 0.012 80)",
      mutedForeground: "oklch(0.49 0.024 58)",
      accent: "oklch(0.93 0.022 72)",
      accentForeground: "oklch(0.22 0.03 42)",
      destructive: "oklch(0.55 0.21 24)",
      destructiveForeground: "oklch(0.99 0.005 24)",
      success: "oklch(0.52 0.13 150)",
      successForeground: "oklch(0.99 0.004 150)",
      warning: "oklch(0.73 0.16 70)",
      warningForeground: "oklch(0.22 0.04 50)",
      border: "oklch(0.88 0.016 76)",
      input: "oklch(0.865 0.018 76)",
      ring: "oklch(0.49 0.16 28)",
      sidebar: "oklch(0.962 0.013 79)",
      sidebarForeground: "oklch(0.23 0.022 48)",
      sidebarPrimary: "oklch(0.49 0.16 28)",
      sidebarPrimaryForeground: "oklch(0.99 0.006 78)",
      sidebarAccent: "oklch(0.925 0.02 74)",
      sidebarAccentForeground: "oklch(0.2 0.025 45)",
      sidebarBorder: "oklch(0.88 0.016 76)",
      sidebarRing: "oklch(0.49 0.16 28)",
    },
    dark: {
      background: "oklch(0.155 0.012 52)",
      foreground: "oklch(0.945 0.012 78)",
      card: "oklch(0.195 0.014 52)",
      cardForeground: "oklch(0.945 0.012 78)",
      popover: "oklch(0.205 0.015 52)",
      popoverForeground: "oklch(0.945 0.012 78)",
      primary: "oklch(0.67 0.155 32)",
      primaryForeground: "oklch(0.16 0.016 32)",
      secondary: "oklch(0.255 0.016 55)",
      secondaryForeground: "oklch(0.93 0.012 78)",
      muted: "oklch(0.245 0.015 54)",
      mutedForeground: "oklch(0.69 0.018 68)",
      accent: "oklch(0.275 0.02 52)",
      accentForeground: "oklch(0.95 0.012 78)",
      destructive: "oklch(0.7 0.19 25)",
      destructiveForeground: "oklch(0.14 0.015 25)",
      success: "oklch(0.64 0.14 150)",
      successForeground: "oklch(0.15 0.02 150)",
      warning: "oklch(0.78 0.15 74)",
      warningForeground: "oklch(0.2 0.04 58)",
      border: "oklch(0.305 0.016 56)",
      input: "oklch(0.325 0.018 56)",
      ring: "oklch(0.67 0.155 32)",
      sidebar: "oklch(0.175 0.013 52)",
      sidebarForeground: "oklch(0.92 0.012 78)",
      sidebarPrimary: "oklch(0.67 0.155 32)",
      sidebarPrimaryForeground: "oklch(0.16 0.016 32)",
      sidebarAccent: "oklch(0.255 0.018 52)",
      sidebarAccentForeground: "oklch(0.95 0.012 78)",
      sidebarBorder: "oklch(0.285 0.015 54)",
      sidebarRing: "oklch(0.67 0.155 32)",
    },
  },
  compact: {
    id: "compact",
    name: "Compact",
    description: "Dense operational workbench with teal accents, flat shadows & tight sizing",
    fontPreset: "mono-tech",
    textScale: 0.92,
    radiusRem: 0.375,
    density: "compact",
    borderWidthPx: 1,
    shadowStyle: "none",
    light: {
      background: "oklch(0.985 0.003 210)",
      foreground: "oklch(0.17 0.014 220)",
      card: "oklch(1 0 0)",
      cardForeground: "oklch(0.17 0.014 220)",
      popover: "oklch(1 0 0)",
      popoverForeground: "oklch(0.17 0.014 220)",
      primary: "oklch(0.5 0.13 185)",
      primaryForeground: "oklch(0.99 0.004 185)",
      secondary: "oklch(0.952 0.008 205)",
      secondaryForeground: "oklch(0.22 0.02 210)",
      muted: "oklch(0.955 0.006 210)",
      mutedForeground: "oklch(0.49 0.016 215)",
      accent: "oklch(0.938 0.018 190)",
      accentForeground: "oklch(0.2 0.035 190)",
      destructive: "oklch(0.57 0.21 26)",
      destructiveForeground: "oklch(0.99 0.004 26)",
      success: "oklch(0.5 0.16 155)",
      successForeground: "oklch(0.99 0.004 155)",
      warning: "oklch(0.75 0.16 76)",
      warningForeground: "oklch(0.2 0.04 60)",
      border: "oklch(0.895 0.008 210)",
      input: "oklch(0.88 0.01 210)",
      ring: "oklch(0.5 0.13 185)",
      sidebar: "oklch(0.968 0.006 210)",
      sidebarForeground: "oklch(0.21 0.015 215)",
      sidebarPrimary: "oklch(0.5 0.13 185)",
      sidebarPrimaryForeground: "oklch(0.99 0.004 185)",
      sidebarAccent: "oklch(0.932 0.015 195)",
      sidebarAccentForeground: "oklch(0.18 0.03 195)",
      sidebarBorder: "oklch(0.895 0.008 210)",
      sidebarRing: "oklch(0.5 0.13 185)",
    },
    dark: {
      background: "oklch(0.135 0.009 220)",
      foreground: "oklch(0.95 0.006 210)",
      card: "oklch(0.175 0.01 220)",
      cardForeground: "oklch(0.95 0.006 210)",
      popover: "oklch(0.185 0.011 220)",
      popoverForeground: "oklch(0.95 0.006 210)",
      primary: "oklch(0.67 0.135 185)",
      primaryForeground: "oklch(0.14 0.015 185)",
      secondary: "oklch(0.23 0.012 215)",
      secondaryForeground: "oklch(0.93 0.008 210)",
      muted: "oklch(0.225 0.011 215)",
      mutedForeground: "oklch(0.68 0.014 215)",
      accent: "oklch(0.25 0.02 200)",
      accentForeground: "oklch(0.95 0.006 210)",
      destructive: "oklch(0.7 0.19 26)",
      destructiveForeground: "oklch(0.14 0.015 26)",
      success: "oklch(0.66 0.16 155)",
      successForeground: "oklch(0.14 0.02 155)",
      warning: "oklch(0.79 0.15 76)",
      warningForeground: "oklch(0.2 0.04 60)",
      border: "oklch(0.28 0.012 215)",
      input: "oklch(0.305 0.014 215)",
      ring: "oklch(0.67 0.135 185)",
      sidebar: "oklch(0.155 0.01 220)",
      sidebarForeground: "oklch(0.91 0.008 210)",
      sidebarPrimary: "oklch(0.67 0.135 185)",
      sidebarPrimaryForeground: "oklch(0.14 0.015 185)",
      sidebarAccent: "oklch(0.235 0.018 205)",
      sidebarAccentForeground: "oklch(0.95 0.006 210)",
      sidebarBorder: "oklch(0.265 0.012 215)",
      sidebarRing: "oklch(0.67 0.135 185)",
    },
  },
  "high-contrast": {
    id: "high-contrast",
    name: "High-Contrast",
    description: "Maximum legibility ink, 1.5px structural borders & crisp offset shadows",
    fontPreset: "inter",
    textScale: 1.06,
    radiusRem: 0.375,
    density: "default",
    borderWidthPx: 1.5,
    shadowStyle: "crisp",
    light: {
      background: "oklch(1 0 0)",
      foreground: "oklch(0.11 0 0)",
      card: "oklch(1 0 0)",
      cardForeground: "oklch(0.11 0 0)",
      popover: "oklch(1 0 0)",
      popoverForeground: "oklch(0.11 0 0)",
      primary: "oklch(0.38 0.21 262)",
      primaryForeground: "oklch(1 0 0)",
      secondary: "oklch(0.93 0.008 260)",
      secondaryForeground: "oklch(0.11 0 0)",
      muted: "oklch(0.94 0.004 260)",
      mutedForeground: "oklch(0.34 0.01 260)",
      accent: "oklch(0.91 0.03 262)",
      accentForeground: "oklch(0.11 0 0)",
      destructive: "oklch(0.5 0.23 26)",
      destructiveForeground: "oklch(1 0 0)",
      success: "oklch(0.44 0.16 152)",
      successForeground: "oklch(1 0 0)",
      warning: "oklch(0.72 0.18 75)",
      warningForeground: "oklch(0.11 0 0)",
      border: "oklch(0.22 0.01 260)",
      input: "oklch(0.22 0.01 260)",
      ring: "oklch(0.38 0.21 262)",
      sidebar: "oklch(0.97 0.004 260)",
      sidebarForeground: "oklch(0.11 0 0)",
      sidebarPrimary: "oklch(0.38 0.21 262)",
      sidebarPrimaryForeground: "oklch(1 0 0)",
      sidebarAccent: "oklch(0.9 0.035 262)",
      sidebarAccentForeground: "oklch(0.11 0 0)",
      sidebarBorder: "oklch(0.22 0.01 260)",
      sidebarRing: "oklch(0.38 0.21 262)",
    },
    dark: {
      background: "oklch(0.09 0 0)",
      foreground: "oklch(0.99 0 0)",
      card: "oklch(0.13 0 0)",
      cardForeground: "oklch(0.99 0 0)",
      popover: "oklch(0.14 0 0)",
      popoverForeground: "oklch(0.99 0 0)",
      primary: "oklch(0.76 0.18 258)",
      primaryForeground: "oklch(0.09 0 0)",
      secondary: "oklch(0.22 0.01 260)",
      secondaryForeground: "oklch(0.99 0 0)",
      muted: "oklch(0.2 0 0)",
      mutedForeground: "oklch(0.82 0.006 260)",
      accent: "oklch(0.26 0.04 258)",
      accentForeground: "oklch(0.99 0 0)",
      destructive: "oklch(0.71 0.21 25)",
      destructiveForeground: "oklch(0.09 0 0)",
      success: "oklch(0.74 0.18 152)",
      successForeground: "oklch(0.09 0 0)",
      warning: "oklch(0.84 0.17 80)",
      warningForeground: "oklch(0.09 0 0)",
      border: "oklch(0.82 0.01 260)",
      input: "oklch(0.82 0.01 260)",
      ring: "oklch(0.76 0.18 258)",
      sidebar: "oklch(0.11 0 0)",
      sidebarForeground: "oklch(0.99 0 0)",
      sidebarPrimary: "oklch(0.76 0.18 258)",
      sidebarPrimaryForeground: "oklch(0.09 0 0)",
      sidebarAccent: "oklch(0.25 0.04 258)",
      sidebarAccentForeground: "oklch(0.99 0 0)",
      sidebarBorder: "oklch(0.82 0.01 260)",
      sidebarRing: "oklch(0.76 0.18 258)",
    },
  },
}

export const DEFAULT_THEME_CONFIG: KannaThemeConfig = THEME_PRESETS.minimal

export function cloneThemeConfig(config: KannaThemeConfig): KannaThemeConfig {
  return {
    ...config,
    light: { ...config.light },
    dark: { ...config.dark },
  }
}

const SCRIM_BY_MODE: Record<"light" | "dark", string> = {
  light: "oklch(0.12 0.01 260 / 0.35)",
  dark: "oklch(0.05 0.008 260 / 0.65)",
}

export function buildCssVarsMap(
  config: KannaThemeConfig,
  mode: "light" | "dark"
): Record<string, string> {
  const palette = mode === "dark" ? config.dark : config.light
  const density = DENSITY_TOKENS[config.density]
  const font = FONT_PRESETS[config.fontPreset]
  const shadows = getShadowScale(config.shadowStyle, mode)

  const vars: Record<string, string> = {}
  for (const [key, cssName] of Object.entries(PALETTE_CSS_KEY_MAP)) {
    vars[`--${cssName}`] = palette[key as keyof KannaColorPalette]
  }
  vars["--scrim"] = SCRIM_BY_MODE[mode]

  vars["--font-sans"] = font.sans
  vars["--font-display"] = font.display
  vars["--font-mono"] = font.mono
  vars["--text-scale"] = String(config.textScale)
  vars["--radius"] = `${config.radiusRem}rem`
  vars["--control-height-sm"] = density.controlHeightSm
  vars["--control-height"] = density.controlHeight
  vars["--control-height-lg"] = density.controlHeightLg
  vars["--space-card"] = density.spaceCard
  vars["--space-section"] = density.spaceSection
  vars["--border-width"] = `${config.borderWidthPx}px`
  vars["--shadow-xs"] = shadows.xs
  vars["--shadow-sm"] = shadows.sm
  vars["--shadow-md"] = shadows.md
  vars["--shadow-lg"] = shadows.lg

  return vars
}

export function applyThemeToDocument(
  config: KannaThemeConfig,
  mode: "light" | "dark"
): void {
  if (typeof document === "undefined") return
  const root = document.documentElement
  root.classList.toggle("dark", mode === "dark")
  root.style.colorScheme = mode

  const vars = buildCssVarsMap(config, mode)
  for (const [prop, value] of Object.entries(vars)) {
    root.style.setProperty(prop, value)
  }
}

export function updatePaletteTokenWithAutoContrast(
  palette: KannaColorPalette,
  token: keyof KannaColorPalette,
  value: string
): KannaColorPalette {
  const next = { ...palette, [token]: value }
  const pairMap: Partial<Record<keyof KannaColorPalette, keyof KannaColorPalette>> = {
    primary: "primaryForeground",
    secondary: "secondaryForeground",
    accent: "accentForeground",
    destructive: "destructiveForeground",
    success: "successForeground",
    warning: "warningForeground",
    card: "cardForeground",
    popover: "popoverForeground",
    background: "foreground",
    sidebar: "sidebarForeground",
    sidebarPrimary: "sidebarPrimaryForeground",
    sidebarAccent: "sidebarAccentForeground",
  }

  const pairedForeground = pairMap[token]
  if (pairedForeground) {
    next[pairedForeground] = autoForegroundForOklch(value)
  }

  if (token === "primary") {
    next.ring = value
    next.sidebarPrimary = value
    next.sidebarPrimaryForeground = autoForegroundForOklch(value)
    next.sidebarRing = value
  }
  if (token === "border") {
    next.input = value
    next.sidebarBorder = value
  }

  return next
}

export function generateTokensCss(config: KannaThemeConfig): string {
  const lightVars = buildCssVarsMap(config, "light")
  const darkPalette = config.dark
  const darkShadows = getShadowScale(config.shadowStyle, "dark")

  const lightLines = Object.entries(lightVars).map(
    ([prop, val]) => `  ${prop}: ${val};`
  )

  const darkLines = [
    "  color-scheme: dark;",
    ...Object.entries(PALETTE_CSS_KEY_MAP).map(
      ([key, cssName]) =>
        `  --${cssName}: ${darkPalette[key as keyof KannaColorPalette]};`
    ),
    `  --scrim: ${SCRIM_BY_MODE.dark};`,
    "",
    `  --shadow-xs: ${darkShadows.xs};`,
    `  --shadow-sm: ${darkShadows.sm};`,
    `  --shadow-md: ${darkShadows.md};`,
    `  --shadow-lg: ${darkShadows.lg};`,
  ]

  const colorMappings = [
    ...Object.values(PALETTE_CSS_KEY_MAP).map(
      (cssName) => `  --color-${cssName}: var(--${cssName});`
    ),
    "  --color-scrim: var(--scrim);",
  ]

  return `@import "tailwindcss";

@custom-variant dark (&:is(.dark *));

/* Generated by KannaUI Theme Studio (${config.name}) */
:root {
  color-scheme: light;
${lightLines.join("\n")}
}

.dark {
${darkLines.join("\n")}
}

@theme inline {
${colorMappings.join("\n")}

  --font-sans: var(--font-sans);
  --font-display: var(--font-display);
  --font-mono: var(--font-mono);

  --radius-sm: calc(var(--radius) * 0.5);
  --radius-md: calc(var(--radius) * 0.75);
  --radius-lg: var(--radius);
  --radius-xl: calc(var(--radius) * 1.5);

  --shadow-xs: var(--shadow-xs);
  --shadow-sm: var(--shadow-sm);
  --shadow-md: var(--shadow-md);
  --shadow-lg: var(--shadow-lg);
}

@layer base {
  * {
    @apply border-border outline-ring/50;
  }

  body {
    @apply bg-background text-foreground font-sans antialiased;
    font-size: calc(1rem * var(--text-scale, 1));
  }
}
`
}

export interface RegistryThemePayload {
  $schema: string
  name: string
  type: "registry:theme"
  title: string
  description: string
  cssVars: {
    theme: Record<string, string>
    light: Record<string, string>
    dark: Record<string, string>
  }
}

export function generateRegistryThemePayload(
  config: KannaThemeConfig
): RegistryThemePayload {
  const lightVars = buildCssVarsMap(config, "light")
  const darkVars = buildCssVarsMap(config, "dark")

  const stripDashes = (record: Record<string, string>) =>
    Object.fromEntries(
      Object.entries(record).map(([k, v]) => [k.replace(/^--/, ""), v])
    )

  const slug = config.id
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-|-$/g, "")

  return {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: `theme-${slug || "custom"}`,
    type: "registry:theme",
    title: `KannaUI ${config.name} Theme`,
    description: config.description,
    cssVars: {
      theme: {
        "font-sans": FONT_PRESETS[config.fontPreset].sans,
        "font-display": FONT_PRESETS[config.fontPreset].display,
        "font-mono": FONT_PRESETS[config.fontPreset].mono,
      },
      light: stripDashes(lightVars),
      dark: stripDashes(darkVars),
    },
  }
}

const STORAGE_KEY = "kanna-ui.studio.theme.v1"

export interface StoredStudioThemeState {
  config: KannaThemeConfig
  mode: "light" | "dark"
}

export function loadStoredTheme(): StoredStudioThemeState | null {
  if (typeof window === "undefined") return null
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<StoredStudioThemeState>
    if (
      !parsed ||
      typeof parsed !== "object" ||
      !parsed.config ||
      !parsed.config.light ||
      !parsed.config.dark
    ) {
      return null
    }
    return {
      config: parsed.config,
      mode: parsed.mode === "dark" ? "dark" : "light",
    }
  } catch {
    return null
  }
}

export function saveStoredTheme(state: StoredStudioThemeState): void {
  if (typeof window === "undefined") return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Ignore storage quota errors in restricted contexts
  }
}

export function clearStoredTheme(): void {
  if (typeof window === "undefined") return
  try {
    window.localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Ignore storage errors
  }
}

const STORAGE_CUSTOM_PRESETS_KEY = "kanna-ui.studio.custom-presets.v1"

export function loadCustomPresets(): KannaThemeConfig[] {
  if (typeof window === "undefined") return []
  try {
    const raw = window.localStorage.getItem(STORAGE_CUSTOM_PRESETS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (item): item is KannaThemeConfig =>
        Boolean(item) &&
        typeof item === "object" &&
        typeof (item as KannaThemeConfig).id === "string" &&
        typeof (item as KannaThemeConfig).name === "string" &&
        Boolean((item as KannaThemeConfig).light) &&
        Boolean((item as KannaThemeConfig).dark)
    )
  } catch {
    return []
  }
}

export function saveCustomPresets(presets: KannaThemeConfig[]): void {
  if (typeof window === "undefined") return
  try {
    window.localStorage.setItem(
      STORAGE_CUSTOM_PRESETS_KEY,
      JSON.stringify(presets)
    )
  } catch {
    // Ignore storage quota errors in restricted contexts
  }
}

export function createCustomPreset(
  base: KannaThemeConfig,
  name: string,
  existingIds: ReadonlyArray<string> = []
): KannaThemeConfig {
  const trimmedName = name.trim() || "Custom Theme"
  const slug =
    trimmedName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "theme"

  let suffix = 1
  let candidateId = `custom-${slug}`
  const taken = new Set(existingIds)
  while (taken.has(candidateId)) {
    suffix += 1
    candidateId = `custom-${slug}-${suffix}`
  }

  const cloned = cloneThemeConfig(base)
  return {
    ...cloned,
    id: candidateId,
    name: trimmedName,
    description: `Custom preset based on ${base.name}`,
  }
}

export interface ContrastAuditEntry {
  id: string
  label: string
  ratio: number
  rating: WcagRating
  bg: string
  fg: string
}

const CONTRAST_AUDIT_PAIRS: {
  id: string
  label: string
  bgKey: keyof KannaColorPalette
  fgKey: keyof KannaColorPalette
}[] = [
  {
    id: "background",
    label: "Background / Foreground",
    bgKey: "background",
    fgKey: "foreground",
  },
  {
    id: "card",
    label: "Card / Card Foreground",
    bgKey: "card",
    fgKey: "cardForeground",
  },
  {
    id: "primary",
    label: "Primary / Primary Foreground",
    bgKey: "primary",
    fgKey: "primaryForeground",
  },
  {
    id: "secondary",
    label: "Secondary / Secondary Foreground",
    bgKey: "secondary",
    fgKey: "secondaryForeground",
  },
  {
    id: "muted",
    label: "Muted / Muted Foreground",
    bgKey: "muted",
    fgKey: "mutedForeground",
  },
  {
    id: "destructive",
    label: "Destructive / Foreground",
    bgKey: "destructive",
    fgKey: "destructiveForeground",
  },
  {
    id: "success",
    label: "Success / Foreground",
    bgKey: "success",
    fgKey: "successForeground",
  },
  {
    id: "sidebar",
    label: "Sidebar / Sidebar Foreground",
    bgKey: "sidebar",
    fgKey: "sidebarForeground",
  },
]

export function evaluatePaletteContrast(
  palette: KannaColorPalette
): ContrastAuditEntry[] {
  return CONTRAST_AUDIT_PAIRS.map((pair) => {
    const bg = palette[pair.bgKey]
    const fg = palette[pair.fgKey]
    const ratio = getContrastRatio(fg, bg)
    return {
      id: pair.id,
      label: pair.label,
      ratio,
      rating: getWcagRating(ratio),
      bg,
      fg,
    }
  })
}
