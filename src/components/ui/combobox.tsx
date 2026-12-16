import { Combobox as ComboboxPrimitive } from "@base-ui/react/combobox"
import { IconCheck, IconChevronDown } from "@tabler/icons-react"
import { useRef, useState } from "react"

import { cn } from "@/lib/utils"

export type ComboOption = { value: string; label: string; /** Under the label, in the list: what tells it from another. It is searched too. */ sub?: string; /** At the right of the item, in the list. */ side?: string }

/**
 * A combobox: the field is typed in, and the list under it is searched by what is typed. For a choice among too many to read through, such as an organization. Opened
 * with nothing typed, it lists all of them, in their order.
 */
export function Combobox({
  value,
  onValueChange,
  options,
  placeholder,
  empty = "Nothing found.",
  "aria-label": ariaLabel,
}: {
  /** The label of the first few, listed before anything is searched. */
  value: string | null
  onValueChange: (value: string) => void
  options: ComboOption[]
  placeholder: string
  empty?: string
  "aria-label"?: string
}) {
  const picked = options.find((option) => option.value === value) ?? null
  const [q, setQ] = useState(picked?.label ?? "")
  // A value set from outside the field (not picked in its list) is written in it too.
  const [seen, setSeen] = useState(value)
  if (seen !== value) {
    setSeen(value)
    setQ(picked?.label ?? "")
  }
  const anchor = useRef<HTMLDivElement>(null)
  // The field shows the one picked; only what is typed over it is a search.
  const query = picked && q === picked.label ? "" : q.trim().toLowerCase()
  const shown = query ? options.filter((option) => (option.label + " " + (option.sub ?? "")).toLowerCase().includes(query)) : options
  return (
    <ComboboxPrimitive.Root<ComboOption>
      items={query ? options : shown}
      value={picked}
      onValueChange={(next) => next && onValueChange(next.value)}
      itemToStringLabel={(option) => option.label}
      itemToStringValue={(option) => option.value}
      isItemEqualToValue={(a, b) => a.value === b.value}
      filteredItems={shown}
      inputValue={q}
      onInputValueChange={(next) => setQ(next)}
    >
      <ComboboxPrimitive.InputGroup
        ref={anchor}
        className={cn(
          "bg-outline-bg border-input flex h-9 w-full items-center gap-2 rounded-md border pr-[11px] shadow-xs",
          "transition-[border-color,box-shadow] duration-fast focus-within:border-ring focus-within:shadow-[var(--ds-shadow-xs),var(--ds-focus-default)]"
        )}
      >
        <ComboboxPrimitive.Input aria-label={ariaLabel} placeholder={placeholder} className="text-foreground placeholder:text-muted-foreground h-full min-w-0 flex-1 rounded-md bg-transparent pl-[11px] text-sm outline-none" />
        <ComboboxPrimitive.Trigger aria-label="Open the list" tabIndex={-1} className="text-muted-foreground flex shrink-0 outline-none">
          <IconChevronDown className="size-4" />
        </ComboboxPrimitive.Trigger>
      </ComboboxPrimitive.InputGroup>
      <ComboboxPrimitive.Portal>
        <ComboboxPrimitive.Positioner anchor={anchor} side="bottom" align="start" sideOffset={4} className="z-[60] outline-none">
          <ComboboxPrimitive.Popup
            className={cn(
              "bg-popover text-popover-foreground flex max-h-[min(var(--available-height),320px)] w-[var(--anchor-width)] origin-[var(--transform-origin)] flex-col rounded-sm border shadow-md outline-none",
              "transition-[opacity,scale] duration-fast",
              "data-[ending-style]:scale-[0.98] data-[ending-style]:opacity-0 data-[starting-style]:scale-[0.98] data-[starting-style]:opacity-0"
            )}
          >
            <ComboboxPrimitive.Empty className="text-muted-foreground px-3 py-2.5 text-sm empty:hidden">{empty}</ComboboxPrimitive.Empty>
            <ComboboxPrimitive.List className="quiet-scrollbar min-h-0 flex-1 overflow-y-auto p-1 empty:hidden">
              {(option: ComboOption) => (
                <ComboboxPrimitive.Item key={option.value} value={option} className="data-[highlighted]:bg-accent flex cursor-default items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none select-none">
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate">{option.label}</span>
                    {option.sub && <span className="text-muted-foreground truncate text-xs tabular-nums">{option.sub}</span>}
                  </span>
                  {option.side && <span className="text-muted-foreground shrink-0 text-xs tabular-nums">{option.side}</span>}
                  <ComboboxPrimitive.ItemIndicator className="flex shrink-0">
                    <IconCheck className="size-4" />
                  </ComboboxPrimitive.ItemIndicator>
                </ComboboxPrimitive.Item>
              )}
            </ComboboxPrimitive.List>
          </ComboboxPrimitive.Popup>
        </ComboboxPrimitive.Positioner>
      </ComboboxPrimitive.Portal>
    </ComboboxPrimitive.Root>
  )
}
