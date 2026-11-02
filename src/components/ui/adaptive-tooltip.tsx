import * as React from "react"
import { HelpCircleIcon } from "lucide-react"

import { useMediaQuery } from "@/lib/use-media-query"
import { cn } from "@/lib/utils"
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
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

export interface AdaptiveTooltipProps {
  content: React.ReactNode
  title?: string
  children: React.ReactElement
  side?: "top" | "right" | "bottom" | "left"
  align?: "start" | "center" | "end"
  mobileDisplay?: "popover" | "drawer"
  forceMode?: "auto" | "tooltip" | "popover" | "drawer"
  className?: string
}

/**
 * Hover/focus Tooltip on fine-pointer desktop devices that automatically
 * degrades to tap-activated Popover or Drawer on touch devices.
 */
export function AdaptiveTooltip({
  content,
  title = "Details",
  children,
  side = "top",
  align = "center",
  mobileDisplay = "popover",
  forceMode = "auto",
  className,
}: AdaptiveTooltipProps) {
  const canHover = useMediaQuery("(hover: hover) and (pointer: fine)", true)

  const resolvedMode: "tooltip" | "popover" | "drawer" =
    forceMode !== "auto"
      ? forceMode
      : canHover
        ? "tooltip"
        : mobileDisplay

  if (resolvedMode === "tooltip") {
    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger render={children} />
          <TooltipContent side={side} align={align} className={className}>
            {content}
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    )
  }

  if (resolvedMode === "drawer") {
    return (
      <Drawer>
        <DrawerTrigger render={children} />
        <DrawerContent showCloseButton={false}>
          <DrawerHeader className="pr-0">
            <DrawerTitle>{title}</DrawerTitle>
            <DrawerDescription className="sr-only">
              Contextual help information
            </DrawerDescription>
          </DrawerHeader>
          <div className="text-sm leading-relaxed text-foreground">
            {content}
          </div>
          <DrawerFooter>
            <DrawerClose render={<Button variant="outline" className="w-full" />}>
              Got it
            </DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    )
  }

  return (
    <Popover>
      <PopoverTrigger render={children} />
      <PopoverContent side={side} align={align} className={cn("w-64 p-3", className)}>
        {title ? <PopoverTitle className="mb-1">{title}</PopoverTitle> : null}
        <PopoverDescription className="text-xs leading-relaxed text-popover-foreground">
          {content}
        </PopoverDescription>
      </PopoverContent>
    </Popover>
  )
}

export interface InfoHintProps {
  content: React.ReactNode
  title?: string
  label?: string
  side?: "top" | "right" | "bottom" | "left"
  mobileDisplay?: "popover" | "drawer"
  forceMode?: "auto" | "tooltip" | "popover" | "drawer"
  className?: string
}

/**
 * Accessible "?" contextual hint trigger with a 44px touch hit target on coarse pointers.
 */
export function InfoHint({
  content,
  title = "Help",
  label = "More information",
  side = "top",
  mobileDisplay = "popover",
  forceMode = "auto",
  className,
}: InfoHintProps) {
  const isTouch = !useMediaQuery("(hover: hover) and (pointer: fine)", true)
  const useTouchTarget =
    forceMode === "popover" ||
    forceMode === "drawer" ||
    (forceMode === "auto" && isTouch)

  return (
    <AdaptiveTooltip
      content={content}
      title={title}
      side={side}
      mobileDisplay={mobileDisplay}
      forceMode={forceMode}
    >
      <button
        type="button"
        aria-label={label}
        data-slot="info-hint"
        className={cn(
          "inline-flex items-center justify-center rounded-full text-muted-foreground transition-colors outline-none cursor-pointer hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/40",
          useTouchTarget ? "min-h-11 min-w-11" : "size-5",
          className
        )}
      >
        <HelpCircleIcon className="size-4" />
      </button>
    </AdaptiveTooltip>
  )
}
