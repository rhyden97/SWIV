import { Progress as ProgressPrimitive } from "@base-ui/react/progress"

import { cn } from "@/lib/utils"

export type ProgressTone = "default" | "success" | "warning" | "destructive"

export interface ProgressProps extends ProgressPrimitive.Root.Props {
  label?: string
  showValue?: boolean
  tone?: ProgressTone
}

const TONE_INDICATOR_CLASS: Record<ProgressTone, string> = {
  default: "bg-primary",
  success: "bg-success",
  warning: "bg-warning",
  destructive: "bg-destructive",
}

function Progress({
  className,
  value = 0,
  max = 100,
  label,
  showValue = false,
  tone = "default",
  ...props
}: ProgressProps) {
  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      value={value}
      max={max}
      className={cn("flex w-full flex-col gap-1.5", className)}
      {...props}
    >
      {label || showValue ? (
        <div className="flex items-center justify-between gap-2 text-xs">
          {label ? (
            <ProgressPrimitive.Label className="font-medium text-foreground">
              {label}
            </ProgressPrimitive.Label>
          ) : (
            <span />
          )}
          {showValue ? (
            <ProgressPrimitive.Value className="font-mono text-muted-foreground tabular-nums" />
          ) : null}
        </div>
      ) : null}
      <ProgressPrimitive.Track
        data-slot="progress-track"
        className="h-2 w-full overflow-hidden rounded-full bg-muted"
      >
        <ProgressPrimitive.Indicator
          data-slot="progress-indicator"
          className={cn(
            "h-full rounded-full transition-[width] duration-300",
            TONE_INDICATOR_CLASS[tone]
          )}
        />
      </ProgressPrimitive.Track>
    </ProgressPrimitive.Root>
  )
}

export { Progress }
