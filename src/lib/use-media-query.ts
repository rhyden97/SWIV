import * as React from "react"

export function useMediaQuery(query: string, defaultValue = false): boolean {
  const [matches, setMatches] = React.useState<boolean>(defaultValue)

  React.useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return
    }
    const mediaQueryList = window.matchMedia(query)
    setMatches(mediaQueryList.matches)

    const handleChange = (event: MediaQueryListEvent) => {
      setMatches(event.matches)
    }

    mediaQueryList.addEventListener("change", handleChange)
    return () => {
      mediaQueryList.removeEventListener("change", handleChange)
    }
  }, [query])

  return matches
}

export function useIsDesktop(minWidthPx = 768, defaultValue = true): boolean {
  return useMediaQuery(`(min-width: ${minWidthPx}px)`, defaultValue)
}
