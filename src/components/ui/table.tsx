import { cn } from "@/lib/utils"

/*
 * Table from the library: a 1px border with an 8px radius, a 40px header row on neutral/muted,
 * 52px rows on the card surface (white on the grey page) separated by 1px lines, 8px of horizontal padding in every cell.
 * A hovered row is filled with neutral/muted. The library has no selected row; a ticked row
 * keeps the hover fill, beside its ticked checkbox.
 */
export function Table({
  className,
  style,
  children,
}: {
  className?: string
  style?: React.CSSProperties
  children: React.ReactNode
}) {
  return (
    <div className={cn("shrink-0 overflow-x-auto rounded-md border", className)} style={style}>
      <table className="w-full border-collapse text-left text-sm">{children}</table>
    </div>
  )
}

export function THead({ children }: { children: React.ReactNode }) {
  return <thead className="bg-muted">{children}</thead>
}

export function TBody({ children }: { children: React.ReactNode }) {
  return <tbody className="bg-card [&>tr:last-child]:border-b-0">{children}</tbody>
}

export function TR({
  selected,
  onClick,
  still,
  className,
  children,
}: {
  selected?: boolean
  className?: string
  /** The whole row opens something. */
  onClick?: () => void
  /** No grey on hover: the row as a whole does nothing, only the controls in it do. */
  still?: boolean
  children: React.ReactNode
}) {
  return (
    <tr
      onClick={onClick}
      aria-selected={selected || undefined}
      className={cn("border-b transition-colors", !still && "[tbody>&]:hover:bg-muted", selected && "bg-muted", onClick && "cursor-pointer", className)}
    >
      {children}
    </tr>
  )
}

export function TH({
  className,
  children,
  ariaSort,
}: {
  className?: string
  children?: React.ReactNode
  /** On a column the rows are sorted by. */
  ariaSort?: "ascending" | "descending"
}) {
  return <th aria-sort={ariaSort} className={cn("h-10 px-2 font-medium whitespace-nowrap first:pl-4 last:pr-4", className)}>{children}</th>
}

export function TD({ className, children, colSpan }: { className?: string; children?: React.ReactNode; colSpan?: number }) {
  return (
    <td colSpan={colSpan} className={cn("h-[52px] px-2 first:pl-4 last:pr-4", className)}>
      {children}
    </td>
  )
}
