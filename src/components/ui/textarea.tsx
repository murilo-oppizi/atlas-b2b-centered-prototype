import type * as React from "react"

import { cn } from "@/lib/utils"

/** Textarea from the Oppizi Component Library; focus adds the ring border and focus/default. */
export function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      className={cn(
        "bg-outline-bg border-input text-foreground placeholder:text-muted-foreground w-full resize-none rounded-md border px-[11px] py-[7px] text-sm outline-none",
        "transition-[border-color,box-shadow] duration-fast",
        "focus-visible:border-ring focus-visible:shadow-[var(--ds-focus-default)]",
        className
      )}
      {...props}
    />
  )
}
