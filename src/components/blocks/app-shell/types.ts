import * as React from "react"
import type { LucideIcon } from "lucide-react"

export interface RenderLinkProps {
  href: string
  className?: string
  children: React.ReactNode
  onClick?: (event: React.MouseEvent) => void
  "aria-current"?: "page"
  "aria-label"?: string
  "data-active"?: boolean
}

export type RenderLinkFn = (props: RenderLinkProps) => React.ReactNode

export interface NavItem {
  id: string
  label: string
  href: string
  icon?: LucideIcon
  badge?: string | number
  active?: boolean
  disabled?: boolean
}

export interface NavGroup {
  id: string
  label?: string
  items: NavItem[]
}

export interface NavUser {
  name: string
  email: string
  avatarUrl?: string
  role?: string
}

export interface NotificationItem {
  id: string
  title: string
  description?: string
  time: string
  unread?: boolean
}

export interface BreadcrumbSegment {
  label: string
  href?: string
}

export function defaultRenderLink({
  href,
  className,
  children,
  onClick,
  ...rest
}: RenderLinkProps): React.ReactNode {
  return React.createElement(
    "a",
    { href, className, onClick, ...rest },
    children
  )
}
