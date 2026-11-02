import * as React from "react"
import { Tabs as TabsPrimitive } from "@base-ui/react/tabs"

import { useIsDesktop } from "@/lib/use-media-query"
import { cn } from "@/lib/utils"
import { ScrollRail } from "@/components/ui/scroll-rail"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export type TabsMobileVariant = "tabs" | "select" | "segmented" | "scroll"

export interface AdaptiveTabItem {
  value: string
  label: string
  badge?: string | number
  disabled?: boolean
}

interface TabsAdaptiveContextValue {
  activeValue: string | number | null | undefined
  onSelectValue: (value: string) => void
  mobileVariant: TabsMobileVariant
  isMobile: boolean
}

const TabsAdaptiveContext = React.createContext<TabsAdaptiveContextValue>({
  activeValue: undefined,
  onSelectValue: () => {},
  mobileVariant: "tabs",
  isMobile: false,
})

function extractNodeText(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node)
  }
  if (Array.isArray(node)) {
    return node.map(extractNodeText).filter(Boolean).join(" ").trim()
  }
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
    return extractNodeText(node.props.children)
  }
  return ""
}

export interface TabsProps
  extends Omit<TabsPrimitive.Root.Props, "onValueChange"> {
  mobileVariant?: TabsMobileVariant
  breakpointPx?: number
  forceMode?: "auto" | "desktop" | "mobile"
  onValueChange?: (
    value: string,
    eventDetails?: TabsPrimitive.Root.ChangeEventDetails
  ) => void
}

function Tabs({
  className,
  mobileVariant = "tabs",
  breakpointPx = 640,
  forceMode = "auto",
  value: controlledValue,
  defaultValue,
  onValueChange,
  ...props
}: TabsProps) {
  const isDesktop = useIsDesktop(breakpointPx, true)
  const isMobile =
    forceMode === "mobile"
      ? true
      : forceMode === "desktop"
        ? false
        : !isDesktop

  const [uncontrolledValue, setUncontrolledValue] = React.useState(defaultValue)
  const isControlled = controlledValue !== undefined
  const activeValue = isControlled ? controlledValue : uncontrolledValue

  const handleValueChange: NonNullable<TabsPrimitive.Root.Props["onValueChange"]> = (
    nextValue,
    eventDetails
  ) => {
    if (!isControlled) {
      setUncontrolledValue(nextValue)
    }
    onValueChange?.(String(nextValue), eventDetails)
  }

  const handleSelectValue = React.useCallback(
    (nextValue: string) => {
      if (!isControlled) {
        setUncontrolledValue(nextValue)
      }
      onValueChange?.(nextValue)
    },
    [isControlled, onValueChange]
  )

  return (
    <TabsAdaptiveContext.Provider
      value={{
        activeValue,
        onSelectValue: handleSelectValue,
        mobileVariant,
        isMobile,
      }}
    >
      <TabsPrimitive.Root
        data-slot="tabs"
        data-mobile-variant={mobileVariant}
        value={activeValue}
        defaultValue={defaultValue}
        onValueChange={handleValueChange}
        className={cn("flex flex-col gap-3", className)}
        {...props}
      />
    </TabsAdaptiveContext.Provider>
  )
}

export interface TabsListProps extends TabsPrimitive.List.Props {
  mobileVariant?: TabsMobileVariant
  items?: AdaptiveTabItem[]
  selectAriaLabel?: string
}

function TabsList({
  className,
  children,
  mobileVariant: listMobileVariant,
  items,
  selectAriaLabel = "Select section",
  ...props
}: TabsListProps) {
  const ctx = React.useContext(TabsAdaptiveContext)
  const resolvedVariant = listMobileVariant ?? ctx.mobileVariant

  const resolvedItems = React.useMemo<AdaptiveTabItem[]>(() => {
    if (items && items.length > 0) return items

    const collected: AdaptiveTabItem[] = []
    React.Children.forEach(children, (child) => {
      if (!React.isValidElement<{
        value?: string | number
        disabled?: boolean
        children?: React.ReactNode
      }>(child)) {
        return
      }
      if (child.props.value !== undefined) {
        const label = extractNodeText(child.props.children) || String(child.props.value)
        collected.push({
          value: String(child.props.value),
          label,
          disabled: child.props.disabled,
        })
      }
    })
    return collected
  }, [children, items])

  if (ctx.isMobile && resolvedVariant === "select" && resolvedItems.length > 0) {
    const selectItems = resolvedItems.map((item) => ({
      value: item.value,
      label:
        item.badge !== undefined ? `${item.label} (${item.badge})` : item.label,
      disabled: item.disabled,
    }))
    const activeString =
      ctx.activeValue !== undefined && ctx.activeValue !== null
        ? String(ctx.activeValue)
        : resolvedItems[0]?.value

    return (
      <div data-slot="tabs-mobile-select" className={cn("w-full", className)}>
        <Select
          items={selectItems}
          value={activeString}
          onValueChange={(nextVal) => {
            if (nextVal) ctx.onSelectValue(nextVal)
          }}
        >
          <SelectTrigger aria-label={selectAriaLabel} className="min-h-11">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {selectItems.map((option) => (
                <SelectItem
                  key={option.value}
                  value={option.value}
                  disabled={option.disabled}
                >
                  {option.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>
    )
  }

  if (ctx.isMobile && resolvedVariant === "scroll") {
    return (
      <ScrollRail className="w-full">
        <TabsPrimitive.List
          data-slot="tabs-list"
          className={cn(
            "inline-flex w-max items-center gap-1 rounded-lg border-[length:var(--border-width)] border-border bg-muted p-1 text-muted-foreground",
            className
          )}
          {...props}
        >
          {children}
        </TabsPrimitive.List>
      </ScrollRail>
    )
  }

  const isSegmented = ctx.isMobile && resolvedVariant === "segmented"

  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      className={cn(
        "items-center gap-1 rounded-lg border-[length:var(--border-width)] border-border bg-muted p-1 text-muted-foreground",
        isSegmented ? "grid w-full auto-cols-fr grid-flow-col" : "inline-flex w-fit",
        className
      )}
      {...props}
    >
      {children}
    </TabsPrimitive.List>
  )
}

function TabsTrigger({ className, ...props }: TabsPrimitive.Tab.Props) {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      className={cn(
        "inline-flex h-[var(--control-height-sm)] items-center justify-center gap-1.5 rounded-md px-3 text-sm font-medium whitespace-nowrap transition-all outline-none cursor-pointer hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/40 disabled:pointer-events-none disabled:opacity-50 data-[active]:bg-background data-[active]:text-foreground data-[active]:shadow-xs [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    />
  )
}

function TabsContent({ className, ...props }: TabsPrimitive.Panel.Props) {
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-content"
      className={cn("outline-none", className)}
      {...props}
    />
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent }
