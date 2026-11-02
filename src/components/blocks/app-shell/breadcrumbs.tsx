import * as React from "react"

import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import {
  defaultRenderLink,
  type BreadcrumbSegment,
  type RenderLinkFn,
} from "@/components/blocks/app-shell/types"

export interface AppBreadcrumbsProps {
  segments: BreadcrumbSegment[]
  renderLink?: RenderLinkFn
  maxItems?: number
  className?: string
}

export function AppBreadcrumbs({
  segments,
  renderLink = defaultRenderLink,
  maxItems = 4,
  className,
}: AppBreadcrumbsProps) {
  if (segments.length === 0) return null

  const shouldCollapse = maxItems >= 3 && segments.length > maxItems
  const visibleSegments = shouldCollapse
    ? [segments[0], ...segments.slice(-(maxItems - 2))]
    : segments

  return (
    <Breadcrumb className={className}>
      <BreadcrumbList>
        {visibleSegments.map((segment, index) => {
          const isLast = index === visibleSegments.length - 1
          const showEllipsisAfterFirst = shouldCollapse && index === 0

          return (
            <React.Fragment key={`${segment.label}-${index}`}>
              <BreadcrumbItem>
                {isLast || !segment.href ? (
                  <BreadcrumbPage>{segment.label}</BreadcrumbPage>
                ) : (
                  <BreadcrumbLink
                    render={
                      renderLink({
                        href: segment.href,
                        children: segment.label,
                      }) as React.ReactElement
                    }
                  />
                )}
              </BreadcrumbItem>

              {!isLast ? <BreadcrumbSeparator /> : null}

              {showEllipsisAfterFirst ? (
                <>
                  <BreadcrumbItem>
                    <BreadcrumbEllipsis />
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                </>
              ) : null}
            </React.Fragment>
          )
        })}
      </BreadcrumbList>
    </Breadcrumb>
  )
}
