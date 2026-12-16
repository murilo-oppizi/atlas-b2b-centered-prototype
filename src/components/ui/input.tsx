import { useRef } from "react"
import { IconX } from "@tabler/icons-react"
import { cn } from "@/lib/utils"

/**
 * Input from the library, and Input Group when it has a `leading` icon: 36px tall, 8px radius,
 * interaction/outline-background with a 1px interaction/input border.
 *
 * A search field with text gets the library's X to clear it, in place of the one the browser draws.
 */
export function Input({
  className,
  leading,
  ...props
}: React.ComponentProps<"input"> & { leading?: React.ReactNode }) {
  const ref = useRef<HTMLInputElement>(null)
  const clearable = props.type === "search" && !!props.value && !!props.onChange && !props.disabled

  // Empties the field as typing would, so the page's own onChange runs.
  const clear = () => {
    const input = ref.current
    if (!input) return
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(input, "")
    input.dispatchEvent(new Event("input", { bubbles: true }))
    input.focus()
  }

  return (
    <label
      className={cn(
        "bg-outline-bg border-input flex h-9 items-center gap-2 rounded-md border px-[11px] shadow-xs",
        "transition-[border-color,box-shadow] duration-fast focus-within:border-ring focus-within:shadow-[var(--ds-shadow-xs),var(--ds-focus-default)]",
        "text-muted-foreground [&_svg]:size-4 [&_svg]:shrink-0",
        clearable && "pr-1.5",
        className
      )}
    >
      {leading}
      <input
        ref={ref}
        className="text-foreground placeholder:text-muted-foreground min-w-0 flex-1 bg-transparent text-sm outline-none [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none"
        {...props}
      />
      {clearable && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={(event) => {
            event.preventDefault()
            clear()
          }}
          className="focus-ring hover:bg-muted hover:text-foreground flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-sm transition-colors duration-fast"
        >
          <IconX />
        </button>
      )}
    </label>
  )
}
