import * as React from "react"

import { cn } from "@/lib/utils"
import { AppNavbar, type AppNavbarProps } from "@/components/blocks/app-shell/navbar"
import { AppSidebar } from "@/components/blocks/app-shell/sidebar"
import { BottomNav } from "@/components/blocks/responsive/bottom-nav"
import type {
  BreadcrumbSegment,
  NavGroup,
  NavItem,
  NavUser,
  NotificationItem,
  RenderLinkFn,
} from "@/components/blocks/app-shell/types"

export interface AppShellProps {
  groups: NavGroup[]
  activeHref?: string
  brand?: React.ReactNode
  brandCollapsed?: React.ReactNode
  sidebarFooter?: React.ReactNode
  breadcrumbs?: BreadcrumbSegment[]
  navbarTitle?: React.ReactNode
  navbarActions?: React.ReactNode
  user?: NavUser
  notifications?: NotificationItem[]
  onNotificationClick?: (item: NotificationItem) => void
  onMarkAllRead?: () => void
  onUserAction?: AppNavbarProps["onUserAction"]
  onNavigate?: (item: NavItem) => void
  renderLink?: RenderLinkFn
  searchValue?: string
  onSearchChange?: (value: string) => void
  searchPlaceholder?: string
  showSearch?: boolean
  themeMode?: "light" | "dark"
  onToggleTheme?: () => void
  collapsed?: boolean
  defaultCollapsed?: boolean
  onCollapsedChange?: (collapsed: boolean) => void
  mobileOpen?: boolean
  onMobileOpenChange?: (open: boolean) => void
  mobileBottomNavItems?: NavItem[]
  contained?: boolean
  className?: string
  contentClassName?: string
  children: React.ReactNode
}

export function AppShell({
  groups,
  activeHref,
  brand,
  brandCollapsed,
  sidebarFooter,
  breadcrumbs,
  navbarTitle,
  navbarActions,
  user,
  notifications,
  onNotificationClick,
  onMarkAllRead,
  onUserAction,
  onNavigate,
  renderLink,
  searchValue,
  onSearchChange,
  searchPlaceholder,
  showSearch = true,
  themeMode,
  onToggleTheme,
  collapsed: controlledCollapsed,
  defaultCollapsed = false,
  onCollapsedChange,
  mobileOpen: controlledMobileOpen,
  onMobileOpenChange,
  mobileBottomNavItems,
  contained = false,
  className,
  contentClassName,
  children,
}: AppShellProps) {
  const [uncontrolledCollapsed, setUncontrolledCollapsed] =
    React.useState(defaultCollapsed)
  const [uncontrolledMobileOpen, setUncontrolledMobileOpen] =
    React.useState(false)

  const collapsed = controlledCollapsed ?? uncontrolledCollapsed
  const mobileOpen = controlledMobileOpen ?? uncontrolledMobileOpen

  const handleToggleCollapse = () => {
    const next = !collapsed
    if (controlledCollapsed === undefined) {
      setUncontrolledCollapsed(next)
    }
    onCollapsedChange?.(next)
  }

  const handleMobileOpenChange = (next: boolean) => {
    if (controlledMobileOpen === undefined) {
      setUncontrolledMobileOpen(next)
    }
    onMobileOpenChange?.(next)
  }

  return (
    <div
      data-slot="app-shell"
      className={cn(
        "flex w-full bg-background text-foreground",
        contained
          ? "min-h-[540px] overflow-hidden rounded-xl border-[length:var(--border-width)] border-border shadow-sm"
          : "min-h-screen",
        className
      )}
    >
      <AppSidebar
        groups={groups}
        activeHref={activeHref}
        brand={brand}
        brandCollapsed={brandCollapsed}
        footer={sidebarFooter}
        collapsed={collapsed}
        onToggleCollapse={handleToggleCollapse}
        mobileOpen={mobileOpen}
        onMobileOpenChange={handleMobileOpenChange}
        onNavigate={onNavigate}
        renderLink={renderLink}
        contained={contained}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <AppNavbar
          breadcrumbs={breadcrumbs}
          title={navbarTitle}
          renderLink={renderLink}
          onOpenMobileMenu={() => handleMobileOpenChange(true)}
          onToggleSidebar={handleToggleCollapse}
          searchValue={searchValue}
          onSearchChange={onSearchChange}
          searchPlaceholder={searchPlaceholder}
          showSearch={showSearch}
          notifications={notifications}
          onNotificationClick={onNotificationClick}
          onMarkAllRead={onMarkAllRead}
          themeMode={themeMode}
          onToggleTheme={onToggleTheme}
          user={user}
          onUserAction={onUserAction}
          actions={navbarActions}
        />

        <main
          className={cn(
            "flex-1 p-[var(--space-section)]",
            mobileBottomNavItems && !contained && "pb-20 lg:pb-[var(--space-section)]",
            contentClassName
          )}
        >
          {children}
        </main>

        {mobileBottomNavItems && mobileBottomNavItems.length > 0 ? (
          <BottomNav
            items={mobileBottomNavItems}
            activeHref={activeHref}
            onNavigate={onNavigate}
            onMoreClick={() => handleMobileOpenChange(true)}
            renderLink={renderLink}
            contained={contained}
          />
        ) : null}
      </div>
    </div>
  )
}
