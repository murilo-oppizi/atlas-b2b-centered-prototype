import { Select as SelectPrimitive } from "@base-ui/react/select"
import { IconCheck, IconChevronDown } from "@tabler/icons-react"
import type * as React from "react"

import { cn } from "@/lib/utils"

type Option = { value: string; label: string }

/**
 * Select from the Oppizi Component Library: 36px trigger on interaction/outline-background,
 * popover menu with 4px padding and 8px-radius items.
 */
export function Select({
  value,
  onValueChange,
  options,
  disabled,
  size = "md",
  leading,
  className,
  "aria-label": ariaLabel,
}: {
  value: string
  onValueChange: (value: string) => void
  options: Option[]
  disabled?: boolean
  size?: "md" | "sm"
  leading?: React.ReactNode
  className?: string
  "aria-label"?: string
}) {
  return (
    <SelectPrimitive.Root
      value={value}
      onValueChange={(next) => onValueChange(next as string)}
      items={options}
      disabled={disabled}
    >
      <SelectPrimitive.Trigger
        aria-label={ariaLabel}
        className={cn(
          "bg-outline-bg border-input text-foreground flex w-full items-center gap-2 rounded-md border px-[11px] text-left text-sm outline-none select-none",
          "transition-[border-color,box-shadow,background-color] duration-fast",
          "hover:bg-accent/60 focus-visible:border-ring focus-visible:shadow-[var(--ds-focus-default)] data-[popup-open]:border-ring data-[popup-open]:shadow-[var(--ds-focus-default)]",
          "data-[disabled]:text-muted-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
          size === "md" ? "h-9" : "h-8",
          className
        )}
      >
        {leading}
        <SelectPrimitive.Value className="min-w-0 flex-1 truncate" />
        <SelectPrimitive.Icon className="text-muted-foreground flex shrink-0">
          <IconChevronDown className="size-4" />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Positioner
          side="bottom"
          align="start"
          sideOffset={4}
          alignItemWithTrigger={false}
          className="z-[60] outline-none"
        >
          <SelectPrimitive.Popup
            className={cn(
              "bg-popover text-popover-foreground max-h-[min(var(--available-height),320px)] min-w-[var(--anchor-width)] origin-[var(--transform-origin)] overflow-y-auto rounded-sm border p-1 shadow-md outline-none",
              "transition-[opacity,scale] duration-fast",
              "data-[ending-style]:scale-[0.98] data-[ending-style]:opacity-0 data-[starting-style]:scale-[0.98] data-[starting-style]:opacity-0"
            )}
          >
            <SelectPrimitive.List>
              {options.map((option) => (
                <SelectPrimitive.Item
                  key={option.value}
                  value={option.value}
                  className="data-[highlighted]:bg-accent flex cursor-default items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none select-none"
                >
                  <SelectPrimitive.ItemText className="min-w-0 flex-1 truncate">
                    {option.label}
                  </SelectPrimitive.ItemText>
                  <SelectPrimitive.ItemIndicator className="flex shrink-0">
                    <IconCheck className="size-4" />
                  </SelectPrimitive.ItemIndicator>
                </SelectPrimitive.Item>
              ))}
            </SelectPrimitive.List>
          </SelectPrimitive.Popup>
        </SelectPrimitive.Positioner>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  )
}
