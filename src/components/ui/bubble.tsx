import { cn } from "@/lib/utils"

/*
 * Bubble from the Oppizi Component Library: 8px by 12px padding, 14px radius, 14px text.
 * In a thread: Muted and Align=End for the person's own messages; Ghost, which is plain text
 * with no fill or padding, for Atlas's answers. Default is the primary fill.
 */
const VARIANTS = {
  default: "bg-primary text-primary-foreground rounded-xl px-3 py-2",
  muted: "bg-muted text-foreground rounded-xl px-3 py-2",
  // On the grey page the muted fill is one step from the background and nearly disappears: this
  // one is a card, the white surface with a border, as the field and the plan are.
  outline: "bg-card text-foreground border rounded-xl px-3 py-2",
  ghost: "text-foreground",
} as const

export function Bubble({
  variant = "default",
  align = "start",
  className,
  time,
  children,
}: {
  variant?: keyof typeof VARIANTS
  align?: "start" | "end"
  className?: string
  /** When the message was sent. It shows under the bubble while the pointer is on it. */
  time?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className={cn("flex w-full shrink-0", align === "end" ? "justify-end" : "justify-start", className)}>
      <div
        className={cn(
          "group/bubble relative flex min-w-0 flex-col gap-2 text-sm",
          // The library caps a bubble at 240px, in a 320px thread. In a wider thread the cap is
          // a share of the width, and plain assistant text takes the whole line.
          variant === "ghost" ? "w-full" : "max-w-[80%]",
          VARIANTS[variant]
        )}
      >
        {children}
        {time && (
          // In the thread's 24px between rows, so nothing moves when it appears.
          <span
            className={cn(
              "text-muted-foreground pointer-events-none absolute top-full mt-1 text-xs font-normal whitespace-nowrap opacity-0",
              "transition-opacity duration-fast group-hover/bubble:opacity-100",
              align === "end" ? "right-1" : variant === "ghost" ? "left-0" : "left-1"
            )}
          >
            {time}
          </span>
        )}
      </div>
    </div>
  )
}
