import * as React from "react"
import { CheckIcon, ChevronDownIcon, SearchIcon, XIcon } from "lucide-react"

import { useIsDesktop } from "@/lib/use-media-query"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

export interface SearchableSelectOption {
  value: string
  label: string
  description?: string
  disabled?: boolean
  keywords?: string[]
}

export interface SearchableSelectProps {
  options: SearchableSelectOption[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  placeholder?: string
  searchPlaceholder?: string
  emptyText?: string
  title?: string
  description?: string
  clearable?: boolean
  disabled?: boolean
  forceMode?: "auto" | "popover" | "drawer"
  breakpointPx?: number
  id?: string
  "aria-label"?: string
  className?: string
}

/**
 * Adaptive searchable selector: opens an anchored Popover on desktop and a
 * swipeable Bottom Sheet with pinned search input on mobile viewports.
 */
export function SearchableSelect({
  options,
  value: controlledValue,
  defaultValue = "",
  onValueChange,
  placeholder = "Select option...",
  searchPlaceholder = "Search options...",
  emptyText = "No matching options.",
  title = "Select option",
  description,
  clearable = false,
  disabled = false,
  forceMode = "auto",
  breakpointPx = 768,
  id,
  "aria-label": ariaLabel,
  className,
}: SearchableSelectProps) {
  const isDesktop = useIsDesktop(breakpointPx, true)
  const usePopover =
    forceMode === "popover" ? true : forceMode === "drawer" ? false : isDesktop

  const [uncontrolledValue, setUncontrolledValue] = React.useState(defaultValue)
  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const [activeIndex, setActiveIndex] = React.useState(0)
  const searchInputRef = React.useRef<HTMLInputElement>(null)

  const isControlled = controlledValue !== undefined
  const currentValue = isControlled ? controlledValue : uncontrolledValue

  const selectedOption = React.useMemo(
    () => options.find((opt) => opt.value === currentValue) ?? null,
    [options, currentValue]
  )

  const filteredOptions = React.useMemo(() => {
    const normalized = query.trim().toLowerCase()
    if (!normalized) return options
    return options.filter((opt) => {
      const haystack = [
        opt.label,
        opt.description ?? "",
        opt.value,
        ...(opt.keywords ?? []),
      ]
        .join(" ")
        .toLowerCase()
      return haystack.includes(normalized)
    })
  }, [options, query])

  React.useEffect(() => {
    setActiveIndex(0)
  }, [query, open])

  React.useEffect(() => {
    if (!open) {
      setQuery("")
      return
    }
    const frame = window.requestAnimationFrame(() => {
      searchInputRef.current?.focus()
    })
    return () => window.cancelAnimationFrame(frame)
  }, [open])

  const commitValue = (nextValue: string) => {
    if (!isControlled) {
      setUncontrolledValue(nextValue)
    }
    onValueChange?.(nextValue)
    setOpen(false)
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (filteredOptions.length === 0) return

    if (event.key === "ArrowDown") {
      event.preventDefault()
      setActiveIndex((prev) => (prev + 1) % filteredOptions.length)
      return
    }
    if (event.key === "ArrowUp") {
      event.preventDefault()
      setActiveIndex(
        (prev) => (prev - 1 + filteredOptions.length) % filteredOptions.length
      )
      return
    }
    if (event.key === "Enter") {
      const target = filteredOptions[activeIndex]
      if (target && !target.disabled) {
        event.preventDefault()
        commitValue(target.value)
      }
    }
  }

  const triggerButton = (
    <button
      id={id}
      type="button"
      disabled={disabled}
      aria-label={ariaLabel ?? placeholder}
      aria-expanded={open}
      data-slot="searchable-select-trigger"
      className={cn(
        "flex h-[var(--control-height)] w-full items-center justify-between gap-2 rounded-md border-[length:var(--border-width)] border-input bg-background px-3 py-1 text-left text-sm text-foreground shadow-xs transition-[color,box-shadow,border-color] outline-none cursor-pointer select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/35 disabled:cursor-not-allowed disabled:opacity-50",
        !selectedOption && "text-muted-foreground",
        className
      )}
    >
      <span className="min-w-0 flex-1 truncate">
        {selectedOption ? selectedOption.label : placeholder}
      </span>
      <span className="flex shrink-0 items-center gap-1 text-muted-foreground">
        {clearable && selectedOption && !disabled ? (
          <span
            role="button"
            tabIndex={0}
            aria-label="Clear selection"
            onClick={(event) => {
              event.stopPropagation()
              commitValue("")
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault()
                event.stopPropagation()
                commitValue("")
              }
            }}
            className="rounded-sm p-0.5 hover:bg-muted hover:text-foreground"
          >
            <XIcon className="size-3.5" />
          </span>
        ) : null}
        <ChevronDownIcon className="size-4" />
      </span>
    </button>
  )

  const searchAndList = (isDrawerMode: boolean) => (
    <div className="flex min-h-0 flex-col gap-2">
      <div className="shrink-0">
        <InputGroup>
          <InputGroupAddon align="inline-start">
            <SearchIcon />
          </InputGroupAddon>
          <InputGroupInput
            ref={searchInputRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
          />
          {query ? (
            <InputGroupAddon align="inline-end">
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Clear search"
                onClick={() => setQuery("")}
                className="size-6"
              >
                <XIcon />
              </Button>
            </InputGroupAddon>
          ) : null}
        </InputGroup>
      </div>

      <div
        role="listbox"
        aria-label={title}
        className={cn(
          "flex flex-col gap-1 overflow-y-auto",
          isDrawerMode ? "max-h-[55dvh]" : "max-h-64"
        )}
      >
        {filteredOptions.length === 0 ? (
          <div className="px-3 py-6 text-center text-xs text-muted-foreground">
            {emptyText}
          </div>
        ) : (
          filteredOptions.map((option, idx) => {
            const isSelected = option.value === currentValue
            const isHighlighted = idx === activeIndex
            return (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                disabled={option.disabled}
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => commitValue(option.value)}
                className={cn(
                  "flex w-full items-center justify-between gap-2 rounded-md px-2.5 text-left text-sm transition-colors outline-none cursor-pointer disabled:pointer-events-none disabled:opacity-50",
                  isDrawerMode ? "min-h-11 py-2.5" : "py-2",
                  isSelected
                    ? "bg-accent text-accent-foreground font-medium"
                    : isHighlighted
                      ? "bg-muted text-foreground"
                      : "text-foreground hover:bg-muted/70"
                )}
              >
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate">{option.label}</span>
                  {option.description ? (
                    <span className="truncate text-xs font-normal text-muted-foreground">
                      {option.description}
                    </span>
                  ) : null}
                </span>
                {isSelected ? (
                  <CheckIcon className="size-4 shrink-0 text-primary" />
                ) : null}
              </button>
            )
          })
        )}
      </div>

      {clearable && selectedOption ? (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => commitValue("")}
          className="w-full justify-center text-muted-foreground"
        >
          Clear selection
        </Button>
      ) : null}
    </div>
  )

  if (usePopover) {
    return (
      <div data-slot="searchable-select" data-mode="popover">
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger render={triggerButton} />
          <PopoverContent
            align="start"
            className="w-[max(var(--anchor-width),16rem)] p-2.5"
          >
            {searchAndList(false)}
          </PopoverContent>
        </Popover>
      </div>
    )
  }

  return (
    <div data-slot="searchable-select" data-mode="drawer">
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerTrigger render={triggerButton} />
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>{title}</DrawerTitle>
            {description ? (
              <DrawerDescription>{description}</DrawerDescription>
            ) : null}
          </DrawerHeader>
          {searchAndList(true)}
        </DrawerContent>
      </Drawer>
    </div>
  )
}
