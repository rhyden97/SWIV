import * as React from "react"
import { Drawer as DrawerPrimitive } from "@base-ui/react/drawer"
import { XIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

function Drawer<Payload = unknown>(props: DrawerPrimitive.Root.Props<Payload>) {
  return <DrawerPrimitive.Root data-slot="drawer" {...props} />
}

function DrawerTrigger(props: DrawerPrimitive.Trigger.Props) {
  return <DrawerPrimitive.Trigger data-slot="drawer-trigger" {...props} />
}

function DrawerClose(props: DrawerPrimitive.Close.Props) {
  return <DrawerPrimitive.Close data-slot="drawer-close" {...props} />
}

function DrawerContent({
  className,
  children,
  showHandle = true,
  showCloseButton = true,
  fullScreenOnMobile = false,
  ...props
}: DrawerPrimitive.Popup.Props & {
  showHandle?: boolean
  showCloseButton?: boolean
  fullScreenOnMobile?: boolean
}) {
  return (
    <DrawerPrimitive.Portal>
      <DrawerPrimitive.Backdrop
        data-slot="drawer-backdrop"
        className="fixed inset-0 z-50 bg-scrim backdrop-blur-[2px] transition-opacity duration-200 data-[starting-style]:opacity-0 data-[ending-style]:opacity-0"
      />
      <DrawerPrimitive.Viewport
        data-slot="drawer-viewport"
        className="fixed inset-0 z-50 flex items-end justify-center"
      >
        <DrawerPrimitive.Popup
          data-slot="drawer-content"
          className={cn(
            "relative flex w-full max-w-2xl flex-col border-t-[length:var(--border-width)] border-x-[length:var(--border-width)] border-border bg-popover text-popover-foreground shadow-lg outline-none [transform:translateY(calc(var(--drawer-snap-point-offset,0px)+var(--drawer-swipe-movement-y,0px)))] transition-transform duration-200 ease-out data-[starting-style]:translate-y-full data-[ending-style]:translate-y-full data-[swiping]:transition-none",
            fullScreenOnMobile
              ? "h-[100dvh] max-h-[100dvh] rounded-none sm:h-auto sm:max-h-[85dvh] sm:rounded-t-2xl"
              : "max-h-[85dvh] rounded-t-2xl",
            className
          )}
          {...props}
        >
          {showHandle ? (
            <div className="flex shrink-0 justify-center pt-3 pb-1">
              <span
                aria-hidden="true"
                className="h-1.5 w-11 rounded-full bg-muted-foreground/30"
              />
            </div>
          ) : null}

          {showCloseButton ? (
            <DrawerPrimitive.Close
              render={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Close drawer"
                  className="absolute top-3 right-3 text-muted-foreground"
                />
              }
            >
              <XIcon />
            </DrawerPrimitive.Close>
          ) : null}

          <DrawerPrimitive.Content
            data-slot="drawer-body"
            className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-[var(--space-card)] pt-2 pb-[calc(var(--space-card)+env(safe-area-inset-bottom,0px))]"
          >
            {children}
          </DrawerPrimitive.Content>
        </DrawerPrimitive.Popup>
      </DrawerPrimitive.Viewport>
    </DrawerPrimitive.Portal>
  )
}

function DrawerHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-header"
      className={cn("flex flex-col gap-1.5 pr-7 text-left", className)}
      {...props}
    />
  )
}

function DrawerTitle({ className, ...props }: DrawerPrimitive.Title.Props) {
  return (
    <DrawerPrimitive.Title
      data-slot="drawer-title"
      className={cn(
        "font-display text-lg leading-none font-semibold tracking-tight text-foreground",
        className
      )}
      {...props}
    />
  )
}

function DrawerDescription({
  className,
  ...props
}: DrawerPrimitive.Description.Props) {
  return (
    <DrawerPrimitive.Description
      data-slot="drawer-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

function DrawerFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-footer"
      className={cn(
        "mt-auto flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end",
        className
      )}
      {...props}
    />
  )
}

export {
  Drawer,
  DrawerTrigger,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  DrawerFooter,
}
