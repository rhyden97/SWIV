import * as React from "react"
import { CornerDownLeftIcon, SearchIcon, type LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog"

export interface CommandItem {
  id: string
  label: string
  description?: string
  icon?: LucideIcon
  shortcut?: string
  keywords?: string[]
  disabled?: boolean
  onSelect: () => void
}

export interface CommandGroup {
  id: string
  label: string
  items: CommandItem[]
}

export interface CommandPaletteProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  groups: CommandGroup[]
  placeholder?: string
  emptyMessage?: string
  enableShortcut?: boolean
  className?: string
}

export function CommandPalette({
  open,
  onOpenChange,
  groups,
  placeholder = "Type a command or search...",
  emptyMessage = "No matching commands found.",
  enableShortcut = true,
  className,
}: CommandPaletteProps) {
  const [query, setQuery] = React.useState("")
  const [activeIndex, setActiveIndex] = React.useState(0)
  const inputRef = React.useRef<HTMLInputElement>(null)

  React.useEffect(() => {
    if (!enableShortcut) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        onOpenChange(!open)
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [enableShortcut, onOpenChange, open])

  React.useEffect(() => {
    if (open) {
      setQuery("")
      setActiveIndex(0)
      window.requestAnimationFrame(() => inputRef.current?.focus())
    }
  }, [open])

  const filteredGroups = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return groups

    return groups
      .map((group) => ({
        ...group,
        items: group.items.filter((item) => {
          const haystack = [
            item.label,
            item.description ?? "",
            ...(item.keywords ?? []),
          ]
            .join(" ")
            .toLowerCase()
          return haystack.includes(q)
        }),
      }))
      .filter((group) => group.items.length > 0)
  }, [groups, query])

  const flatItems = React.useMemo(
    () =>
      filteredGroups.flatMap((group) =>
        group.items.filter((item) => !item.disabled)
      ),
    [filteredGroups]
  )

  React.useEffect(() => {
    setActiveIndex(0)
  }, [query])

  const runItem = (item: CommandItem) => {
    if (item.disabled) return
    onOpenChange(false)
    item.onSelect()
  }

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (flatItems.length === 0) return

    if (event.key === "ArrowDown") {
      event.preventDefault()
      setActiveIndex((prev) => (prev + 1) % flatItems.length)
    } else if (event.key === "ArrowUp") {
      event.preventDefault()
      setActiveIndex((prev) => (prev - 1 + flatItems.length) % flatItems.length)
    } else if (event.key === "Enter") {
      event.preventDefault()
      const selected = flatItems[activeIndex]
      if (selected) runItem(selected)
    }
  }

  let selectableCursor = -1

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className={cn("max-w-xl gap-0 overflow-hidden p-0", className)}
      >
        <DialogTitle className="sr-only">Command Palette</DialogTitle>
        <DialogDescription className="sr-only">
          Search and execute workspace actions using keyboard navigation.
        </DialogDescription>

        <div className="flex items-center gap-2.5 border-b-[length:var(--border-width)] border-border px-4 py-3">
          <SearchIcon className="size-4 shrink-0 text-muted-foreground" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder={placeholder}
            aria-label={placeholder}
            className="h-7 w-full min-w-0 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
          />
          <Badge variant="outline" className="font-mono text-[10px]">
            ESC
          </Badge>
        </div>

        <div
          role="listbox"
          aria-label="Command results"
          className="flex max-h-80 flex-col gap-3 overflow-y-auto p-2"
        >
          {filteredGroups.length === 0 ? (
            <div className="py-10 text-center text-sm text-muted-foreground">
              {emptyMessage}
            </div>
          ) : (
            filteredGroups.map((group) => (
              <div key={group.id} className="flex flex-col gap-1">
                <div className="px-2.5 py-1 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                  {group.label}
                </div>
                {group.items.map((item) => {
                  const Icon = item.icon
                  const currentIdx = item.disabled ? -1 : ++selectableCursor
                  const isActive =
                    !item.disabled && currentIdx === activeIndex

                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      disabled={item.disabled}
                      onMouseEnter={() => {
                        if (!item.disabled) setActiveIndex(currentIdx)
                      }}
                      onClick={() => runItem(item)}
                      className={cn(
                        "flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-left text-sm transition-colors outline-none disabled:pointer-events-none disabled:opacity-45",
                        isActive
                          ? "bg-accent text-accent-foreground"
                          : "text-foreground hover:bg-accent/60"
                      )}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        {Icon ? (
                          <Icon className="size-4 shrink-0 text-muted-foreground" />
                        ) : null}
                        <div className="min-w-0">
                          <div className="truncate font-medium">
                            {item.label}
                          </div>
                          {item.description ? (
                            <div className="truncate text-xs text-muted-foreground">
                              {item.description}
                            </div>
                          ) : null}
                        </div>
                      </div>

                      {item.shortcut ? (
                        <kbd className="shrink-0 rounded border-[length:var(--border-width)] border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                          {item.shortcut}
                        </kbd>
                      ) : isActive ? (
                        <CornerDownLeftIcon className="size-3.5 shrink-0 text-muted-foreground" />
                      ) : null}
                    </button>
                  )
                })}
              </div>
            ))
          )}
        </div>

        <div className="flex items-center justify-between border-t-[length:var(--border-width)] border-border bg-muted/40 px-4 py-2 text-[11px] text-muted-foreground">
          <span>Use ↑↓ arrows to navigate</span>
          <span>Enter to select</span>
        </div>
      </DialogContent>
    </Dialog>
  )
}
