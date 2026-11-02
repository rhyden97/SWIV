import * as React from "react"
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon } from "lucide-react"

import { useIsDesktop } from "@/lib/use-media-query"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Spinner } from "@/components/ui/spinner"

export interface StepperStep {
  id: string
  title: string
  subtitle?: string
  optional?: boolean
}

export interface StepperProps {
  steps: StepperStep[]
  currentStep: number
  onStepChange?: (stepIndex: number) => void
  allowClickCompleted?: boolean
  onPrevious?: () => void
  onNext?: () => void
  onComplete?: () => void
  previousLabel?: string
  nextLabel?: string
  completeLabel?: string
  isSubmitting?: boolean
  canProceed?: boolean
  showFooter?: boolean
  stickyFooterOnMobile?: boolean
  contained?: boolean
  forceMode?: "auto" | "desktop" | "mobile"
  breakpointPx?: number
  className?: string
  children?: React.ReactNode
}

/**
 * Reusable adaptive stepper: renders numbered horizontal steps on desktop and
 * a compact "Step X of N" header + linear Progress + thumb-friendly footer on mobile.
 */
export function Stepper({
  steps,
  currentStep,
  onStepChange,
  allowClickCompleted = true,
  onPrevious,
  onNext,
  onComplete,
  previousLabel = "Previous",
  nextLabel = "Next",
  completeLabel = "Complete",
  isSubmitting = false,
  canProceed = true,
  showFooter,
  stickyFooterOnMobile = true,
  contained = false,
  forceMode = "auto",
  breakpointPx = 768,
  className,
  children,
}: StepperProps) {
  const isDesktop = useIsDesktop(breakpointPx, true)
  const useDesktopStepper =
    forceMode === "desktop" ? true : forceMode === "mobile" ? false : isDesktop

  const safeStep = Math.max(0, Math.min(steps.length - 1, currentStep))
  const activeStep = steps[safeStep]
  const isFirst = safeStep === 0
  const isLast = safeStep >= steps.length - 1
  const progressValue =
    steps.length > 0 ? Math.round(((safeStep + 1) / steps.length) * 100) : 0

  const showNavigation =
    showFooter ?? Boolean(onPrevious || onNext || onComplete || onStepChange)

  const handlePrevious = () => {
    if (onPrevious) {
      onPrevious()
      return
    }
    if (!isFirst) {
      onStepChange?.(safeStep - 1)
    }
  }

  const handleForward = () => {
    if (isLast) {
      onComplete?.()
      return
    }
    if (onNext) {
      onNext()
      return
    }
    onStepChange?.(safeStep + 1)
  }

  return (
    <div
      data-slot="stepper"
      data-mode={useDesktopStepper ? "desktop" : "mobile"}
      className={cn("flex w-full min-w-0 flex-col gap-5", className)}
    >
      {useDesktopStepper ? (
        <nav aria-label="Steps" className="w-full">
          <ol className="flex w-full items-center gap-2">
            {steps.map((step, index) => {
              const isCompleted = index < safeStep
              const isCurrent = index === safeStep
              const canSelect = Boolean(
                onStepChange && allowClickCompleted && isCompleted
              )

              return (
                <React.Fragment key={step.id}>
                  <li className="min-w-0 flex-1">
                    <button
                      type="button"
                      disabled={!canSelect}
                      aria-current={isCurrent ? "step" : undefined}
                      onClick={() => {
                        if (canSelect) onStepChange?.(index)
                      }}
                      className={cn(
                        "flex w-full items-center gap-2.5 rounded-lg border-[length:var(--border-width)] px-3 py-2 text-left transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/35",
                        isCurrent
                          ? "border-primary bg-accent/55 text-foreground"
                          : isCompleted
                            ? "border-border bg-card text-foreground hover:bg-muted/50 cursor-pointer"
                            : "border-border/60 bg-muted/25 text-muted-foreground opacity-75 cursor-default"
                      )}
                    >
                      <span
                        className={cn(
                          "flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold tabular-nums",
                          isCompleted
                            ? "bg-success text-success-foreground"
                            : isCurrent
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted text-muted-foreground"
                        )}
                      >
                        {isCompleted ? (
                          <CheckIcon className="size-3.5" />
                        ) : (
                          index + 1
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-1.5">
                          <span className="truncate text-xs font-semibold">
                            {step.title}
                          </span>
                          {step.optional ? (
                            <span className="text-[10px] font-normal text-muted-foreground">
                              Optional
                            </span>
                          ) : null}
                        </span>
                        {step.subtitle ? (
                          <span className="block truncate text-[11px] text-muted-foreground">
                            {step.subtitle}
                          </span>
                        ) : null}
                      </span>
                    </button>
                  </li>
                  {index < steps.length - 1 ? (
                    <span
                      aria-hidden="true"
                      className={cn(
                        "h-px w-4 shrink-0",
                        index < safeStep ? "bg-success" : "bg-border"
                      )}
                    />
                  ) : null}
                </React.Fragment>
              )
            })}
          </ol>
        </nav>
      ) : (
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-xs font-medium text-muted-foreground">
                Step {safeStep + 1} of {steps.length}
                {activeStep ? ` · ${activeStep.title}` : ""}
              </div>
              {activeStep?.subtitle ? (
                <div className="truncate text-xs text-muted-foreground/80">
                  {activeStep.subtitle}
                </div>
              ) : null}
            </div>
            <Badge variant="secondary" className="shrink-0 font-mono tabular-nums">
              {progressValue}%
            </Badge>
          </div>
          <Progress value={progressValue} aria-label="Step progress" />
        </div>
      )}

      {children ? <div className="min-w-0">{children}</div> : null}

      {showNavigation ? (
        <div
          data-slot="stepper-footer"
          className={cn(
            "flex items-center justify-between gap-3 pt-2",
            !useDesktopStepper &&
              stickyFooterOnMobile &&
              (contained
                ? "sticky bottom-0 z-10 border-t-[length:var(--border-width)] border-border bg-background/95 py-3 backdrop-blur-md"
                : "sticky bottom-0 z-20 -mx-2 border-t-[length:var(--border-width)] border-border bg-background/95 px-2 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] backdrop-blur-md")
          )}
        >
          <Button
            type="button"
            variant="outline"
            disabled={isFirst || isSubmitting}
            onClick={handlePrevious}
            className={!useDesktopStepper ? "min-h-11 flex-1" : undefined}
          >
            <ArrowLeftIcon data-icon="inline-start" />
            {previousLabel}
          </Button>

          <Button
            type="button"
            disabled={!canProceed || isSubmitting}
            onClick={handleForward}
            className={!useDesktopStepper ? "min-h-11 flex-1" : undefined}
          >
            {isSubmitting ? (
              <>
                <Spinner data-icon="inline-start" />
                Saving...
              </>
            ) : isLast ? (
              <>
                {completeLabel}
                <CheckIcon data-icon="inline-end" />
              </>
            ) : (
              <>
                {nextLabel}
                <ArrowRightIcon data-icon="inline-end" />
              </>
            )}
          </Button>
        </div>
      ) : null}
    </div>
  )
}
