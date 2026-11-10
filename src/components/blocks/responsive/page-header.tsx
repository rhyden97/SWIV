import * as React from "react"
import type { LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  defaultRenderLink,
  type RenderLinkFn,
} from "@/lib/render-link"

export interface PageHeaderAction {
  id: string
  label: string
  icon?: LucideIcon
  variant?: "default" | "secondary" | "outline" | "ghost" | "destructive"
  disabled?: boolean
  href?: string
  onClick?: () => void
}

export interface PageHeaderProps {
  title: React.ReactNode
  primaryAction?: PageHeaderAction
  secondaryActions?: PageHeaderAction[]
  extra?: React.ReactNode
  renderLink?: RenderLinkFn
  className?: string
}

function ActionButton({
  action,
  renderLink,
}: {
  action: PageHeaderAction
  renderLink: RenderLinkFn
}) {
  const Icon = action.icon

  if (action.href) {
    return (
      <Button
        variant={action.variant ?? "default"}
        disabled={action.disabled}
        nativeButton={false}
        render={(buttonProps) =>
          renderLink({
            href: action.href!,
            className: buttonProps.className,
            onClick: action.onClick ? () => action.onClick?.() : undefined,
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
      type="button"
      variant={action.variant ?? "default"}
      disabled={action.disabled}
      onClick={action.onClick}
    >
      {Icon ? <Icon data-icon="inline-start" /> : null}
      {action.label}
    </Button>
  )
}

/**
 * Cabecera de página: título grande, acciones a la derecha y una regla.
 * Sin subtítulo, badge ni migas: el título sostiene la jerarquía.
 */
export function PageHeader({
  title,
  primaryAction,
  secondaryActions = [],
  extra,
  renderLink = defaultRenderLink,
  className,
}: PageHeaderProps) {
  return (
    <header
      className={cn(
        "flex flex-col gap-5 border-b-[length:var(--border-width)] border-border pb-5",
        className,
      )}
    >
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <h1 className="max-w-[17ch] text-balance text-[2rem] font-semibold leading-[0.98] tracking-[-0.035em] text-foreground sm:text-[2.6rem] lg:text-[3rem]">
          {title}
        </h1>

        {extra || secondaryActions.length > 0 || primaryAction ? (
          <div className="flex flex-wrap items-center gap-2">
            {extra}
            {secondaryActions.map((action) => (
              <ActionButton key={action.id} action={action} renderLink={renderLink} />
            ))}
            {primaryAction ? (
              <ActionButton action={primaryAction} renderLink={renderLink} />
            ) : null}
          </div>
        ) : null}
      </div>
    </header>
  )
}
