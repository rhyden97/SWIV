import * as React from "react"
import { MoreHorizontalIcon, type LucideIcon } from "lucide-react"

import { useIsDesktop } from "@/lib/use-media-query"
import { cn } from "@/lib/utils"
import { ActionSheet, type ActionSheetItem } from "@/components/ui/action-sheet"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { AppBreadcrumbs } from "@/components/blocks/app-shell/breadcrumbs"
import {
  defaultRenderLink,
  type BreadcrumbSegment,
  type RenderLinkFn,
} from "@/components/blocks/app-shell/types"

export interface PageHeaderAction {
  id: string
  label: string
  description?: string
  icon?: LucideIcon
  variant?: "default" | "secondary" | "outline" | "ghost" | "destructive"
  disabled?: boolean
  href?: string
  onClick?: () => void
}

export interface PageHeaderProps {
  title: React.ReactNode
  description?: React.ReactNode
  badge?: React.ReactNode
  breadcrumbs?: BreadcrumbSegment[]
  renderLink?: RenderLinkFn
  primaryAction?: PageHeaderAction
  secondaryActions?: PageHeaderAction[]
  extra?: React.ReactNode
  forceMode?: "auto" | "desktop" | "mobile"
  breakpointPx?: number
  className?: string
}

function renderActionButton(
  action: PageHeaderAction,
  renderLink: RenderLinkFn,
  fullWidth: boolean
) {
  const Icon = action.icon
  const buttonClass = cn(fullWidth && "min-h-11 w-full")

  if (action.href) {
    return (
      <Button
        key={action.id}
        variant={action.variant ?? "default"}
        disabled={action.disabled}
        className={buttonClass}
        nativeButton={false}
        render={(buttonProps) =>
          renderLink({
            href: action.href!,
            className: buttonProps.className,
            onClick: action.onClick
              ? () => {
                  action.onClick?.()
                }
              : undefined,
            children: (
              <>
                {Icon ? <Icon data-icon="inline-start" /> : null}
                <span>{action.label}</span>
              </>
            ),
          }) as React.ReactElement
        }
      />
    )
  }

  return (
    <Button
      key={action.id}
      type="button"
      variant={action.variant ?? "default"}
      disabled={action.disabled}
      onClick={action.onClick}
      className={buttonClass}
    >
      {Icon ? <Icon data-icon="inline-start" /> : null}
      <span>{action.label}</span>
    </Button>
  )
}

/**
 * Adaptive page header: displays inline title + action row on desktop and
 * collapses secondary actions into an ActionSheet with a full-width primary
 * action on mobile viewports.
 */
export function PageHeader({
  title,
  description,
  badge,
  breadcrumbs,
  renderLink = defaultRenderLink,
  primaryAction,
  secondaryActions = [],
  extra,
  forceMode = "auto",
  breakpointPx = 768,
  className,
}: PageHeaderProps) {
  const isDesktop = useIsDesktop(breakpointPx, true)
  const useDesktopLayout =
    forceMode === "desktop" ? true : forceMode === "mobile" ? false : isDesktop

  const sheetItems: ActionSheetItem[] = React.useMemo(
    () =>
      secondaryActions.map((action) => ({
        id: action.id,
        label: action.label,
        description: action.description,
        icon: action.icon,
        variant: action.variant === "destructive" ? "destructive" : "default",
        disabled: action.disabled,
        onSelect: () => {
          action.onClick?.()
        },
      })),
    [secondaryActions]
  )

  return (
    <header
      data-slot="page-header"
      data-mode={useDesktopLayout ? "desktop" : "mobile"}
      className={cn("flex w-full min-w-0 flex-col gap-3", className)}
    >
      {breadcrumbs && breadcrumbs.length > 0 ? (
        <AppBreadcrumbs segments={breadcrumbs} renderLink={renderLink} />
      ) : null}

      <div
        className={cn(
          "flex min-w-0 gap-3",
          useDesktopLayout
            ? "flex-row items-start justify-between"
            : "flex-col"
        )}
      >
        <div className="flex min-w-0 flex-1 items-start justify-between gap-2">
          <div className="flex min-w-0 flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                {title}
              </h1>
              {badge ? (
                typeof badge === "string" || typeof badge === "number" ? (
                  <Badge variant="secondary">{badge}</Badge>
                ) : (
                  badge
                )
              ) : null}
            </div>
            {description ? (
              <p className="text-sm text-muted-foreground">{description}</p>
            ) : null}
          </div>

          {!useDesktopLayout && secondaryActions.length > 0 ? (
            <ActionSheet
              forceMode="drawer"
              title="Page actions"
              trigger={
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label="More page actions"
                  className="min-h-11 min-w-11 shrink-0"
                >
                  <MoreHorizontalIcon />
                </Button>
              }
              groups={[{ id: "secondary", items: sheetItems }]}
            />
          ) : null}
        </div>

        {useDesktopLayout ? (
          (extra || secondaryActions.length > 0 || primaryAction) ? (
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              {extra}
              {secondaryActions.map((action) =>
                renderActionButton(
                  { ...action, variant: action.variant ?? "outline" },
                  renderLink,
                  false
                )
              )}
              {primaryAction
                ? renderActionButton(primaryAction, renderLink, false)
                : null}
            </div>
          ) : null
        ) : (
          (extra || primaryAction) ? (
            <div className="flex w-full flex-col gap-2">
              {extra}
              {primaryAction
                ? renderActionButton(primaryAction, renderLink, true)
                : null}
            </div>
          ) : null
        )}
      </div>
    </header>
  )
}
