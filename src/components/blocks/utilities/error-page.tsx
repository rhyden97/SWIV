import {
  FileQuestionIcon,
  ServerCrashIcon,
  ShieldBanIcon,
  WrenchIcon,
  type LucideIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  BackgroundPattern,
  resolveBackgroundProps,
  type BackgroundInput,
} from "@/components/blocks/backgrounds/background-pattern"
import {
  defaultRenderLink,
  type RenderLinkFn,
} from "@/components/blocks/app-shell/types"

export type ErrorPageVariant = "404" | "403" | "500" | "maintenance"

export interface ErrorPageAction {
  label: string
  href?: string
  onClick?: () => void
}

export interface ErrorPageProps {
  variant?: ErrorPageVariant
  code?: string
  title?: string
  description?: string
  referenceId?: string
  primaryAction?: ErrorPageAction
  secondaryAction?: ErrorPageAction
  background?: BackgroundInput
  contained?: boolean
  renderLink?: RenderLinkFn
  className?: string
}

const ERROR_VARIANT_CONFIG: Record<
  ErrorPageVariant,
  {
    code: string
    title: string
    description: string
    icon: LucideIcon
    iconClass: string
    badgeVariant: "secondary" | "warning" | "destructive" | "outline"
  }
> = {
  "404": {
    code: "404",
    title: "Page not found",
    description:
      "The workspace route you requested was moved, renamed, or no longer exists.",
    icon: FileQuestionIcon,
    iconClass: "bg-muted text-foreground",
    badgeVariant: "secondary",
  },
  "403": {
    code: "403",
    title: "Access restricted",
    description:
      "You do not have permission to view this resource. Contact your workspace administrator to request access.",
    icon: ShieldBanIcon,
    iconClass: "bg-warning/15 text-warning",
    badgeVariant: "warning",
  },
  "500": {
    code: "500",
    title: "Unexpected server error",
    description:
      "Our upstream service failed while processing this request. Retry in a few moments or share the reference ID below.",
    icon: ServerCrashIcon,
    iconClass: "bg-destructive/10 text-destructive",
    badgeVariant: "destructive",
  },
  maintenance: {
    code: "503",
    title: "Scheduled maintenance",
    description:
      "We are performing database upgrades to improve workspace performance. Service will resume shortly.",
    icon: WrenchIcon,
    iconClass: "bg-primary/10 text-primary",
    badgeVariant: "outline",
  },
}

export function ErrorPage({
  variant = "404",
  code,
  title,
  description,
  referenceId,
  primaryAction = { label: "Back to dashboard", href: "/" },
  secondaryAction,
  background,
  contained = false,
  renderLink = defaultRenderLink,
  className,
}: ErrorPageProps) {
  const preset = ERROR_VARIANT_CONFIG[variant]
  const Icon = preset.icon
  const backgroundProps = resolveBackgroundProps(background)

  const renderActionButton = (
    action: ErrorPageAction,
    btnVariant: "default" | "outline"
  ) => {
    if (action.href) {
      return renderLink({
        href: action.href,
        className: buttonVariants({ variant: btnVariant, size: "default" }),
        onClick: action.onClick
          ? (event) => {
              event.preventDefault()
              action.onClick?.()
            }
          : undefined,
        children: action.label,
      })
    }

    return (
      <Button type="button" variant={btnVariant} onClick={action.onClick}>
        {action.label}
      </Button>
    )
  }

  return (
    <section
      data-slot="error-page"
      data-variant={variant}
      className={cn(
        "relative flex w-full items-center justify-center overflow-hidden px-6 py-12 text-center",
        contained
          ? "rounded-2xl border-[length:var(--border-width)] border-border bg-card/70"
          : "min-h-[65vh] bg-background",
        className
      )}
    >
      {backgroundProps ? <BackgroundPattern {...backgroundProps} /> : null}
      <div className="relative z-10 mx-auto flex max-w-md flex-col items-center gap-4">
        <div
          className={cn(
            "flex size-14 items-center justify-center rounded-2xl border-[length:var(--border-width)] border-border",
            preset.iconClass
          )}
        >
          <Icon className="size-6" />
        </div>

        <Badge
          variant={preset.badgeVariant}
          className="font-mono text-xs tabular-nums"
        >
          Status {code ?? preset.code}
        </Badge>

        <div className="flex flex-col gap-2">
          <h1 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {title ?? preset.title}
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            {description ?? preset.description}
          </p>
        </div>

        {referenceId ? (
          <div className="rounded-md border-[length:var(--border-width)] border-border bg-muted/50 px-3 py-1.5 font-mono text-xs text-muted-foreground">
            Reference:{" "}
            <span className="font-semibold text-foreground">{referenceId}</span>
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          {primaryAction ? renderActionButton(primaryAction, "default") : null}
          {secondaryAction
            ? renderActionButton(secondaryAction, "outline")
            : null}
        </div>
      </div>
    </section>
  )
}
