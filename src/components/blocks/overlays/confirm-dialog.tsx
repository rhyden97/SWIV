import * as React from "react"
import { AlertCircleIcon } from "lucide-react"

import { useIsDesktop } from "@/lib/use-media-query"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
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
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"

export interface ConfirmDialogProps {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  trigger?: React.ReactElement
  title: string
  description: string
  confirmLabel?: string
  cancelLabel?: string
  variant?: "default" | "destructive"
  confirmText?: string
  responsive?: boolean
  forceMode?: "auto" | "dialog" | "drawer"
  breakpointPx?: number
  onConfirm: () => Promise<void> | void
}

export function ConfirmDialog({
  open: controlledOpen,
  onOpenChange,
  trigger,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "default",
  confirmText,
  responsive = true,
  forceMode = "auto",
  breakpointPx = 768,
  onConfirm,
}: ConfirmDialogProps) {
  const isDesktop = useIsDesktop(breakpointPx, true)
  const useDrawer =
    responsive &&
    (forceMode === "drawer" || (forceMode === "auto" && !isDesktop))

  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(false)
  const [typedText, setTypedText] = React.useState("")
  const [isPending, setIsPending] = React.useState(false)
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null)
  const inputId = React.useId()

  const isControlled = controlledOpen !== undefined
  const open = isControlled ? controlledOpen : uncontrolledOpen

  const setOpen = (nextOpen: boolean) => {
    if (!nextOpen && isPending) return
    if (!isControlled) {
      setUncontrolledOpen(nextOpen)
    }
    onOpenChange?.(nextOpen)
    if (!nextOpen) {
      setTypedText("")
      setErrorMessage(null)
    }
  }

  const requiresTypedConfirmation = Boolean(confirmText && confirmText.length > 0)
  const canConfirm =
    !isPending &&
    (!requiresTypedConfirmation || typedText.trim() === confirmText)

  const handleConfirm = async () => {
    if (!canConfirm) return
    setIsPending(true)
    setErrorMessage(null)
    try {
      await onConfirm()
      setIsPending(false)
      if (!isControlled) {
        setUncontrolledOpen(false)
      }
      onOpenChange?.(false)
      setTypedText("")
    } catch (error) {
      setIsPending(false)
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Action could not be completed. Please try again."
      )
    }
  }

  const confirmationBody = (
    <>
      {errorMessage ? (
        <Alert variant="destructive">
          <AlertCircleIcon />
          <AlertDescription>{errorMessage}</AlertDescription>
        </Alert>
      ) : null}

      {requiresTypedConfirmation ? (
        <Field>
          <FieldLabel htmlFor={inputId}>
            Type{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs font-semibold text-foreground">
              {confirmText}
            </code>{" "}
            to confirm
          </FieldLabel>
          <Input
            id={inputId}
            value={typedText}
            onChange={(event) => setTypedText(event.target.value)}
            placeholder={confirmText}
            autoComplete="off"
            disabled={isPending}
          />
        </Field>
      ) : null}
    </>
  )

  const confirmButtonContent = isPending ? (
    <>
      <Spinner data-icon="inline-start" />
      Processing...
    </>
  ) : (
    confirmLabel
  )

  if (useDrawer) {
    return (
      <Drawer open={open} onOpenChange={setOpen}>
        {trigger ? <DrawerTrigger render={trigger} /> : null}
        <DrawerContent showCloseButton={!isPending}>
          <DrawerHeader>
            <DrawerTitle>{title}</DrawerTitle>
            <DrawerDescription>{description}</DrawerDescription>
          </DrawerHeader>

          {confirmationBody}

          <DrawerFooter>
            <DrawerClose
              render={
                <Button
                  type="button"
                  variant="outline"
                  disabled={isPending}
                  className="min-h-11 w-full sm:w-auto"
                />
              }
            >
              {cancelLabel}
            </DrawerClose>
            <Button
              type="button"
              variant={variant === "destructive" ? "destructive" : "default"}
              disabled={!canConfirm}
              onClick={handleConfirm}
              className="min-h-11 w-full sm:w-auto"
            >
              {confirmButtonContent}
            </Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    )
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      {trigger ? <AlertDialogTrigger render={trigger} /> : null}
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>

        {confirmationBody}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>
            {cancelLabel}
          </AlertDialogCancel>
          <AlertDialogAction
            variant={variant === "destructive" ? "destructive" : "default"}
            disabled={!canConfirm}
            onClick={handleConfirm}
          >
            {confirmButtonContent}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
