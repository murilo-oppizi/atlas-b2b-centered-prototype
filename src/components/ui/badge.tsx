import { cn } from "@/lib/utils"

/** Badge from the library: 20px tall, fully rounded, 12px medium text. */
const VARIANTS = {
  default: "bg-primary text-primary-foreground",
  secondary: "bg-secondary text-secondary-foreground",
  outline: "bg-outline-bg text-foreground inset-ring inset-ring-border",
  // Success, Subtle: the status's subtle fill with its solid colour as text.
  success: "bg-success-subtle text-success-solid",
  warning: "bg-warning-subtle text-warning-solid",
} as const

export function Badge({
  variant = "default",
  className,
  children,
}: {
  variant?: keyof typeof VARIANTS
  className?: string
  children: React.ReactNode
}) {
  return (
    <span className={cn("inline-flex h-5 shrink-0 items-center gap-1 rounded-full px-2 text-xs font-medium whitespace-nowrap", VARIANTS[variant], className)}>
      {children}
    </span>
  )
}
