import * as React from "react"
import {
  BellIcon,
  LogOutIcon,
  MenuIcon,
  MoonIcon,
  PanelLeftIcon,
  SearchIcon,
  SettingsIcon,
  SunIcon,
  UserIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { AppBreadcrumbs } from "@/components/blocks/app-shell/breadcrumbs"
import type {
  BreadcrumbSegment,
  NavUser,
  NotificationItem,
  RenderLinkFn,
} from "@/components/blocks/app-shell/types"

export interface AppNavbarProps {
  breadcrumbs?: BreadcrumbSegment[]
  title?: React.ReactNode
  renderLink?: RenderLinkFn
  onOpenMobileMenu?: () => void
  onToggleSidebar?: () => void
  searchValue?: string
  onSearchChange?: (value: string) => void
  searchPlaceholder?: string
  showSearch?: boolean
  notifications?: NotificationItem[]
  onNotificationClick?: (item: NotificationItem) => void
  onMarkAllRead?: () => void
  themeMode?: "light" | "dark"
  onToggleTheme?: () => void
  user?: NavUser
  onUserAction?: (action: "profile" | "settings" | "logout") => void
  actions?: React.ReactNode
  className?: string
}

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
}

export function AppNavbar({
  breadcrumbs,
  title,
  renderLink,
  onOpenMobileMenu,
  onToggleSidebar,
  searchValue,
  onSearchChange,
  searchPlaceholder = "Buscar…",
  showSearch = true,
  notifications = [],
  onNotificationClick,
  onMarkAllRead,
  themeMode,
  onToggleTheme,
  user,
  onUserAction,
  actions,
  className,
}: AppNavbarProps) {
  const unreadCount = notifications.filter((item) => item.unread).length

  return (
    <header
      data-slot="app-navbar"
      className={cn(
        "@container flex h-14 shrink-0 items-center justify-between gap-3 border-b-[length:var(--border-width)] border-border bg-card/90 px-4 backdrop-blur-sm",
        className
      )}
    >
      <div className="flex min-w-0 flex-1 items-center gap-2.5">
        {onOpenMobileMenu ? (
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onOpenMobileMenu}
            aria-label="Abrir menú de navegación"
            className="md:hidden"
          >
            <MenuIcon />
          </Button>
        ) : null}

        {onToggleSidebar ? (
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onToggleSidebar}
            aria-label="Mostrar u ocultar barra lateral"
            className="hidden md:inline-flex"
          >
            <PanelLeftIcon />
          </Button>
        ) : null}

        <div className="min-w-0 flex-1 overflow-hidden">
          {breadcrumbs && breadcrumbs.length > 0 ? (
            <AppBreadcrumbs
              segments={breadcrumbs}
              renderLink={renderLink}
              className="[&_ol]:flex-nowrap [&_ol]:overflow-hidden [&_li]:shrink-0 [&>ol>li:last-child]:min-w-0 [&>ol>li:last-child]:truncate"
            />
          ) : title ? (
            <div className="truncate font-display text-sm font-semibold">
              {title}
            </div>
          ) : null}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {showSearch ? (
          <div className="hidden w-48 @[44rem]:block">
            <InputGroup className="h-[var(--control-height-sm)]">
              <InputGroupAddon align="inline-start">
                <SearchIcon />
              </InputGroupAddon>
              <InputGroupInput
                type="search"
                value={searchValue}
                onChange={(event) => onSearchChange?.(event.target.value)}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
              />
            </InputGroup>
          </div>
        ) : null}

        {actions}

        {onToggleTheme ? (
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onToggleTheme}
            aria-label={
              themeMode === "dark"
                ? "Switch to light mode"
                : "Switch to dark mode"
            }
          >
            {themeMode === "dark" ? <SunIcon /> : <MoonIcon />}
          </Button>
        ) : null}

        {notifications.length > 0 ? (
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Abrir notificaciones"
                  className="relative"
                />
              }
            >
              <BellIcon />
              {unreadCount > 0 ? (
                <span
                  aria-hidden="true"
                  className="absolute top-1.5 right-1.5 size-2 rounded-full bg-primary"
                />
              ) : null}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80">
              <div className="flex items-center justify-between px-2 py-1.5">
                <DropdownMenuLabel className="p-0">
                  Notificaciones ({unreadCount} sin leer)
                </DropdownMenuLabel>
                {onMarkAllRead && unreadCount > 0 ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={onMarkAllRead}
                    className="h-6 px-2 text-xs"
                  >
                    Marcar leídas
                  </Button>
                ) : null}
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                {notifications.map((item) => (
                  <DropdownMenuItem
                    key={item.id}
                    onClick={() => onNotificationClick?.(item)}
                    className="flex flex-col items-start gap-0.5 py-2"
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span className="truncate font-medium text-foreground">
                        {item.title}
                      </span>
                      <span className="shrink-0 text-[11px] text-muted-foreground">
                        {item.time}
                      </span>
                    </div>
                    {item.description ? (
                      <span className="line-clamp-1 text-xs text-muted-foreground">
                        {item.description}
                      </span>
                    ) : null}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : null}

        {user ? (
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label="Abrir menú de usuario"
                  className="gap-2 pl-1.5 pr-2"
                />
              }
            >
              <Avatar className="size-7">
                {user.avatarUrl ? (
                  <AvatarImage src={user.avatarUrl} alt={user.name} />
                ) : null}
                <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
              </Avatar>
              <span className="hidden max-w-28 truncate text-sm font-medium md:inline">
                {user.name}
              </span>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuGroup>
                <DropdownMenuLabel className="flex flex-col gap-0.5">
                  <span className="truncate text-sm font-medium text-foreground">
                    {user.name}
                  </span>
                  <span className="truncate text-xs font-normal text-muted-foreground">
                    {user.email}
                  </span>
                </DropdownMenuLabel>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem onClick={() => onUserAction?.("profile")}>
                  <UserIcon />
                  Perfil
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onUserAction?.("settings")}>
                  <SettingsIcon />
                  Ajustes
                </DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem
                  variant="destructive"
                  onClick={() => onUserAction?.("logout")}
                >
                  <LogOutIcon />
                  Cerrar sesión
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : null}
      </div>
    </header>
  )
}
