import * as React from "react"

import { useIsDesktop } from "@/lib/use-media-query"
import { cn } from "@/lib/utils"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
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

export type ResponsiveDialogMode = "auto" | "dialog" | "drawer"

interface ResponsiveDialogContextValue {
  useDesktopDialog: boolean
}

const ResponsiveDialogContext =
  React.createContext<ResponsiveDialogContextValue>({
    useDesktopDialog: true,
  })

export interface ResponsiveDialogProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  forceMode?: ResponsiveDialogMode
  breakpointPx?: number
  children: React.ReactNode
}

/**
 * Single-API modal wrapper that renders `Dialog` on desktop and `Drawer` on mobile.
 * When a ResponsiveDialog contains a form, it must use `react-hook-form` with `zod`
 * (`zodResolver`), wrapping `FieldGroup` and `ResponsiveDialogFooter` in `<form noValidate>`.
 */
function ResponsiveDialog({
  open,
  defaultOpen,
  onOpenChange,
  forceMode = "auto",
  breakpointPx = 768,
  children,
}: ResponsiveDialogProps) {
  const isDesktop = useIsDesktop(breakpointPx, true)
  const useDesktopDialog =
    forceMode === "dialog"
      ? true
      : forceMode === "drawer"
        ? false
        : isDesktop

  const handleOpenChange = (nextOpen: boolean) => {
    onOpenChange?.(nextOpen)
  }

  return (
    <ResponsiveDialogContext.Provider value={{ useDesktopDialog }}>
      {useDesktopDialog ? (
        <Dialog
          open={open}
          defaultOpen={defaultOpen}
          onOpenChange={handleOpenChange}
        >
          {children}
        </Dialog>
      ) : (
        <Drawer
          open={open}
          defaultOpen={defaultOpen}
          onOpenChange={handleOpenChange}
        >
          {children}
        </Drawer>
      )}
    </ResponsiveDialogContext.Provider>
  )
}

function ResponsiveDialogTrigger(
  props: Omit<React.ComponentProps<typeof DialogTrigger>, "handle">
) {
  const { useDesktopDialog } = React.useContext(ResponsiveDialogContext)
  if (useDesktopDialog) {
    return <DialogTrigger {...props} />
  }
  return <DrawerTrigger {...props} />
}

function ResponsiveDialogClose(
  props: React.ComponentProps<typeof DialogClose>
) {
  const { useDesktopDialog } = React.useContext(ResponsiveDialogContext)
  if (useDesktopDialog) {
    return <DialogClose {...props} />
  }
  return <DrawerClose {...props} />
}

function ResponsiveDialogContent({
  className,
  children,
  showCloseButton = true,
  fullScreenOnMobile = false,
}: {
  className?: string
  children: React.ReactNode
  showCloseButton?: boolean
  fullScreenOnMobile?: boolean
}) {
  const { useDesktopDialog } = React.useContext(ResponsiveDialogContext)
  if (useDesktopDialog) {
    return (
      <DialogContent className={className} showCloseButton={showCloseButton}>
        {children}
      </DialogContent>
    )
  }
  return (
    <DrawerContent
      className={className}
      showCloseButton={showCloseButton}
      fullScreenOnMobile={fullScreenOnMobile}
    >
      {children}
    </DrawerContent>
  )
}

function ResponsiveDialogHeader({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const { useDesktopDialog } = React.useContext(ResponsiveDialogContext)
  if (useDesktopDialog) {
    return <DialogHeader className={className} {...props} />
  }
  return <DrawerHeader className={className} {...props} />
}

function ResponsiveDialogTitle({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  const { useDesktopDialog } = React.useContext(ResponsiveDialogContext)
  if (useDesktopDialog) {
    return <DialogTitle className={className}>{children}</DialogTitle>
  }
  return <DrawerTitle className={className}>{children}</DrawerTitle>
}

function ResponsiveDialogDescription({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  const { useDesktopDialog } = React.useContext(ResponsiveDialogContext)
  if (useDesktopDialog) {
    return (
      <DialogDescription className={className}>{children}</DialogDescription>
    )
  }
  return <DrawerDescription className={className}>{children}</DrawerDescription>
}

function ResponsiveDialogFooter({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const { useDesktopDialog } = React.useContext(ResponsiveDialogContext)
  if (useDesktopDialog) {
    return <DialogFooter className={cn(className)} {...props} />
  }
  return <DrawerFooter className={cn(className)} {...props} />
}

export {
  ResponsiveDialog,
  ResponsiveDialogTrigger,
  ResponsiveDialogClose,
  ResponsiveDialogContent,
  ResponsiveDialogHeader,
  ResponsiveDialogTitle,
  ResponsiveDialogDescription,
  ResponsiveDialogFooter,
}
