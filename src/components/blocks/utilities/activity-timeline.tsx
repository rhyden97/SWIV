import * as React from "react"
import { HistoryIcon, SearchIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export type ActivityCategory = "security" | "billing" | "team" | "system"

export interface ActivityEvent {
  id: string
  actor: {
    name: string
    email?: string
    avatarUrl?: string
  }
  action: string
  target?: string
  category: ActivityCategory
  timestamp: string
  metadata?: string[]
  tone?: "default" | "success" | "warning" | "destructive"
}

export interface ActivityTimelineProps {
  events: ActivityEvent[]
  title?: string
  description?: string
  searchable?: boolean
  filterable?: boolean
  className?: string
}

const CATEGORY_FILTER_ITEMS: {
  value: "all" | ActivityCategory
  label: string
}[] = [
  { value: "all", label: "All categories" },
  { value: "security", label: "Security" },
  { value: "billing", label: "Billing" },
  { value: "team", label: "Team" },
  { value: "system", label: "System" },
]

const TONE_DOT_CLASS: Record<NonNullable<ActivityEvent["tone"]>, string> = {
  default: "bg-primary",
  success: "bg-success",
  warning: "bg-warning",
  destructive: "bg-destructive",
}

function getInitials(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "EV"
  )
}

export function ActivityTimeline({
  events,
  title = "Activity & Audit Log",
  description = "Chronological trail of security, billing, and team configuration updates.",
  searchable = true,
  filterable = true,
  className,
}: ActivityTimelineProps) {
  const [query, setQuery] = React.useState("")
  const [category, setCategory] = React.useState<"all" | ActivityCategory>(
    "all"
  )

  const filteredEvents = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    return events.filter((event) => {
      if (category !== "all" && event.category !== category) return false
      if (!q) return true
      const searchableText = [
        event.actor.name,
        event.actor.email ?? "",
        event.action,
        event.target ?? "",
        ...(event.metadata ?? []),
      ]
        .join(" ")
        .toLowerCase()
      return searchableText.includes(q)
    })
  }, [category, events, query])

  return (
    <Card className={cn("@container w-full min-w-0", className)}>
      <CardHeader className="flex flex-col gap-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <CardTitle>{title}</CardTitle>
            <CardDescription className="mt-1">{description}</CardDescription>
          </div>
          <Badge variant="outline" className="font-mono tabular-nums">
            {filteredEvents.length} events
          </Badge>
        </div>

        {searchable || filterable ? (
          <div className="flex flex-col gap-2.5 @md:flex-row @md:items-center">
            {searchable ? (
              <div className="min-w-0 flex-1">
                <InputGroup>
                  <InputGroupAddon align="inline-start">
                    <SearchIcon />
                  </InputGroupAddon>
                  <InputGroupInput
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Filter by actor, target, or action..."
                    aria-label="Search activity events"
                  />
                </InputGroup>
              </div>
            ) : null}

            {filterable ? (
              <div className="w-full @md:w-48">
                <Select
                  items={CATEGORY_FILTER_ITEMS}
                  value={category}
                  onValueChange={(nextCat) => {
                    if (nextCat) {
                      setCategory(nextCat as "all" | ActivityCategory)
                    }
                  }}
                >
                  <SelectTrigger aria-label="Filter by category">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {CATEGORY_FILTER_ITEMS.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
            ) : null}
          </div>
        ) : null}
      </CardHeader>

      <CardContent>
        {filteredEvents.length === 0 ? (
          <Empty className="p-6">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <HistoryIcon />
              </EmptyMedia>
              <EmptyTitle>No matching activity</EmptyTitle>
              <EmptyDescription>
                Adjust your search query or category filter to inspect audit
                history.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => {
                  setQuery("")
                  setCategory("all")
                }}
              >
                Reset filters
              </Button>
            </EmptyContent>
          </Empty>
        ) : (
          <ol className="flex flex-col">
            {filteredEvents.map((event, index) => {
              const isLast = index === filteredEvents.length - 1
              const dotClass = TONE_DOT_CLASS[event.tone ?? "default"]
              return (
                <li
                  key={event.id}
                  className={cn(
                    "relative flex gap-3.5",
                    !isLast ? "pb-5" : undefined
                  )}
                >
                  {!isLast ? (
                    <span
                      aria-hidden="true"
                      className="absolute top-6 bottom-0 left-[11px] w-px bg-border"
                    />
                  ) : null}

                  <div className="relative z-10 mt-1 flex size-6 shrink-0 items-center justify-center rounded-full border-[length:var(--border-width)] border-border bg-card">
                    <span className={cn("size-2 rounded-full", dotClass)} />
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col gap-1.5 rounded-lg border-[length:var(--border-width)] border-border/80 bg-muted/20 p-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <Avatar className="size-6">
                          {event.actor.avatarUrl ? (
                            <AvatarImage
                              src={event.actor.avatarUrl}
                              alt={event.actor.name}
                            />
                          ) : null}
                          <AvatarFallback className="text-[10px]">
                            {getInitials(event.actor.name)}
                          </AvatarFallback>
                        </Avatar>
                        <p className="min-w-0 text-sm text-foreground">
                          <span className="font-semibold">
                            {event.actor.name}
                          </span>{" "}
                          <span className="text-muted-foreground">
                            {event.action}
                          </span>
                          {event.target ? (
                            <>
                              {" "}
                              <span className="font-medium text-foreground">
                                {event.target}
                              </span>
                            </>
                          ) : null}
                        </p>
                      </div>

                      <time className="shrink-0 font-mono text-[11px] text-muted-foreground tabular-nums">
                        {event.timestamp}
                      </time>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge
                        variant="secondary"
                        className="text-[10px] capitalize"
                      >
                        {event.category}
                      </Badge>
                      {event.metadata?.map((item) => (
                        <Badge
                          key={item}
                          variant="outline"
                          className="font-mono text-[10px]"
                        >
                          {item}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </li>
              )
            })}
          </ol>
        )}
      </CardContent>
    </Card>
  )
}
