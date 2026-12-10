import type * as React from "react"

import { cn } from "@/lib/utils"

/**
 * Button from the Oppizi Component Library. Sizes and states follow the Figma component:
 * hover lightens solid fills by 10% white, outline and ghost pick up neutral/accent,
 * pressed drops to 60% opacity, disabled to 50%.
 */
const VARIANTS = {
  default:
    "bg-primary text-primary-foreground hover:bg-[color-mix(in_srgb,var(--ds-action-primary),white_10%)]",
  // The 1px border is drawn inside the box, as in Figma, so it does not add to the width.
  outline: "bg-outline-bg text-foreground shadow-xs inset-ring inset-ring-border hover:bg-accent",
  secondary:
    "bg-secondary text-secondary-foreground hover:bg-[color-mix(in_srgb,var(--ds-action-secondary),var(--ds-surface-foreground)_6%)]",
  ghost: "text-foreground hover:bg-accent",
  destructive: "bg-destructive-10 text-destructive hover:bg-destructive-20",
} as const

const SIZES = {
  md: "h-9 gap-1.5 px-4 text-sm [&_svg]:size-4",
  sm: "h-8 gap-1 px-3 text-sm [&_svg]:size-4",
  xs: "h-7 gap-1 px-2.5 text-xs [&_svg]:size-3",
  "2xs": "h-6 gap-1 px-2 text-xs [&_svg]:size-3",
  "icon-sm": "size-8 [&_svg]:size-4",
  "icon-xs": "size-7 [&_svg]:size-4",
  "icon-2xs": "size-6 [&_svg]:size-3.5",
} as const

export type ButtonProps = React.ComponentProps<"button"> & {
  variant?: keyof typeof VARIANTS
  size?: keyof typeof SIZES
}

export function Button({
  className,
  variant = "default",
  size = "md",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "focus-ring inline-flex shrink-0 items-center justify-center rounded-md font-medium whitespace-nowrap select-none",
        "transition-[background-color,box-shadow,opacity,color,border-color] duration-fast",
        "active:opacity-60 disabled:pointer-events-none disabled:opacity-50 [&_svg]:shrink-0",
        VARIANTS[variant],
        SIZES[size],
        className
      )}
      {...props}
    />
  )
}

/**
 * An action written as a link inside a sentence or a table cell: medium weight, underlined 4px
 * under the text (the library's "underlined-md" text style). It takes the size of the text
 * around it.
 */
export function LinkButton({ className, onClick, ...props }: React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      onClick={(event) => {
        // In a table row that opens on a click, the link's own action is the only one.
        event.stopPropagation()
        onClick?.(event)
      }}
      className={cn(
        "focus-ring text-foreground rounded-xs font-medium underline underline-offset-4 transition-opacity hover:opacity-70 active:opacity-60",
        className
      )}
      {...props}
    />
  )
}
