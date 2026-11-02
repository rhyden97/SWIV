import * as React from "react"

import { cn } from "@/lib/utils"

export interface ScrollRailProps extends React.ComponentProps<"div"> {
  fadeEdges?: boolean
  snap?: boolean
}

function ScrollRail({
  className,
  children,
  fadeEdges = true,
  snap = true,
  style,
  ...props
}: ScrollRailProps) {
  const railRef = React.useRef<HTMLDivElement>(null)
  const [canScrollLeft, setCanScrollLeft] = React.useState(false)
  const [canScrollRight, setCanScrollRight] = React.useState(false)

  const syncScrollIndicators = React.useCallback(() => {
    const node = railRef.current
    if (!node) return
    const { scrollLeft, scrollWidth, clientWidth } = node
    setCanScrollLeft(scrollLeft > 4)
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 4)
  }, [])

  React.useEffect(() => {
    syncScrollIndicators()
    const node = railRef.current
    if (!node || typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(syncScrollIndicators)
    observer.observe(node)
    return () => observer.disconnect()
  }, [syncScrollIndicators, children])

  const maskGradient = React.useMemo(() => {
    if (!fadeEdges) return undefined
    if (canScrollLeft && canScrollRight) {
      return "linear-gradient(to right, transparent, black 28px, black calc(100% - 28px), transparent)"
    }
    if (canScrollLeft) {
      return "linear-gradient(to right, transparent, black 28px, black 100%)"
    }
    if (canScrollRight) {
      return "linear-gradient(to right, black 0%, black calc(100% - 28px), transparent)"
    }
    return undefined
  }, [fadeEdges, canScrollLeft, canScrollRight])

  return (
    <div data-slot="scroll-rail" className={cn("relative min-w-0", className)}>
      <div
        ref={railRef}
        onScroll={syncScrollIndicators}
        style={{
          ...style,
          ...(maskGradient
            ? {
                maskImage: maskGradient,
                WebkitMaskImage: maskGradient,
              }
            : null),
        }}
        className={cn(
          "flex w-full items-center gap-2 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          snap && "snap-x snap-mandatory [&>*]:snap-start"
        )}
        {...props}
      >
        {children}
      </div>
    </div>
  )
}

export { ScrollRail }
