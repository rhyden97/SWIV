import * as React from "react"
import { CheckIcon, CopyIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button, type ButtonProps } from "@/components/ui/button"

export interface CopyButtonProps
  extends Omit<ButtonProps, "onClick" | "children"> {
  value: string
  label?: string
  copiedLabel?: string
  timeoutMs?: number
  onCopied?: () => void
}

/**
 * Accessible clipboard copy button with transient check feedback and polite
 * live-region announcement.
 */
export function CopyButton({
  value,
  label,
  copiedLabel = "Copied",
  timeoutMs = 1500,
  onCopied,
  variant = "outline",
  size,
  className,
  ...props
}: CopyButtonProps) {
  const [copied, setCopied] = React.useState(false)
  const timerRef = React.useRef<number | null>(null)

  React.useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
      }
    }
  }, [])

  const handleCopy = async () => {
    if (typeof navigator === "undefined" || !navigator.clipboard?.writeText) {
      return
    }
    await navigator.clipboard.writeText(value)
    setCopied(true)
    onCopied?.()

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current)
    }
    timerRef.current = window.setTimeout(() => {
      setCopied(false)
      timerRef.current = null
    }, timeoutMs)
  }

  const resolvedSize = size ?? (label ? "sm" : "icon-sm")

  return (
    <Button
      type="button"
      variant={variant}
      size={resolvedSize}
      aria-label={props["aria-label"] ?? (copied ? copiedLabel : label ?? "Copy to clipboard")}
      data-slot="copy-button"
      data-copied={copied || undefined}
      onClick={handleCopy}
      className={cn(label && "max-w-full min-w-0 overflow-hidden", className)}
      {...props}
    >
      {copied ? (
        <CheckIcon data-icon={label ? "inline-start" : undefined} />
      ) : (
        <CopyIcon data-icon={label ? "inline-start" : undefined} />
      )}
      {label ? (
        <span className="min-w-0 truncate">
          {copied ? copiedLabel : label}
        </span>
      ) : null}
      <span role="status" aria-live="polite" className="sr-only">
        {copied ? copiedLabel : ""}
      </span>
    </Button>
  )
}
