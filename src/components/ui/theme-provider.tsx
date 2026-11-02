import * as React from "react"

export type ThemePreference = "light" | "dark" | "system"
export type ResolvedTheme = "light" | "dark"

export interface ThemeContextValue {
  theme: ThemePreference
  resolvedTheme: ResolvedTheme
  setTheme: (theme: ThemePreference) => void
  toggleTheme: () => void
}

export const ThemeContext = React.createContext<ThemeContextValue | null>(null)

export interface ThemeProviderProps {
  defaultTheme?: ThemePreference
  storageKey?: string
  attribute?: "class"
  children: React.ReactNode
}

function getSystemTheme(): ResolvedTheme {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return "light"
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light"
}

export function getThemeInitScript(
  storageKey = "kanna-theme",
  defaultTheme: ThemePreference = "system"
): string {
  return `(function(){try{var k=${JSON.stringify(storageKey)};var d=${JSON.stringify(defaultTheme)};var s=localStorage.getItem(k);var t=(s==="light"||s==="dark"||s==="system")?s:d;var r=t==="system"?(window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"):t;var e=document.documentElement;e.classList.toggle("dark",r==="dark");e.style.colorScheme=r;}catch(_){}})();`
}

export const THEME_INIT_SCRIPT = getThemeInitScript()

/**
 * SSR-safe theme provider synchronizing `.dark`, `color-scheme`, `localStorage`,
 * and `prefers-color-scheme` without hydration mismatches.
 */
export function ThemeProvider({
  defaultTheme = "system",
  storageKey = "kanna-theme",
  attribute = "class",
  children,
}: ThemeProviderProps) {
  const [theme, setThemeState] = React.useState<ThemePreference>(defaultTheme)
  const [systemTheme, setSystemTheme] = React.useState<ResolvedTheme>("light")
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => {
    setSystemTheme(getSystemTheme())

    try {
      const stored = window.localStorage.getItem(storageKey)
      if (stored === "light" || stored === "dark" || stored === "system") {
        setThemeState(stored)
      }
    } catch {
      // Ignore storage access errors in restricted browser contexts.
    }

    setMounted(true)

    if (typeof window.matchMedia !== "function") return
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)")
    const handleSystemChange = (event: MediaQueryListEvent) => {
      setSystemTheme(event.matches ? "dark" : "light")
    }
    mediaQuery.addEventListener("change", handleSystemChange)
    return () => {
      mediaQuery.removeEventListener("change", handleSystemChange)
    }
  }, [storageKey])

  const resolvedTheme: ResolvedTheme =
    theme === "system" ? systemTheme : theme

  React.useEffect(() => {
    if (!mounted || typeof document === "undefined") return
    const root = document.documentElement
    if (attribute === "class") {
      root.classList.toggle("dark", resolvedTheme === "dark")
    }
    root.style.colorScheme = resolvedTheme
  }, [attribute, mounted, resolvedTheme])

  const setTheme = React.useCallback(
    (nextTheme: ThemePreference) => {
      setThemeState(nextTheme)
      try {
        window.localStorage.setItem(storageKey, nextTheme)
      } catch {
        // Ignore storage write errors in restricted browser contexts.
      }
    },
    [storageKey]
  )

  const toggleTheme = React.useCallback(() => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark")
  }, [resolvedTheme, setTheme])

  const value = React.useMemo<ThemeContextValue>(
    () => ({
      theme,
      resolvedTheme,
      setTheme,
      toggleTheme,
    }),
    [theme, resolvedTheme, setTheme, toggleTheme]
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme(): ThemeContextValue {
  const ctx = React.useContext(ThemeContext)
  if (!ctx) {
    throw new Error("useTheme must be used within a ThemeProvider.")
  }
  return ctx
}
