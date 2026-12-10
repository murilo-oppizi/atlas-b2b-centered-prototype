import { cn } from "@/lib/utils"

/**
 * Radio Group, Type=Box, from the library: a choice card with 16px padding and a 10px radius.
 * Selected, its border is interaction/ring and its fill interaction/outline-background; the
 * 16px indicator gets an 8px dot in action/primary. The dot grows in and shrinks out in 0.2s,
 * and the border and fill of the two cards change over the same time, so the choice is seen to move.
 */
export function RadioCard({
  checked,
  onSelect,
  title,
  description,
}: {
  checked: boolean
  onSelect: () => void
  title: string
  description?: string
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={checked}
      onClick={onSelect}
      className={cn(
        "flex flex-1 items-start gap-3 rounded-lg border p-[15px] text-left outline-none",
        "transition-[background-color,border-color,box-shadow] duration-base",
        "focus-visible:border-ring focus-visible:shadow-[var(--ds-focus-default)]",
        checked && "bg-outline-bg border-ring"
      )}
    >
      <span className="bg-outline-bg mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border">
        <span
          className={cn(
            "bg-primary size-2 rounded-full transition-[scale,opacity] duration-base ease-enter motion-reduce:transition-none",
            checked ? "scale-100 opacity-100" : "scale-0 opacity-0"
          )}
        />
      </span>
      <span className="flex min-w-0 flex-col gap-1">
        <span className="text-sm font-medium">{title}</span>
        {description && <span className="text-muted-foreground text-sm">{description}</span>}
      </span>
    </button>
  )
}
