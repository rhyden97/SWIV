import * as React from "react"
import { InboxIcon } from "lucide-react"

import { useIsDesktop } from "@/lib/use-media-query"
import { cn } from "@/lib/utils"
import { Card, CardContent } from "@/components/ui/card"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"

export interface MasterDetailProps<TItem extends { id: string }> {
  items: TItem[]
  selectedId?: string | null
  defaultSelectedId?: string | null
  onSelect?: (item: TItem | null) => void
  renderListItem: (
    item: TItem,
    meta: { selected: boolean }
  ) => React.ReactNode
  renderDetail: (
    item: TItem,
    meta: { close: () => void; isDrawer: boolean }
  ) => React.ReactNode
  getDetailTitle?: (item: TItem) => string
  getDetailDescription?: (item: TItem) => string | undefined
  listHeader?: React.ReactNode
  emptyList?: React.ReactNode
  emptyDetailTitle?: string
  emptyDetailDescription?: string
  forceMode?: "auto" | "split" | "drawer"
  breakpointPx?: number
  className?: string
}

export function MasterDetail<TItem extends { id: string }>({
  items,
  selectedId: controlledSelectedId,
  defaultSelectedId,
  onSelect,
  renderListItem,
  renderDetail,
  getDetailTitle,
  getDetailDescription,
  listHeader,
  emptyList,
  emptyDetailTitle = "Select an item",
  emptyDetailDescription = "Choose any record from the list to inspect its details.",
  forceMode = "auto",
  breakpointPx = 768,
  className,
}: MasterDetailProps<TItem>) {
  const isDesktop = useIsDesktop(breakpointPx, true)
  const useSplitView =
    forceMode === "split" ? true : forceMode === "drawer" ? false : isDesktop

  const [uncontrolledId, setUncontrolledId] = React.useState<string | null>(
    () => defaultSelectedId ?? (useSplitView ? (items[0]?.id ?? null) : null)
  )
  const [drawerOpen, setDrawerOpen] = React.useState(false)

  const selectedId =
    controlledSelectedId !== undefined ? controlledSelectedId : uncontrolledId

  const selectedItem = React.useMemo(
    () => items.find((item) => item.id === selectedId) ?? null,
    [items, selectedId]
  )

  const handleSelectItem = (item: TItem) => {
    if (controlledSelectedId === undefined) {
      setUncontrolledId(item.id)
    }
    onSelect?.(item)
    if (!useSplitView) {
      setDrawerOpen(true)
    }
  }

  const handleCloseDetail = () => {
    setDrawerOpen(false)
    if (!useSplitView) {
      if (controlledSelectedId === undefined) {
        setUncontrolledId(null)
      }
      onSelect?.(null)
    }
  }

  const listPanel = (
    <Card className="min-w-0 overflow-hidden py-0">
      {listHeader ? (
        <div className="border-b-[length:var(--border-width)] border-border px-4 py-3">
          {listHeader}
        </div>
      ) : null}
      <CardContent className="flex flex-col gap-1.5 p-2.5">
        {items.length === 0 ? (
          emptyList ?? (
            <Empty className="border-0 p-6">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <InboxIcon />
                </EmptyMedia>
                <EmptyTitle>No items available</EmptyTitle>
                <EmptyDescription>
                  Records will appear here once created.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          )
        ) : (
          items.map((item) => {
            const isSelected = selectedItem?.id === item.id
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isSelected ? "true" : undefined}
                onClick={() => handleSelectItem(item)}
                className={cn(
                  "w-full min-w-0 rounded-lg border-[length:var(--border-width)] p-3 text-left transition-colors outline-none cursor-pointer focus-visible:ring-3 focus-visible:ring-ring/35",
                  isSelected
                    ? "border-primary bg-accent/55"
                    : "border-transparent bg-transparent hover:bg-muted/50"
                )}
              >
                {renderListItem(item, { selected: isSelected })}
              </button>
            )
          })
        )}
      </CardContent>
    </Card>
  )

  if (useSplitView) {
    return (
      <div
        data-slot="master-detail"
        data-mode="split"
        className={cn(
          "grid w-full min-w-0 grid-cols-1 gap-5 md:grid-cols-12",
          className
        )}
      >
        <div className="min-w-0 md:col-span-5">{listPanel}</div>
        <div className="min-w-0 md:col-span-7">
          {selectedItem ? (
            <Card className="min-w-0">
              <CardContent className="flex flex-col gap-4">
                {renderDetail(selectedItem, {
                  close: handleCloseDetail,
                  isDrawer: false,
                })}
              </CardContent>
            </Card>
          ) : (
            <Card className="min-w-0">
              <CardContent>
                <Empty className="border-0 py-10">
                  <EmptyHeader>
                    <EmptyMedia variant="icon">
                      <InboxIcon />
                    </EmptyMedia>
                    <EmptyTitle>{emptyDetailTitle}</EmptyTitle>
                    <EmptyDescription>{emptyDetailDescription}</EmptyDescription>
                  </EmptyHeader>
                </Empty>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    )
  }

  return (
    <div
      data-slot="master-detail"
      data-mode="drawer"
      className={cn("w-full min-w-0", className)}
    >
      {listPanel}

      <Drawer
        open={drawerOpen && Boolean(selectedItem)}
        onOpenChange={(nextOpen) => {
          setDrawerOpen(nextOpen)
          if (!nextOpen) {
            if (controlledSelectedId === undefined) {
              setUncontrolledId(null)
            }
            onSelect?.(null)
          }
        }}
      >
        <DrawerContent>
          {selectedItem ? (
            <>
              <DrawerHeader>
                <DrawerTitle>
                  {getDetailTitle?.(selectedItem) ?? "Details"}
                </DrawerTitle>
                {getDetailDescription?.(selectedItem) ? (
                  <DrawerDescription>
                    {getDetailDescription(selectedItem)}
                  </DrawerDescription>
                ) : null}
              </DrawerHeader>
              {renderDetail(selectedItem, {
                close: handleCloseDetail,
                isDrawer: true,
              })}
            </>
          ) : null}
        </DrawerContent>
      </Drawer>
    </div>
  )
}
