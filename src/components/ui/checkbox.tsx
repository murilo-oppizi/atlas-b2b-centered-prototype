import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox"
import { IconCheck, IconMinus } from "@tabler/icons-react"

import { cn } from "@/lib/utils"

/** Checkbox from the library: 16px, 6px radius, the interaction/input border of the fields, action/primary when checked. */
export function Checkbox({ className, ...props }: CheckboxPrimitive.Root.Props) {
  return (
    <CheckboxPrimitive.Root
      className={cn(
        "bg-outline-bg border-input flex size-4 shrink-0 items-center justify-center rounded-sm border shadow-xs outline-none",
        "transition-[background-color,border-color,box-shadow] duration-fast",
        "focus-visible:border-ring focus-visible:shadow-[var(--ds-focus-default)]",
        "data-[checked]:bg-primary data-[checked]:border-primary data-[checked]:text-primary-foreground",
        "data-[indeterminate]:bg-primary data-[indeterminate]:border-primary data-[indeterminate]:text-primary-foreground",
        "data-[disabled]:opacity-50",
        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator className="flex">
        {props.indeterminate ? <IconMinus className="size-3.5" stroke={2.5} /> : <IconCheck className="size-3.5" stroke={2.5} />}
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}
