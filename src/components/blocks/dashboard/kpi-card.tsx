import * as React from "react"
import {
  ArrowDownRightIcon,
  ArrowUpRightIcon,
  MinusIcon,
  type LucideIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

export type KpiTrendDirection = "up" | "down" | "neutral"

export interface KpiCardProps {
  label: string
  value: string | number
  delta?: string
  trend?: KpiTrendDirection
  hint?: string
  icon?: LucideIcon
  isLoading?: boolean
  className?: string
}

export function KpiCard({
  label,
  value,
  delta,
  trend = "neutral",
  hint,
  icon: Icon,
  isLoading = false,
  className,
}: KpiCardProps) {
  const badgeVariant =
    trend === "up"
      ? "success"
      : trend === "down"
        ? "destructive"
        : "secondary"

  const TrendIcon =
    trend === "up"
      ? ArrowUpRightIcon
      : trend === "down"
        ? ArrowDownRightIcon
        : MinusIcon

  return (
    <Card data-slot="kpi-card" className={cn("py-4", className)}>
      <CardContent className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-sm font-medium text-muted-foreground">
            {label}
          </span>
          {Icon ? (
            <span className="flex size-8 shrink-0 items-center justify-center rounded-md border-[length:var(--border-width)] border-border bg-muted/60 text-muted-foreground">
              <Icon className="size-4" />
            </span>
          ) : null}
        </div>

        {isLoading ? (
          <div className="flex flex-col gap-2">
            <Skeleton className="h-8 w-28" />
            <Skeleton className="h-5 w-36" />
          </div>
        ) : (
          <div className="flex min-w-0 flex-col gap-2">
            <div className="font-display text-2xl font-bold tracking-tight tabular-nums">
              {value}
            </div>
            {delta || hint ? (
              <div className="flex flex-wrap items-center gap-2">
                {delta ? (
                  <Badge variant={badgeVariant}>
                    <TrendIcon />
                    <span>{delta}</span>
                  </Badge>
                ) : null}
                {hint ? (
                  <span className="text-xs text-muted-foreground">{hint}</span>
                ) : null}
              </div>
            ) : null}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export interface KpiGridProps {
  children: React.ReactNode
  columns?: 2 | 3 | 4
  className?: string
}

export function KpiGrid({
  children,
  columns = 4,
  className,
}: KpiGridProps) {
  const colClass =
    columns === 2
      ? "@md:grid-cols-2"
      : columns === 3
        ? "@md:grid-cols-2 @3xl:grid-cols-3"
        : "@md:grid-cols-2 @4xl:grid-cols-4"

  return (
    <div className="@container w-full">
      <div
        data-slot="kpi-grid"
        className={cn("grid grid-cols-1 gap-4", colClass, className)}
      >
        {children}
      </div>
    </div>
  )
}
