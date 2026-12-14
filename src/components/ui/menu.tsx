import { Menu as MenuPrimitive } from "@base-ui/react/menu"
import type * as React from "react"

import { cn } from "@/lib/utils"

export const Menu = MenuPrimitive.Root
export const MenuTrigger = MenuPrimitive.Trigger

/** Dropdown Menu from the Oppizi Component Library: 8px radius, 4px padding, shadow/md. */
export function MenuContent({
  className,
  children,
  align = "end",
}: {
  className?: string
  children: React.ReactNode
  align?: "start" | "end"
}) {
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Positioner side="bottom" align={align} sideOffset={4} className="z-[60] outline-none">
        <MenuPrimitive.Popup
          className={cn(
            "bg-popover text-popover-foreground min-w-48 origin-[var(--transform-origin)] rounded-md border p-1 shadow-md outline-none",
            "transition-[opacity,scale] duration-fast",
            "data-[ending-style]:scale-[0.97] data-[ending-style]:opacity-0 data-[starting-style]:scale-[0.97] data-[starting-style]:opacity-0",
            className
          )}
        >
          {children}
        </MenuPrimitive.Popup>
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  )
}

/**
 * MenuItem. `variant="destructive"` is the library's Destructive style: the label and the icon
 * in action/destructive, and destructive at 10% behind them when highlighted.
 */
export function MenuItem({
  className,
  variant = "default",
  ...props
}: MenuPrimitive.Item.Props & { variant?: "default" | "destructive" }) {
  return (
    <MenuPrimitive.Item
      className={cn(
        "flex cursor-default items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none select-none [&_svg]:size-4 [&_svg]:shrink-0",
        variant === "destructive"
          ? "text-destructive data-[highlighted]:bg-destructive-10"
          : "data-[highlighted]:bg-accent",
        className
      )}
      {...props}
    />
  )
}

/** A group of items under its label: the label is small and muted, and names the group to a screen reader. */
export function MenuGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <MenuPrimitive.Group>
      <MenuPrimitive.GroupLabel className="text-muted-foreground px-2 py-1.5 text-xs font-medium select-none">{label}</MenuPrimitive.GroupLabel>
      {children}
    </MenuPrimitive.Group>
  )
}

/** MenuSeparator: a 1px line in interaction/border, edge to edge of the menu. */
export function MenuSeparator() {
  return <div role="separator" className="bg-border -mx-1 my-1 h-px" />
}
