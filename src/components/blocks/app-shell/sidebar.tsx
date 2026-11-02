import * as React from "react"
import { PanelLeftCloseIcon, PanelLeftOpenIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import {
  defaultRenderLink,
  type NavGroup,
  type NavItem,
  type RenderLinkFn,
} from "@/components/blocks/app-shell/types"

export interface AppSidebarProps {
  groups: NavGroup[]
  activeHref?: string
  brand?: React.ReactNode
  brandCollapsed?: React.ReactNode
  footer?: React.ReactNode
  collapsed?: boolean
  onToggleCollapse?: () => void
  mobileOpen?: boolean
  onMobileOpenChange?: (open: boolean) => void
  onNavigate?: (item: NavItem) => void
  renderLink?: RenderLinkFn
  contained?: boolean
  className?: string
}

interface SidebarContentProps {
  groups: NavGroup[]
  activeHref?: string
  brand?: React.ReactNode
  brandCollapsed?: React.ReactNode
  footer?: React.ReactNode
  collapsed: boolean
  onToggleCollapse?: () => void
  onNavigate?: (item: NavItem) => void
  onAfterNavigate?: () => void
  renderLink: RenderLinkFn
  isMobile?: boolean
}

function SidebarBody({
  groups,
  activeHref,
  brand,
  brandCollapsed,
  footer,
  collapsed,
  onToggleCollapse,
  onNavigate,
  onAfterNavigate,
  renderLink,
  isMobile = false,
}: SidebarContentProps) {
  const isCompact = collapsed && !isMobile

  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <div
        className={cn(
          "flex h-14 shrink-0 items-center border-b-[length:var(--border-width)] border-sidebar-border px-3",
          isCompact ? "justify-center" : "justify-between gap-2"
        )}
      >
        <div className="flex min-w-0 items-center gap-2">
          {isCompact ? (brandCollapsed ?? brand) : brand}
        </div>
        {!isMobile && onToggleCollapse ? (
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onToggleCollapse}
            aria-label={isCompact ? "Expandir barra lateral" : "Contraer barra lateral"}
            className={cn(
              "text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
              isCompact && "hidden"
            )}
          >
            <PanelLeftCloseIcon />
          </Button>
        ) : null}
      </div>

      <nav
        aria-label="Navegación lateral"
        className="flex flex-1 flex-col gap-5 overflow-y-auto px-2.5 py-4"
      >
        {groups.map((group) => (
          <div key={group.id} className="flex flex-col gap-1">
            {group.label && !isCompact ? (
              <div className="px-2.5 pb-1 text-[11px] font-semibold tracking-wider text-sidebar-foreground/55 uppercase">
                {group.label}
              </div>
            ) : null}
            <div className="flex flex-col gap-0.5">
              {group.items.map((item) => {
                const Icon = item.icon
                const isActive =
                  item.active ?? (activeHref ? activeHref === item.href : false)

                const linkClassName = cn(
                  "group/nav-item flex h-[var(--control-height-sm)] items-center gap-2.5 rounded-md px-2.5 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring",
                  isCompact && "justify-center px-0",
                  item.disabled && "pointer-events-none opacity-45",
                  isActive
                    ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-xs"
                    : "text-sidebar-foreground/85 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                )

                const linkContent = (
                  <>
                    {Icon ? (
                      <Icon className="size-4 shrink-0" />
                    ) : (
                      <span className="size-1.5 shrink-0 rounded-full bg-current opacity-60" />
                    )}
                    {!isCompact ? (
                      <span className="min-w-0 flex-1 truncate">
                        {item.label}
                      </span>
                    ) : null}
                    {!isCompact && item.badge !== undefined ? (
                      <Badge
                        variant={isActive ? "secondary" : "outline"}
                        className="h-5 px-1.5 text-[10px]"
                      >
                        {item.badge}
                      </Badge>
                    ) : null}
                  </>
                )

                const renderedLink = renderLink({
                  href: item.href,
                  className: linkClassName,
                  "aria-current": isActive ? "page" : undefined,
                  "aria-label": isCompact ? item.label : undefined,
                  "data-active": isActive || undefined,
                  onClick: (event) => {
                    if (onNavigate) {
                      event.preventDefault()
                      onNavigate(item)
                    }
                    onAfterNavigate?.()
                  },
                  children: linkContent,
                })

                if (isCompact) {
                  return (
                    <Tooltip key={item.id}>
                      <TooltipTrigger
                        render={renderedLink as React.ReactElement}
                      />
                      <TooltipContent side="right">
                        {item.label}
                      </TooltipContent>
                    </Tooltip>
                  )
                }

                return (
                  <React.Fragment key={item.id}>
                    {renderedLink}
                  </React.Fragment>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      {isCompact && onToggleCollapse ? (
        <div className="flex justify-center border-t-[length:var(--border-width)] border-sidebar-border p-2">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onToggleCollapse}
            aria-label="Expand sidebar"
            className="text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
          >
            <PanelLeftOpenIcon />
          </Button>
        </div>
      ) : null}

      {footer ? (
        <>
          <Separator className="bg-sidebar-border" />
          <div className={cn("p-3", isCompact && "flex justify-center px-2")}>
            {footer}
          </div>
        </>
      ) : null}
    </div>
  )
}

export function AppSidebar({
  groups,
  activeHref,
  brand,
  brandCollapsed,
  footer,
  collapsed = false,
  onToggleCollapse,
  mobileOpen = false,
  onMobileOpenChange,
  onNavigate,
  renderLink = defaultRenderLink,
  contained = false,
  className,
}: AppSidebarProps) {
  const handleAfterNavigate = () => {
    onMobileOpenChange?.(false)
  }

  return (
    <>
      <aside
        data-slot="app-sidebar"
        data-collapsed={collapsed || undefined}
        className={cn(
          "hidden shrink-0 border-r-[length:var(--border-width)] border-sidebar-border bg-sidebar transition-[width] duration-200 md:flex md:flex-col",
          contained ? "h-full" : "sticky top-0 h-screen",
          collapsed ? "w-16" : "w-64",
          className
        )}
      >
        <SidebarBody
          groups={groups}
          activeHref={activeHref}
          brand={brand}
          brandCollapsed={brandCollapsed}
          footer={footer}
          collapsed={collapsed}
          onToggleCollapse={onToggleCollapse}
          onNavigate={onNavigate}
          onAfterNavigate={handleAfterNavigate}
          renderLink={renderLink}
        />
      </aside>

      <Sheet open={mobileOpen} onOpenChange={onMobileOpenChange}>
        <SheetContent
          side="left"
          showCloseButton={false}
          className="w-72 border-sidebar-border bg-sidebar p-0 text-sidebar-foreground"
        >
          <SheetHeader className="sr-only">
            <SheetTitle>Navigation menu</SheetTitle>
            <SheetDescription>Primary application navigation</SheetDescription>
          </SheetHeader>
          <SidebarBody
            groups={groups}
            activeHref={activeHref}
            brand={brand}
            brandCollapsed={brandCollapsed}
            footer={footer}
            collapsed={false}
            onNavigate={onNavigate}
            onAfterNavigate={handleAfterNavigate}
            renderLink={renderLink}
            isMobile
          />
        </SheetContent>
      </Sheet>
    </>
  )
}
