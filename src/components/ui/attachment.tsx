import { IconFileAlert, IconFileTypeCsv } from "@tabler/icons-react"

import { cn } from "@/lib/utils"

/**
 * Attachment from the library, size Xs, horizontal: a card with a 28px media tile, the file's
 * name and one line about it. `action` is the slot of the library's remove button.
 */
export function Attachment({
  name,
  meta,
  action,
  error,
  className,
}: {
  name: string
  meta?: string
  /** The file could not be used: its line says why, in the destructive colour. */
  error?: boolean
  action?: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        // shadcn's Attachment, size xs: 6px on the sides and 4px above and below once there is
        // text, so the 28px tile sits 7px from the card's edge on the left, the top and the bottom.
        // (The library's drawing has 4px on the left, which leaves the tile off centre: 4 against 7.)
        // The border is counted in the vertical padding, so the card stays 42px tall.
        "bg-card text-card-foreground inline-flex min-h-[42px] max-w-full items-center gap-1.5 self-start rounded-lg border px-1.5 py-[3px]",
        className
      )}
    >
      <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-md", error ? "bg-destructive-10 text-destructive" : "bg-muted")}>
        {error ? <IconFileAlert className="size-3.5" /> : <IconFileTypeCsv className="size-3.5" />}
      </span>
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="truncate text-xs font-medium">{name}</span>
        {meta && <span className={cn("text-xs", error ? "text-destructive" : "text-muted-foreground")}>{meta}</span>}
      </span>
      {action}
    </div>
  )
}
