import * as React from "react"
import { OTPField as OTPFieldPrimitive } from "@base-ui/react/otp-field"
import { MinusIcon } from "lucide-react"

import { cn } from "@/lib/utils"

export interface InputOTPProps extends OTPFieldPrimitive.Root.Props {
  invalid?: boolean
}

function InputOTP({
  className,
  invalid,
  "aria-invalid": ariaInvalid,
  ...props
}: InputOTPProps) {
  const isInvalid = Boolean(invalid ?? ariaInvalid)

  return (
    <OTPFieldPrimitive.Root
      data-slot="input-otp"
      data-invalid={isInvalid ? "" : undefined}
      aria-invalid={isInvalid || undefined}
      className={cn(
        "group/otp flex flex-wrap items-center gap-2 has-[:disabled]:opacity-50",
        className
      )}
      {...props}
    />
  )
}

function InputOTPGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="input-otp-group"
      className={cn("flex items-center", className)}
      {...props}
    />
  )
}

function InputOTPSlot({ className, ...props }: OTPFieldPrimitive.Input.Props) {
  return (
    <OTPFieldPrimitive.Input
      data-slot="input-otp-slot"
      className={cn(
        "relative flex size-10 sm:size-11 items-center justify-center border-y-[length:var(--border-width)] border-r-[length:var(--border-width)] border-input bg-background text-center font-mono text-base font-semibold text-foreground shadow-xs transition-[color,box-shadow,border-color] outline-none first:rounded-l-md first:border-l-[length:var(--border-width)] last:rounded-r-md selection:bg-primary selection:text-primary-foreground focus-visible:z-10 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/35 group-data-[invalid]/otp:border-destructive group-data-[invalid]/otp:ring-3 group-data-[invalid]/otp:ring-destructive/20 data-[invalid]:border-destructive disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
}

function InputOTPSeparator({
  className,
  children,
  ...props
}: OTPFieldPrimitive.Separator.Props) {
  return (
    <OTPFieldPrimitive.Separator
      data-slot="input-otp-separator"
      className={cn("flex items-center text-muted-foreground", className)}
      {...props}
    >
      {children ?? <MinusIcon className="size-4" />}
    </OTPFieldPrimitive.Separator>
  )
}

export { InputOTP, InputOTPGroup, InputOTPSlot, InputOTPSeparator }
