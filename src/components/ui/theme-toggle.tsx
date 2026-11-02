import * as React from "react"
import { MonitorIcon, MoonIcon, SunIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button, type ButtonProps } from "@/components/ui/button"
import {
  ThemeContext,
  type ResolvedTheme,
  type ThemePreference,
} from "@/components/ui/theme-provider"

export interface ThemeToggleProps {
  variant?: "icon" | "segmented"
  value?: ThemePreference
  onValueChange?: (theme: ThemePreference) => void
  size?: ButtonProps["size"]
  className?: string
}

const SEGMENT_OPTIONS: {
  value: ThemePreference
  label: string
  icon: typeof SunIcon
}[] = [
  { value: "light", label: "Light", icon: SunIcon },
  { value: "dark", label: "Dark", icon: MoonIcon },
  { value: "system", label: "System", icon: MonitorIcon },
]

/**
 * Adaptive theme switcher supporting both `ThemeProvider` context and
 * controlled `value` / `onValueChange` usage.
 */
export function ThemeToggle({
  variant = "icon",
  value: controlledValue,
  onValueChange,
  size,
  className,
}: ThemeToggleProps) {
  const ctx = React.useContext(ThemeContext)
  const [fallbackValue, setFallbackValue] =
    React.useState<ThemePreference>("light")

  const isControlled = controlledValue !== undefined
  const activePreference: ThemePreference = isControlled
    ? controlledValue
    : ctx
      ? ctx.theme
      : fallbackValue

  const resolvedMode: ResolvedTheme =
    activePreference === "system"
      ? (ctx?.resolvedTheme ?? "light")
      : activePreference

  const commitTheme = (nextTheme: ThemePreference) => {
    if (!isControlled) {
      if (ctx) {
        ctx.setTheme(nextTheme)
      } else {
        setFallbackValue(nextTheme)
      }
    }
    onValueChange?.(nextTheme)
  }

  if (variant === "segmented") {
    return (
      <div
        role="radiogroup"
        aria-label="Theme preference"
        data-slot="theme-toggle"
        data-variant="segmented"
        className={cn(
          "inline-flex items-center gap-1 rounded-lg border-[length:var(--border-width)] border-border bg-muted p-1 text-muted-foreground",
          className
        )}
      >
        {SEGMENT_OPTIONS.map((option) => {
          const Icon = option.icon
          const isSelected = activePreference === option.value
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => commitTheme(option.value)}
              className={cn(
                "inline-flex h-[var(--control-height-sm)] items-center justify-center gap-1.5 rounded-md px-2.5 text-xs font-medium whitespace-nowrap transition-all outline-none cursor-pointer focus-visible:ring-3 focus-visible:ring-ring/40",
                isSelected
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className="size-3.5 shrink-0" />
              <span>{option.label}</span>
            </button>
          )
        })}
      </div>
    )
  }

  const nextIconMode: ThemePreference = resolvedMode === "dark" ? "light" : "dark"

  return (
    <Button
      type="button"
      variant="outline"
      size={size ?? "icon"}
      aria-label={
        resolvedMode === "dark" ? "Switch to light mode" : "Switch to dark mode"
      }
      data-slot="theme-toggle"
      data-variant="icon"
      onClick={() => commitTheme(nextIconMode)}
      className={className}
    >
      {resolvedMode === "dark" ? <SunIcon /> : <MoonIcon />}
    </Button>
  )
}
