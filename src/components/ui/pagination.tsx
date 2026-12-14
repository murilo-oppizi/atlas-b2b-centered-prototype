import { IconChevronLeft, IconChevronRight, IconDots } from "@tabler/icons-react"

import { cn } from "@/lib/utils"

/*
 * Pagination from the Oppizi Component Library: Previous, the page numbers, Next, 4px apart.
 * Every item is 36px tall with an 8px radius and 14px medium text. The current page has the
 * secondary fill, a border and the xs shadow; the others are plain and take the accent fill on
 * hover. Far pages are cut to an ellipsis: the first, the last and one on each side of the current.
 */
const ITEM =
  "text-foreground inline-flex h-9 shrink-0 items-center justify-center gap-1 rounded-md text-sm font-medium whitespace-nowrap outline-none " +
  "transition-[background-color,border-color,box-shadow] duration-fast " +
  "focus-visible:border-ring focus-visible:shadow-[var(--ds-focus-default)] " +
  "disabled:pointer-events-none disabled:opacity-50"

/** The pages to show, with 0 where pages are left out. */
export function pagesOf(page: number, count: number): number[] {
  if (count <= 7) return Array.from({ length: count }, (_, i) => i + 1)
  const near = [page - 1, page, page + 1].filter((p) => p > 1 && p < count)
  // At either end there is room for more numbers, so the row keeps its width.
  if (page <= 3) near.splice(0, near.length, 2, 3, 4)
  if (page >= count - 2) near.splice(0, near.length, count - 3, count - 2, count - 1)
  const out = [1]
  if (near[0] > 2) out.push(0)
  out.push(...near)
  if (near[near.length - 1] < count - 1) out.push(0)
  out.push(count)
  return out
}

export function Pagination({
  page,
  count,
  onPage,
  className,
}: {
  /** The current page, from 1. */
  page: number
  /** How many pages there are. */
  count: number
  onPage: (page: number) => void
  className?: string
}) {
  return (
    <nav aria-label="Pagination" className={cn("flex items-center gap-1", className)}>
      <button type="button" className={cn(ITEM, "hover:bg-accent border border-transparent px-3")} disabled={page <= 1} onClick={() => onPage(page - 1)}>
        <IconChevronLeft className="size-4" />
        Previous
      </button>
      {pagesOf(page, count).map((p, i) =>
        p === 0 ? (
          <span key={"gap" + i} aria-hidden className="text-foreground flex size-9 shrink-0 items-center justify-center">
            <IconDots className="size-4" />
          </span>
        ) : (
          <button
            key={p}
            type="button"
            aria-label={"Page " + p}
            aria-current={p === page ? "page" : undefined}
            className={cn(ITEM, "size-9 border tabular-nums", p === page ? "bg-secondary border-border shadow-xs" : "hover:bg-accent border-transparent")}
            onClick={() => onPage(p)}
          >
            {p}
          </button>
        )
      )}
      <button type="button" className={cn(ITEM, "hover:bg-accent border border-transparent px-3")} disabled={page >= count} onClick={() => onPage(page + 1)}>
        Next
        <IconChevronRight className="size-4" />
      </button>
    </nav>
  )
}
