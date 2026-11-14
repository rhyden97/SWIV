import * as React from "react"

import { cn } from "@/lib/utils"
import {
  BACKGROUND_META_MAP,
  getBackgroundSvgSpec,
  getMaskStyle,
  resolveToneColors,
  SCALE_MULTIPLIER,
  type BackgroundMask,
  type BackgroundPatternVariant,
  type BackgroundScale,
  type BackgroundTone,
  type BackgroundToneColors,
  type SvgNodeSpec,
} from "@/components/blocks/backgrounds/patterns"

export interface BackgroundPatternProps {
  variant?: BackgroundPatternVariant
  tone?: BackgroundTone
  mask?: BackgroundMask
  scale?: BackgroundScale
  opacity?: number
  className?: string
  style?: React.CSSProperties
}

export type BackgroundInput =
  | BackgroundPatternVariant
  | BackgroundPatternProps
  | false

export function resolveBackgroundProps(
  input?: BackgroundInput
): BackgroundPatternProps | null {
  if (!input) return null
  if (typeof input === "string") {
    return { variant: input }
  }
  return input
}

function resolveSvgColor(
  ref: "primary" | "secondary" | "glow" | "none" | string | undefined,
  colors: BackgroundToneColors,
  idPrefix: string
): string | undefined {
  if (!ref) return undefined
  if (ref === "none") return "none"
  if (ref === "primary") return colors.stroke
  if (ref === "secondary") return colors.secondaryStroke
  if (ref === "glow") return colors.glow
  if (ref.startsWith("url(#")) {
    const suffix = ref.slice(5, -1)
    return `url(#${idPrefix}-${suffix})`
  }
  return ref
}

function renderSvgNode(
  node: SvgNodeSpec,
  index: number,
  colors: BackgroundToneColors,
  idPrefix: string
): React.ReactNode {
  switch (node.tag) {
    case "path":
      return (
        <path
          key={index}
          d={node.d}
          fill={resolveSvgColor(node.fill, colors, idPrefix) ?? "none"}
          stroke={resolveSvgColor(node.stroke, colors, idPrefix) ?? "none"}
          strokeWidth={node.strokeWidth}
          strokeOpacity={node.strokeOpacity}
          fillOpacity={node.fillOpacity}
          strokeDasharray={node.strokeDasharray}
        />
      )
    case "circle":
      return (
        <circle
          key={index}
          cx={node.cx}
          cy={node.cy}
          r={node.r}
          fill={resolveSvgColor(node.fill, colors, idPrefix) ?? "none"}
          stroke={resolveSvgColor(node.stroke, colors, idPrefix) ?? "none"}
          strokeWidth={node.strokeWidth}
          strokeOpacity={node.strokeOpacity}
          fillOpacity={node.fillOpacity}
          strokeDasharray={node.strokeDasharray}
        />
      )
    case "line":
      return (
        <line
          key={index}
          x1={node.x1}
          y1={node.y1}
          x2={node.x2}
          y2={node.y2}
          stroke={resolveSvgColor(node.stroke, colors, idPrefix) ?? "none"}
          strokeWidth={node.strokeWidth}
          strokeOpacity={node.strokeOpacity}
        />
      )
    case "ellipse":
      return (
        <ellipse
          key={index}
          cx={node.cx}
          cy={node.cy}
          rx={node.rx}
          ry={node.ry}
          fill={resolveSvgColor(node.fill, colors, idPrefix) ?? "none"}
          stroke={resolveSvgColor(node.stroke, colors, idPrefix) ?? "none"}
          strokeWidth={node.strokeWidth}
          strokeOpacity={node.strokeOpacity}
          fillOpacity={node.fillOpacity}
        />
      )
    case "rect":
      return (
        <rect
          key={index}
          x={node.x}
          y={node.y}
          width={node.width}
          height={node.height}
          fill={resolveSvgColor(node.fill, colors, idPrefix)}
          fillOpacity={node.fillOpacity}
          filter={
            node.filterId ? `url(#${idPrefix}-${node.filterId})` : undefined
          }
        />
      )
  }
}

export function BackgroundPattern({
  variant = "grid",
  tone,
  mask,
  scale = "md",
  opacity,
  className,
  style,
}: BackgroundPatternProps) {
  const rawId = React.useId()
  const idPrefix = React.useMemo(
    () => `swgvi-bg-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`,
    [rawId]
  )

  const meta = BACKGROUND_META_MAP[variant]
  const resolvedTone = tone ?? meta.recommendedTone
  const resolvedMask = mask ?? meta.recommendedMask
  const resolvedOpacity = opacity ?? meta.defaultOpacity
  const scaleFactor = SCALE_MULTIPLIER[scale]
  const colors = resolveToneColors(resolvedTone)
  const spec = getBackgroundSvgSpec(variant)
  const maskStyle = getMaskStyle(resolvedMask)

  return (
    <div
      aria-hidden="true"
      data-slot="background-pattern"
      data-variant={variant}
      data-tone={resolvedTone}
      data-mask={resolvedMask}
      data-scale={scale}
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden select-none",
        className
      )}
      style={{
        ...maskStyle,
        ...style,
      }}
    >
      {spec.kind === "pattern" ? (
        <svg
          className="size-full"
          xmlns="http://www.w3.org/2000/svg"
          style={{ opacity: resolvedOpacity }}
        >
          <defs>
            <pattern
              id={`${idPrefix}-pattern`}
              width={spec.width}
              height={spec.height}
              patternUnits="userSpaceOnUse"
              patternTransform={
                scaleFactor !== 1 ? `scale(${scaleFactor})` : undefined
              }
            >
              {spec.nodes.map((node, index) =>
                renderSvgNode(node, index, colors, idPrefix)
              )}
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#${idPrefix}-pattern)`} />
        </svg>
      ) : (
        <svg
          className="size-full"
          xmlns="http://www.w3.org/2000/svg"
          viewBox={spec.viewBox}
          preserveAspectRatio={spec.preserveAspectRatio}
          style={{ opacity: resolvedOpacity }}
        >
          {spec.gradients || spec.filter ? (
            <defs>
              {spec.gradients?.map((grad) =>
                grad.type === "radial" ? (
                  <radialGradient
                    key={grad.idSuffix}
                    id={`${idPrefix}-${grad.idSuffix}`}
                    cx={grad.cx}
                    cy={grad.cy}
                    r={grad.r}
                  >
                    {grad.stops.map((stop, idx) => (
                      <stop
                        key={idx}
                        offset={stop.offset}
                        stopColor={colors[stop.colorRole]}
                        stopOpacity={stop.opacity}
                      />
                    ))}
                  </radialGradient>
                ) : (
                  <linearGradient
                    key={grad.idSuffix}
                    id={`${idPrefix}-${grad.idSuffix}`}
                    x1={grad.x1}
                    y1={grad.y1}
                    x2={grad.x2}
                    y2={grad.y2}
                  >
                    {grad.stops.map((stop, idx) => (
                      <stop
                        key={idx}
                        offset={stop.offset}
                        stopColor={colors[stop.colorRole]}
                        stopOpacity={stop.opacity}
                      />
                    ))}
                  </linearGradient>
                )
              )}
              {spec.filter ? (
                <filter
                  id={`${idPrefix}-${spec.filter.idSuffix}`}
                  x="0%"
                  y="0%"
                  width="100%"
                  height="100%"
                >
                  <feTurbulence
                    type="fractalNoise"
                    baseFrequency={spec.filter.baseFrequency}
                    numOctaves={spec.filter.numOctaves}
                    stitchTiles="stitch"
                  />
                  <feColorMatrix type="saturate" values="0" />
                </filter>
              ) : null}
            </defs>
          ) : null}
          {spec.nodes.map((node, index) =>
            renderSvgNode(node, index, colors, idPrefix)
          )}
        </svg>
      )}
    </div>
  )
}

export type BackgroundSurfaceTone = "background" | "card" | "muted" | "sidebar"

const SURFACE_CLASS_MAP: Record<BackgroundSurfaceTone, string> = {
  background: "bg-background text-foreground",
  card: "bg-card text-card-foreground",
  muted: "bg-muted/40 text-foreground",
  sidebar: "bg-sidebar text-sidebar-foreground",
}

export interface BackgroundSurfaceProps extends BackgroundPatternProps {
  surface?: BackgroundSurfaceTone
  contentClassName?: string
  children?: React.ReactNode
}

export function BackgroundSurface({
  variant = "grid",
  tone,
  mask,
  scale,
  opacity,
  surface = "card",
  className,
  contentClassName,
  style,
  children,
}: BackgroundSurfaceProps) {
  return (
    <div
      data-slot="background-surface"
      className={cn(
        "relative overflow-hidden",
        SURFACE_CLASS_MAP[surface],
        className
      )}
      style={style}
    >
      <BackgroundPattern
        variant={variant}
        tone={tone}
        mask={mask}
        scale={scale}
        opacity={opacity}
      />
      <div className={cn("relative z-10", contentClassName)}>{children}</div>
    </div>
  )
}
