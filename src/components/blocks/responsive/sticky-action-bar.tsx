import * as React from "react"

import { cn } from "@/lib/utils"

export interface StickyActionBarProps {
  visible?: boolean
  summary: React.ReactNode
  actions: React.ReactNode
  contained?: boolean
  className?: string
}

export function StickyActionBar({
  visible = true,
  summary,
  actions,
  contained = false,
  className,
}: StickyActionBarProps) {
  if (!visible) return null

  return (
    <div
      role="region"
      aria-label="Action bar"
      data-slot="sticky-action-bar"
      className={cn(
        "w-full",
        contained
          ? "sticky bottom-2 z-20"
          : "fixed inset-x-0 bottom-0 z-40 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))]",
        className
      )}
    >
      <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 rounded-xl border-[length:var(--border-width)] border-border bg-popover/95 px-4 py-3 text-popover-foreground shadow-lg backdrop-blur-md">
        <div className="min-w-0 text-sm font-medium text-foreground">
          {summary}
        </div>
        <div className="flex flex-wrap items-center gap-2">{actions}</div>
      </div>
    </div>
  )
}
