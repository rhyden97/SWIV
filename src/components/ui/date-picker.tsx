import * as React from "react"
import {
  CalendarIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  XIcon,
} from "lucide-react"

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
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

export interface DatePickerProps {
  value?: Date | null
  defaultValue?: Date | null
  onChange?: (date: Date | undefined) => void
  placeholder?: string
  minDate?: Date
  maxDate?: Date
  locale?: string
  disabled?: boolean
  clearable?: boolean
  title?: string
  mobileMode?: "sheet" | "native"
  forceMode?: "auto" | "popover" | "sheet" | "native"
  breakpointPx?: number
  id?: string
  "aria-label"?: string
  className?: string
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

function toIsoDateInput(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, "0")
  const d = String(date.getDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

function fromIsoDateInput(value: string): Date | undefined {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return undefined
  const year = Number(match[1])
  const month = Number(match[2]) - 1
  const day = Number(match[3])
  const parsed = new Date(year, month, day)
  return Number.isNaN(parsed.getTime()) ? undefined : parsed
}

function buildCalendarDays(year: number, month: number): (Date | null)[] {
  const firstDay = new Date(year, month, 1).getDay()
  const totalDays = new Date(year, month + 1, 0).getDate()
  const cells: (Date | null)[] = []
  for (let i = 0; i < firstDay; i++) {
    cells.push(null)
  }
  for (let day = 1; day <= totalDays; day++) {
    cells.push(new Date(year, month, day))
  }
  return cells
}

/**
 * Adaptive DatePicker with zero external date-library dependencies:
 * opens a Popover calendar on desktop and a Drawer Bottom Sheet or native
 * date input on mobile viewports.
 */
export function DatePicker({
  value: controlledValue,
  defaultValue = null,
  onChange,
  placeholder = "Pick a date",
  minDate,
  maxDate,
  locale = "en-US",
  disabled = false,
  clearable = true,
  title = "Select date",
  mobileMode = "sheet",
  forceMode = "auto",
  breakpointPx = 768,
  id,
  "aria-label": ariaLabel,
  className,
}: DatePickerProps) {
  const isDesktop = useIsDesktop(breakpointPx, true)
  const resolvedMode: "popover" | "sheet" | "native" =
    forceMode !== "auto"
      ? forceMode
      : isDesktop
        ? "popover"
        : mobileMode

  const [uncontrolledValue, setUncontrolledValue] = React.useState<Date | null>(
    defaultValue
  )
  const [open, setOpen] = React.useState(false)

  const isControlled = controlledValue !== undefined
  const selectedDate = isControlled ? controlledValue : uncontrolledValue

  const initialCursor = selectedDate ?? new Date()
  const [viewYear, setViewYear] = React.useState(initialCursor.getFullYear())
  const [viewMonth, setViewMonth] = React.useState(initialCursor.getMonth())

  React.useEffect(() => {
    if (selectedDate) {
      setViewYear(selectedDate.getFullYear())
      setViewMonth(selectedDate.getMonth())
    }
  }, [selectedDate])

  const commitDate = (nextDate: Date | undefined) => {
    if (!isControlled) {
      setUncontrolledValue(nextDate ?? null)
    }
    onChange?.(nextDate)
    setOpen(false)
  }

  const isDateDisabled = (date: Date): boolean => {
    const target = startOfDay(date).getTime()
    if (minDate && target < startOfDay(minDate).getTime()) return true
    if (maxDate && target > startOfDay(maxDate).getTime()) return true
    return false
  }

  const weekdayLabels = React.useMemo(() => {
    const formatter = new Intl.DateTimeFormat(locale, { weekday: "narrow" })
    // 2024-01-07 is a Sunday
    return Array.from({ length: 7 }, (_, idx) =>
      formatter.format(new Date(2024, 0, 7 + idx))
    )
  }, [locale])

  const monthLabel = React.useMemo(
    () =>
      new Intl.DateTimeFormat(locale, {
        month: "long",
        year: "numeric",
      }).format(new Date(viewYear, viewMonth, 1)),
    [locale, viewYear, viewMonth]
  )

  const formattedValue = React.useMemo(() => {
    if (!selectedDate) return ""
    return new Intl.DateTimeFormat(locale, {
      dateStyle: "medium",
    }).format(selectedDate)
  }, [locale, selectedDate])

  const calendarCells = React.useMemo(
    () => buildCalendarDays(viewYear, viewMonth),
    [viewYear, viewMonth]
  )

  const stepMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1)
    setViewYear(next.getFullYear())
    setViewMonth(next.getMonth())
  }

  if (resolvedMode === "native") {
    return (
      <div
        data-slot="date-picker"
        data-mode="native"
        className={cn("relative w-full", className)}
      >
        <input
          id={id}
          type="date"
          disabled={disabled}
          aria-label={ariaLabel ?? placeholder}
          value={selectedDate ? toIsoDateInput(selectedDate) : ""}
          min={minDate ? toIsoDateInput(minDate) : undefined}
          max={maxDate ? toIsoDateInput(maxDate) : undefined}
          onChange={(event) => {
            const parsed = fromIsoDateInput(event.target.value)
            commitDate(parsed)
          }}
          className="flex min-h-11 w-full rounded-md border-[length:var(--border-width)] border-input bg-background px-3 py-2 text-sm text-foreground shadow-xs transition-[color,box-shadow,border-color] outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/35 disabled:cursor-not-allowed disabled:opacity-50"
        />
      </div>
    )
  }

  const triggerButton = (
    <button
      id={id}
      type="button"
      disabled={disabled}
      aria-label={ariaLabel ?? placeholder}
      aria-expanded={open}
      data-slot="date-picker-trigger"
      className={cn(
        "flex h-[var(--control-height)] w-full items-center justify-between gap-2 rounded-md border-[length:var(--border-width)] border-input bg-background px-3 py-1 text-left text-sm text-foreground shadow-xs transition-[color,box-shadow,border-color] outline-none cursor-pointer select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/35 disabled:cursor-not-allowed disabled:opacity-50",
        !selectedDate && "text-muted-foreground",
        className
      )}
    >
      <span className="flex min-w-0 flex-1 items-center gap-2 truncate">
        <CalendarIcon className="size-4 shrink-0 text-muted-foreground" />
        <span className="truncate">
          {formattedValue || placeholder}
        </span>
      </span>
      {clearable && selectedDate && !disabled ? (
        <span
          role="button"
          tabIndex={0}
          aria-label="Clear date"
          onClick={(event) => {
            event.stopPropagation()
            commitDate(undefined)
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault()
              event.stopPropagation()
              commitDate(undefined)
            }
          }}
          className="rounded-sm p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <XIcon className="size-3.5" />
        </span>
      ) : null}
    </button>
  )

  const today = startOfDay(new Date())

  const calendarBody = (isSheet: boolean) => (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <Button
          type="button"
          variant="outline"
          size={isSheet ? "icon" : "icon-sm"}
          aria-label="Previous month"
          onClick={() => stepMonth(-1)}
          className={isSheet ? "min-h-11 min-w-11" : undefined}
        >
          <ChevronLeftIcon />
        </Button>
        <span className="font-display text-sm font-semibold capitalize text-foreground">
          {monthLabel}
        </span>
        <Button
          type="button"
          variant="outline"
          size={isSheet ? "icon" : "icon-sm"}
          aria-label="Next month"
          onClick={() => stepMonth(1)}
          className={isSheet ? "min-h-11 min-w-11" : undefined}
        >
          <ChevronRightIcon />
        </Button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center">
        {weekdayLabels.map((label, idx) => (
          <div
            key={`weekday-${idx}`}
            className="py-1 text-[11px] font-medium text-muted-foreground"
          >
            {label}
          </div>
        ))}

        {calendarCells.map((cellDate, idx) => {
          if (!cellDate) {
            return <div key={`empty-${idx}`} />
          }
          const isSelected = Boolean(
            selectedDate && isSameDay(cellDate, selectedDate)
          )
          const isToday = isSameDay(cellDate, today)
          const cellDisabled = isDateDisabled(cellDate)

          return (
            <button
              key={cellDate.toISOString()}
              type="button"
              disabled={cellDisabled}
              aria-pressed={isSelected}
              aria-label={new Intl.DateTimeFormat(locale, {
                dateStyle: "full",
              }).format(cellDate)}
              onClick={() => commitDate(cellDate)}
              className={cn(
                "flex items-center justify-center rounded-md text-xs font-medium tabular-nums transition-colors outline-none cursor-pointer focus-visible:ring-3 focus-visible:ring-ring/40 disabled:pointer-events-none disabled:opacity-40",
                isSheet ? "min-h-11 text-sm" : "h-8",
                isSelected
                  ? "bg-primary text-primary-foreground font-semibold"
                  : isToday
                    ? "border-[length:var(--border-width)] border-primary/50 bg-accent/50 text-foreground"
                    : "text-foreground hover:bg-muted"
              )}
            >
              {cellDate.getDate()}
            </button>
          )
        })}
      </div>

      <div className="flex items-center justify-between gap-2 border-t-[length:var(--border-width)] border-border pt-2">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={isDateDisabled(today)}
          onClick={() => commitDate(today)}
        >
          Today
        </Button>
        {clearable && selectedDate ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => commitDate(undefined)}
          >
            Clear
          </Button>
        ) : null}
      </div>
    </div>
  )

  if (resolvedMode === "popover") {
    return (
      <div data-slot="date-picker" data-mode="popover">
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger render={triggerButton} />
          <PopoverContent align="start" className="w-72 p-3">
            {calendarBody(false)}
          </PopoverContent>
        </Popover>
      </div>
    )
  }

  return (
    <div data-slot="date-picker" data-mode="sheet">
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerTrigger render={triggerButton} />
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>{title}</DrawerTitle>
            <DrawerDescription>
              Choose a date from the calendar below.
            </DrawerDescription>
          </DrawerHeader>
          {calendarBody(true)}
        </DrawerContent>
      </Drawer>
    </div>
  )
}
