import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"
import type * as React from "react"
import { createContext, useContext } from "react"

import { cn } from "@/lib/utils"

type Side = "top" | "bottom" | "left" | "right"

/**
 * Wraps the page once, so every tooltip shares its timing: 300ms of hover before the first
 * one opens, then no wait while the pointer moves on to a neighbour within 400ms.
 */
export function TooltipProvider({ children }: { children: React.ReactNode }) {
  return (
    <TooltipPrimitive.Provider delay={300} closeDelay={0} timeout={400}>
      {children}
    </TooltipPrimitive.Provider>
  )
}

/**
 * Focus that is handed to an element opens no tooltip; focus the person moves there does.
 *
 * When a dialog closes, focus goes back to the page behind it: to the campaign's card, or to
 * the button that opened the dialog. The person did not go there, they were there already, and
 * a tooltip opening by itself beside the dialog they have just closed reads as something new
 * asking to be read. Tab and the pointer open the same tooltip as before.
 *
 * The dialog calls this as it closes. It holds for the browser's current turn, and focus is
 * moved before that turn ends.
 */
let mutedOnFocus = false
export function muteTooltipsOnFocus() {
  mutedOnFocus = true
  setTimeout(() => (mutedOnFocus = false), 0)
}
export function tooltipsMutedOnFocus() {
  return mutedOnFocus
}

const BoundaryContext = createContext<Element | null>(null)

/**
 * Keeps the tooltips of everything inside it within the edges of one element, as well as
 * within the window. A tooltip is drawn in a portal on top of the page, so by itself it only
 * knows the window's edges: the tooltip of something near the edge of a scrolling area, such
 * as a half scrolled-out column of the board, would hang out of that area and lie on whatever
 * is beside it. Inside a boundary it slides along its element instead, and its arrow stays on
 * the element.
 */
export function TooltipBoundary({
  element,
  children,
}: {
  /** The element whose edges the tooltips stay inside. Null until it is on the page. */
  element: Element | null
  children: React.ReactNode
}) {
  return <BoundaryContext.Provider value={element}>{children}</BoundaryContext.Provider>
}

/**
 * Tooltip from the Oppizi Component Library
 * (https://www.figma.com/design/8uo5A29L8oaQLiGHELFvr4/Oppizi-Component-Library?node-id=157-22):
 * surface/foreground fill, surface/background text at 12/16 regular, 6px by 12px padding, 8px
 * radius, at most 240px wide, no border and no shadow, with a 10px arrow whose tip is rounded.
 * The two tokens swap in dark mode, so the tooltip turns light there on its own.
 *
 * It opens on hover and on keyboard focus and closes on Escape. It is drawn in a portal above
 * dialogs and menus, so the board's clipped, scrolling box cannot cut it off, and it changes
 * side when it would leave the window.
 *
 * By default it is a name ("Team", "More actions") and the pointer passes through it: it
 * closes the moment the pointer leaves its element. This page stacks its controls closely, so
 * a tooltip that stayed open under the pointer would sit on top of the control above and
 * swallow its hover and its clicks. With `hoverable` it stays open while the pointer is on it,
 * as the library asks; that is for sentences someone may need time to read, and those must be
 * placed (`side`, `anchor`) where they cover no other control.
 *
 * Library rules: keep `content` under 140 characters, never put anything clickable in it, and
 * never attach it to a disabled control (pass `disabled` to switch it off instead).
 *
 * `term` is an addition to the library, whose tooltip is one style of text. An explanation
 * opened from an info icon that stands apart from the word it explains (a column's icon is
 * at the other end of the title row) reads as a loose sentence: nothing in it says what it is
 * about. With `term` the tooltip starts with that word in medium weight and a colon, as an
 * entry in a glossary does: "Draft: The team is still building the campaign."
 */
export function Tooltip({
  content,
  term,
  side = "top",
  align = "center",
  alignOffset = 0,
  anchor,
  hoverable = false,
  disabled = false,
  closeOnClick = true,
  open,
  onOpenChange,
  children,
}: {
  content: React.ReactNode
  /** The word the tooltip explains. It leads the text, in medium weight, before a colon. */
  term?: string
  side?: Side
  align?: "start" | "center" | "end"
  /** Moves the tooltip along the edge it is aligned to, in pixels. */
  alignOffset?: number
  /** Places the tooltip against this element, when that is not the one that opens it. */
  anchor?: React.RefObject<Element | null>
  /** Keeps the tooltip open while the pointer is on it. */
  hoverable?: boolean
  /** Switches the tooltip off without touching the element it is on. */
  disabled?: boolean
  /** Whether pressing the element closes the tooltip. Off for explained words, which do nothing else. */
  closeOnClick?: boolean
  /**
   * Opens and closes the tooltip from outside, on top of its own hover and focus. For an
   * element that cannot take the focus itself and stands for one that can: a card's name,
   * inside the button that is the whole card.
   */
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** The element the tooltip belongs to. It must pass its props and ref on to a DOM element. */
  children: React.ReactElement
}) {
  const boundary = useContext(BoundaryContext)

  return (
    <TooltipPrimitive.Root
      disabled={disabled}
      disableHoverablePopup={!hoverable}
      open={open}
      onOpenChange={(next, details) => {
        // Focus handed back by a dialog that closed: see muteTooltipsOnFocus.
        if (next && mutedOnFocus && details.reason === "trigger-focus") {
          details.cancel()
          return
        }
        onOpenChange?.(next)
      }}
    >
      <TooltipPrimitive.Trigger render={children} closeOnClick={closeOnClick} />
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Positioner
          side={side}
          align={align}
          alignOffset={alignOffset}
          anchor={anchor}
          sideOffset={8}
          collisionBoundary={boundary ?? "clipping-ancestors"}
          // Inside a boundary the tooltip slides just far enough to fit. Left to itself it
          // first swaps the edge it is aligned to, which moves a short tooltip much further
          // than it needs to go: "Hide column" jumped 62px, onto the next column's first card.
          collisionAvoidance={boundary ? { side: "flip", align: "shift" } : undefined}
          collisionPadding={8}
          className={cn("z-[70]", !hoverable && "pointer-events-none")}
        >
          <TooltipPrimitive.Popup
            className={cn(
              "bg-foreground text-background w-max max-w-60 rounded-md px-3 py-1.5 text-xs font-normal text-pretty",
              "origin-[var(--transform-origin)] transition-[opacity,scale] duration-fast motion-reduce:transition-none",
              "data-[ending-style]:scale-[0.97] data-[ending-style]:opacity-0 data-[starting-style]:scale-[0.97] data-[starting-style]:opacity-0",
              // Moving from one tooltip to the next swaps them without the fade.
              "data-[instant]:transition-none"
            )}
          >
            {/* The library's arrow is half of a 10px square turned 45 degrees: a triangle whose
                base sits 1px inside the surface's edge and whose tip, and only its tip, has a
                2px radius. Here it is the whole square, with its inner half hidden behind the
                surface, so only the corner that points away from the surface is rounded. */}
            <TooltipPrimitive.Arrow
              className={cn(
                "bg-foreground size-2.5 rotate-45",
                "data-[side=top]:-bottom-1 data-[side=top]:rounded-br-[2px]",
                "data-[side=bottom]:-top-1 data-[side=bottom]:rounded-tl-[2px]",
                "data-[side=left]:-right-1 data-[side=left]:rounded-tr-[2px]",
                "data-[side=right]:-left-1 data-[side=right]:rounded-bl-[2px]"
              )}
            />
            {term ? <span className="font-medium">{term}: </span> : null}
            {content}
          </TooltipPrimitive.Popup>
        </TooltipPrimitive.Positioner>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  )
}
