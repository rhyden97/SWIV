import * as React from "react"
import { SearchIcon, SlidersHorizontalIcon, XIcon } from "lucide-react"

import { useIsDesktop } from "@/lib/use-media-query"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import { Field, FieldLabel } from "@/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { ScrollRail } from "@/components/ui/scroll-rail"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"

export interface FilterOption {
  label: string
  value: string
}

export type FilterDefinition =
  | {
      id: string
      type: "select"
      label: string
      options: FilterOption[]
      allLabel?: string
    }
  | {
      id: string
      type: "toggle"
      label: string
      description?: string
    }

export type FilterValues = Record<string, string | boolean>

export interface FilterBarProps {
  filters: FilterDefinition[]
  values: FilterValues
  onChange: (nextValues: FilterValues) => void
  onReset?: () => void
  searchValue?: string
  onSearchChange?: (value: string) => void
  searchPlaceholder?: string
  applyMode?: "live" | "batch"
  forceMode?: "auto" | "inline" | "sheet"
  breakpointPx?: number
  className?: string
}

export function FilterBar({
  filters,
  values,
  onChange,
  onReset,
  searchValue = "",
  onSearchChange,
  searchPlaceholder = "Search...",
  applyMode = "live",
  forceMode = "auto",
  breakpointPx = 768,
  className,
}: FilterBarProps) {
  const isDesktop = useIsDesktop(breakpointPx, true)
  const [sheetOpen, setSheetOpen] = React.useState(false)
  const [draftValues, setDraftValues] = React.useState<FilterValues>(values)

  React.useEffect(() => {
    if (!sheetOpen) {
      setDraftValues(values)
    }
  }, [values, sheetOpen])

  const useInline =
    forceMode === "inline" ? true : forceMode === "sheet" ? false : isDesktop

  const isBatchSheet = !useInline && applyMode === "batch"
  const sheetValues = isBatchSheet ? draftValues : values

  const activeChips = React.useMemo(() => {
    const chips: { id: string; label: string; valueLabel: string }[] = []
    for (const def of filters) {
      const current = values[def.id]
      if (def.type === "select" && typeof current === "string" && current) {
        const found = def.options.find((opt) => opt.value === current)
        chips.push({
          id: def.id,
          label: def.label,
          valueLabel: found?.label ?? current,
        })
      } else if (def.type === "toggle" && current === true) {
        chips.push({
          id: def.id,
          label: def.label,
          valueLabel: "On",
        })
      }
    }
    return chips
  }, [filters, values])

  const updateFilter = (id: string, nextValue: string | boolean) => {
    onChange({
      ...values,
      [id]: nextValue,
    })
  }

  const updateSheetFilter = (id: string, nextValue: string | boolean) => {
    if (isBatchSheet) {
      setDraftValues((prev) => ({
        ...prev,
        [id]: nextValue,
      }))
      return
    }
    updateFilter(id, nextValue)
  }

  const clearSingleFilter = (def: FilterDefinition) => {
    updateFilter(def.id, def.type === "toggle" ? false : "")
  }

  const buildClearedValues = (): FilterValues => {
    const cleared: FilterValues = {}
    for (const def of filters) {
      cleared[def.id] = def.type === "toggle" ? false : ""
    }
    return cleared
  }

  const handleResetAll = () => {
    if (onReset) {
      onReset()
      return
    }
    onChange(buildClearedValues())
    onSearchChange?.("")
  }

  const handleResetSheet = () => {
    if (isBatchSheet) {
      setDraftValues(buildClearedValues())
      return
    }
    handleResetAll()
  }

  const handleApplySheet = () => {
    if (isBatchSheet) {
      onChange(draftValues)
    }
    setSheetOpen(false)
  }

  const renderSelectControl = (
    def: Extract<FilterDefinition, { type: "select" }>,
    fullWidth: boolean,
    sourceValues: FilterValues,
    onUpdate: (id: string, nextValue: string | boolean) => void
  ) => {
    const selectItems = [
      { label: def.allLabel ?? `All ${def.label.toLowerCase()}`, value: "__all__" },
      ...def.options,
    ]
    const rawVal = sourceValues[def.id]
    const currentVal = typeof rawVal === "string" && rawVal ? rawVal : "__all__"

    return (
      <div className={fullWidth ? "w-full" : "w-44"}>
        <Select
          items={selectItems}
          value={currentVal}
          onValueChange={(nextVal) =>
            onUpdate(def.id, !nextVal || nextVal === "__all__" ? "" : nextVal)
          }
        >
          <SelectTrigger aria-label={`Filter by ${def.label}`}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {selectItems.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>
    )
  }

  return (
    <div
      data-slot="filter-bar"
      data-mode={useInline ? "inline" : "sheet"}
      className={cn("flex w-full min-w-0 flex-col gap-2.5", className)}
    >
      <div className="flex flex-wrap items-center gap-2">
        {onSearchChange ? (
          <div className="min-w-0 flex-1 sm:max-w-xs">
            <InputGroup>
              <InputGroupAddon align="inline-start">
                <SearchIcon />
              </InputGroupAddon>
              <InputGroupInput
                type="search"
                value={searchValue}
                onChange={(event) => onSearchChange(event.target.value)}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
              />
            </InputGroup>
          </div>
        ) : null}

        {useInline ? (
          <>
            {filters.map((def) =>
              def.type === "select" ? (
                <React.Fragment key={def.id}>
                  {renderSelectControl(def, false, values, updateFilter)}
                </React.Fragment>
              ) : (
                <label
                  key={def.id}
                  className="flex h-[var(--control-height)] cursor-pointer items-center gap-2 rounded-md border-[length:var(--border-width)] border-border bg-card px-3 text-sm"
                >
                  <Switch
                    checked={Boolean(values[def.id])}
                    onCheckedChange={(checked) =>
                      updateFilter(def.id, Boolean(checked))
                    }
                  />
                  <span className="whitespace-nowrap text-xs font-medium">
                    {def.label}
                  </span>
                </label>
              )
            )}
            {activeChips.length > 0 || searchValue ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleResetAll}
              >
                <XIcon data-icon="inline-start" />
                Reset
              </Button>
            ) : null}
          </>
        ) : (
          <Drawer open={sheetOpen} onOpenChange={setSheetOpen}>
            <DrawerTrigger render={<Button type="button" variant="outline" />}>
              <SlidersHorizontalIcon data-icon="inline-start" />
              Filters
              {activeChips.length > 0 ? (
                <Badge
                  variant="default"
                  className="ml-1 px-1.5 py-0 font-mono text-[10px] tabular-nums"
                >
                  {activeChips.length}
                </Badge>
              ) : null}
            </DrawerTrigger>
            <DrawerContent>
              <DrawerHeader>
                <DrawerTitle>Filter results</DrawerTitle>
                <DrawerDescription>
                  Refine records by status, category, or flags.
                </DrawerDescription>
              </DrawerHeader>

              <div className="flex flex-col gap-4">
                {filters.map((def) =>
                  def.type === "select" ? (
                    <Field key={def.id}>
                      <FieldLabel>{def.label}</FieldLabel>
                      {renderSelectControl(
                        def,
                        true,
                        sheetValues,
                        updateSheetFilter
                      )}
                    </Field>
                  ) : (
                    <div
                      key={def.id}
                      className="flex items-center justify-between gap-3 rounded-lg border-[length:var(--border-width)] border-border p-3"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-foreground">
                          {def.label}
                        </div>
                        {def.description ? (
                          <div className="text-xs text-muted-foreground">
                            {def.description}
                          </div>
                        ) : null}
                      </div>
                      <Switch
                        aria-label={def.label}
                        checked={Boolean(sheetValues[def.id])}
                        onCheckedChange={(checked) =>
                          updateSheetFilter(def.id, Boolean(checked))
                        }
                      />
                    </div>
                  )
                )}
              </div>

              <DrawerFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleResetSheet}
                >
                  Reset all
                </Button>
                <Button type="button" onClick={handleApplySheet}>
                  Apply filters
                </Button>
              </DrawerFooter>
            </DrawerContent>
          </Drawer>
        )}
      </div>

      {activeChips.length > 0 ? (
        <ScrollRail>
          {activeChips.map((chip) => {
            const def = filters.find((item) => item.id === chip.id)
            return (
              <Badge
                key={chip.id}
                variant="secondary"
                className="shrink-0 gap-1.5 py-1 pr-1.5 pl-2.5"
              >
                <span className="text-muted-foreground">{chip.label}:</span>
                <span>{chip.valueLabel}</span>
                {def ? (
                  <button
                    type="button"
                    aria-label={`Remove ${chip.label} filter`}
                    onClick={() => clearSingleFilter(def)}
                    className="rounded-full p-0.5 text-muted-foreground hover:bg-background hover:text-foreground cursor-pointer"
                  >
                    <XIcon className="size-3" />
                  </button>
                ) : null}
              </Badge>
            )
          })}
        </ScrollRail>
      ) : null}
    </div>
  )
}
