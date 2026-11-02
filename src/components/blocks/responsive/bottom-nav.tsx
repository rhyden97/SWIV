import { MenuIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import {
  defaultRenderLink,
  type NavItem,
  type RenderLinkFn,
} from "@/components/blocks/app-shell/types"

export interface BottomNavProps {
  items: NavItem[]
  activeHref?: string
  onNavigate?: (item: NavItem) => void
  onMoreClick?: () => void
  moreLabel?: string
  renderLink?: RenderLinkFn
  contained?: boolean
  className?: string
}

export function BottomNav({
  items,
  activeHref,
  onNavigate,
  onMoreClick,
  moreLabel = "More",
  renderLink = defaultRenderLink,
  contained = false,
  className,
}: BottomNavProps) {
  const visibleItems = items.slice(0, onMoreClick ? 4 : 5)

  return (
    <nav
      aria-label="Mobile navigation"
      data-slot="bottom-nav"
      className={cn(
        "w-full border-t-[length:var(--border-width)] border-border bg-card/95 backdrop-blur-md",
        contained
          ? "rounded-b-xl"
          : "fixed inset-x-0 bottom-0 z-40 pb-[env(safe-area-inset-bottom,0px)] lg:hidden",
        className
      )}
    >
      <ul className="mx-auto flex max-w-lg items-stretch justify-around px-1 py-1">
        {visibleItems.map((item) => {
          const Icon = item.icon
          const isActive = item.active ?? item.href === activeHref

          return (
            <li key={item.id} className="min-w-0 flex-1">
              {renderLink({
                href: item.href,
                "aria-current": isActive ? "page" : undefined,
                "data-active": isActive || undefined,
                onClick: onNavigate
                  ? (event) => {
                      event.preventDefault()
                      onNavigate(item)
                    }
                  : undefined,
                className: cn(
                  "relative flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-lg px-2 py-1 text-[11px] font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/35",
                  isActive
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground",
                  item.disabled && "pointer-events-none opacity-50"
                ),
                children: (
                  <>
                    <span className="relative flex items-center justify-center">
                      {Icon ? <Icon className="size-4" /> : null}
                      {item.badge !== undefined ? (
                        <span className="absolute -top-1.5 -right-2.5 flex min-w-4 items-center justify-center rounded-full bg-primary px-1 font-mono text-[9px] font-semibold text-primary-foreground tabular-nums">
                          {item.badge}
                        </span>
                      ) : null}
                    </span>
                    <span className="max-w-full truncate">{item.label}</span>
                  </>
                ),
              })}
            </li>
          )
        })}

        {onMoreClick ? (
          <li className="min-w-0 flex-1">
            <button
              type="button"
              onClick={onMoreClick}
              className="flex min-h-12 w-full flex-col items-center justify-center gap-0.5 rounded-lg px-2 py-1 text-[11px] font-medium text-muted-foreground transition-colors outline-none cursor-pointer hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/35"
            >
              <MenuIcon className="size-4" />
              <span className="max-w-full truncate">{moreLabel}</span>
            </button>
          </li>
        ) : null}
      </ul>
    </nav>
  )
}
