import { IconChevronRight, IconLoader2 } from "@tabler/icons-react"
import { Fragment } from "react"

import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { RunStatus } from "@/lib/ops"

/** A Core page: it scrolls as a whole, with the breadcrumb at the top and its cards stacked under the title. */
export function Page({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("quiet-scrollbar flex min-w-0 flex-1 flex-col gap-5 overflow-x-hidden overflow-y-auto px-10 py-8 max-[900px]:px-4 max-[900px]:py-4", className)}>{children}</div>
}

/** Where the page is in Core: each place before it is a link back to it. */
export function Crumbs({ items }: { items: [string, (() => void)?][] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-muted-foreground flex shrink-0 flex-wrap items-center gap-1.5 text-sm">
      {items.map(([label, onClick], i) => (
        <Fragment key={label}>
          {i > 0 && <IconChevronRight className="size-3.5" aria-hidden />}
          {onClick ? (
            <button type="button" onClick={onClick} className="focus-ring hover:text-foreground rounded-xs transition-colors">
              {label}
            </button>
          ) : (
            <span aria-current="page" className="text-foreground">
              {label}
            </span>
          )}
        </Fragment>
      ))}
    </nav>
  )
}

/** A status, as Core writes them: a dot and a word on the status's subtle fill. */
export function Status({ status }: { status: RunStatus }) {
  if (status === "Building")
    return (
      <Badge variant="secondary">
        <IconLoader2 className="size-3 animate-spin" />
        Building
      </Badge>
    )
  // Not a step of Oppizi's own work: an outlined tag that says whose it is, so that it is not read as "built, not delivered yet".
  if (status === "Built by client") return <Badge variant="outline">Built by client</Badge>
  const dot = <span className="size-1.5 rounded-full bg-current" />
  return (
    <Badge variant={status === "Delivered" ? "success" : status === "Paused" ? "warning" : "outline"}>
      {status !== "Delivered" && dot}
      {status}
    </Badge>
  )
}

/** A number badge from the library: 20px tall and at least as wide, so one digit sits in a circle. */
export function Count({ children }: { children: React.ReactNode }) {
  return (
    <Badge variant="outline" className="min-w-5 justify-center px-1.5 tabular-nums">
      {children}
    </Badge>
  )
}

/** The title of a card, with how many it holds beside it and its action at the right. */
export function CardTitle({ title, count, children }: { title: string; count?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="flex min-h-9 flex-wrap items-center justify-between gap-3">
      <h2 className="flex items-center gap-2 text-lg leading-7 font-medium">
        {title}
        {count !== undefined && <Count>{count}</Count>}
      </h2>
      {children}
    </div>
  )
}

/** The tabs of a Core page: words on a line, the open one underlined in the brand colour. */
export function PageTabs<T extends string>({ value, onValueChange, options, next = "tab:", "aria-label": ariaLabel }: { /** The action a tab does, before its value: the strip presses a tab by it. */ next?: string; value: T; onValueChange: (value: T) => void; options: { value: T; label: string; count?: React.ReactNode }[]; "aria-label": string }) {
  return (
    <div role="tablist" aria-label={ariaLabel} className="flex shrink-0 gap-1 border-b">
      {options.map((option) => {
        const active = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={active}
            data-next={next + option.value}
            onClick={() => onValueChange(option.value)}
            className={cn(
              "focus-ring -mb-px flex h-10 items-center gap-1.5 rounded-t-md border-b-2 px-3 text-sm font-medium transition-colors",
              active ? "border-primary text-foreground" : "text-muted-foreground hover:text-foreground border-transparent"
            )}
          >
            {option.label}
            {option.count !== undefined && <Count>{option.count}</Count>}
          </button>
        )
      })}
    </div>
  )
}

/** One fact of a card: what it is, small and muted, over its value. */
export function Fact({ icon, label, children }: { /** A small icon before the label. */ icon?: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <dt className="text-muted-foreground flex items-center gap-1.5 text-xs [&_svg]:size-3.5 [&_svg]:shrink-0">
        {icon}
        {label}
      </dt>
      <dd className="text-sm font-medium tabular-nums">{children}</dd>
    </div>
  )
}
