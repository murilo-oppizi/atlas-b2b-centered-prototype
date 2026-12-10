import { cn } from "@/lib/utils"

/**
 * Input from the library, and Input Group when it has a `leading` icon: 36px tall, 8px radius,
 * interaction/outline-background with a 1px interaction/input border.
 */
export function Input({
  className,
  leading,
  ...props
}: React.ComponentProps<"input"> & { leading?: React.ReactNode }) {
  return (
    <label
      className={cn(
        "bg-outline-bg border-input flex h-9 items-center gap-2 rounded-md border px-[11px] shadow-xs",
        "transition-[border-color,box-shadow] duration-fast focus-within:border-ring focus-within:shadow-[var(--ds-shadow-xs),var(--ds-focus-default)]",
        "text-muted-foreground [&_svg]:size-4 [&_svg]:shrink-0",
        className
      )}
    >
      {leading}
      <input
        className="text-foreground placeholder:text-muted-foreground min-w-0 flex-1 bg-transparent text-sm outline-none"
        {...props}
      />
    </label>
  )
}
