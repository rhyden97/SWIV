import * as React from "react"
import type { LucideIcon } from "lucide-react"

import { useIsDesktop } from "@/lib/use-media-query"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Separator } from "@/components/ui/separator"

export interface ActionSheetItem {
  id: string
  label: string
  description?: string
  icon?: LucideIcon
  variant?: "default" | "destructive"
  disabled?: boolean
  onSelect: () => void
}

export interface ActionSheetGroup {
  id: string
  label?: string
  items: ActionSheetItem[]
}

export interface ActionSheetProps {
  trigger: React.ReactElement
  title?: string
  description?: string
  groups: ActionSheetGroup[]
  align?: "start" | "center" | "end"
  cancelLabel?: string
  forceMode?: "auto" | "menu" | "drawer"
  breakpointPx?: number
}

export function ActionSheet({
  trigger,
  title = "Actions",
  description,
  groups,
  align = "end",
  cancelLabel = "Cancel",
  forceMode = "auto",
  breakpointPx = 768,
}: ActionSheetProps) {
  const isDesktop = useIsDesktop(breakpointPx, true)
  const [drawerOpen, setDrawerOpen] = React.useState(false)

  const useDesktopMenu =
    forceMode === "menu" ? true : forceMode === "drawer" ? false : isDesktop

  if (useDesktopMenu) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger render={trigger} />
        <DropdownMenuContent align={align} className="min-w-48">
          {groups.map((group, groupIndex) => (
            <React.Fragment key={group.id}>
              {groupIndex > 0 ? <DropdownMenuSeparator /> : null}
              <DropdownMenuGroup>
                {group.label ? (
                  <DropdownMenuLabel>{group.label}</DropdownMenuLabel>
                ) : null}
                {group.items.map((item) => {
                  const Icon = item.icon
                  return (
                    <DropdownMenuItem
                      key={item.id}
                      variant={item.variant}
                      disabled={item.disabled}
                      onClick={item.onSelect}
                    >
                      {Icon ? <Icon /> : null}
                      <span>{item.label}</span>
                    </DropdownMenuItem>
                  )
                })}
              </DropdownMenuGroup>
            </React.Fragment>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    )
  }

  return (
    <Drawer open={drawerOpen} onOpenChange={setDrawerOpen}>
      <DrawerTrigger render={trigger} />
      <DrawerContent showCloseButton={false}>
        <DrawerHeader className="pr-0">
          <DrawerTitle>{title}</DrawerTitle>
          {description ? (
            <DrawerDescription>{description}</DrawerDescription>
          ) : null}
        </DrawerHeader>

        <div className="flex flex-col gap-3">
          {groups.map((group, groupIndex) => (
            <React.Fragment key={group.id}>
              {groupIndex > 0 ? <Separator /> : null}
              <div className="flex flex-col gap-1.5">
                {group.label ? (
                  <div className="px-2 text-xs font-medium text-muted-foreground">
                    {group.label}
                  </div>
                ) : null}
                {group.items.map((item) => {
                  const Icon = item.icon
                  const isDestructive = item.variant === "destructive"
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={item.disabled}
                      onClick={() => {
                        setDrawerOpen(false)
                        item.onSelect()
                      }}
                      className={cn(
                        "flex min-h-11 w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors outline-none cursor-pointer focus-visible:ring-3 focus-visible:ring-ring/35 disabled:pointer-events-none disabled:opacity-50",
                        isDestructive
                          ? "text-destructive hover:bg-destructive/10 active:bg-destructive/15"
                          : "text-foreground hover:bg-accent active:bg-accent"
                      )}
                    >
                      {Icon ? (
                        <Icon
                          className={cn(
                            "size-4 shrink-0",
                            isDestructive
                              ? "text-destructive"
                              : "text-muted-foreground"
                          )}
                        />
                      ) : null}
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="truncate">{item.label}</span>
                        {item.description ? (
                          <span className="truncate text-xs font-normal text-muted-foreground">
                            {item.description}
                          </span>
                        ) : null}
                      </span>
                    </button>
                  )
                })}
              </div>
            </React.Fragment>
          ))}
        </div>

        <DrawerFooter>
          <DrawerClose render={<Button variant="outline" className="w-full" />}>
            {cancelLabel}
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
