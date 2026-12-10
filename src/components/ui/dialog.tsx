import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import { IconX } from "@tabler/icons-react"
import { useRef } from "react"

import { Button } from "@/components/ui/button"
import { Tooltip, muteTooltipsOnFocus } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

export const Dialog = DialogPrimitive.Root
export const DialogClose = DialogPrimitive.Close
export const DialogTitle = DialogPrimitive.Title
export const DialogDescription = DialogPrimitive.Description

/**
 * How the person is working the page: with keys or with the pointer. A dialog reads it when it
 * opens and when it closes. These dialogs are opened from state, without Base UI's Trigger, so
 * Base UI cannot tell them how they were opened.
 *
 * Escape does not count as working with keys, and neither does Shift, Cmd, Ctrl or Alt, alone
 * or held with another key: people on the mouse press them too, Escape to close what they
 * clicked open and the others for a shortcut or a screenshot.
 */
let lastInput: "keyboard" | "pointer" = "pointer"
const NOT_NAVIGATING = new Set(["Escape", "Shift", "Control", "Alt", "Meta", "CapsLock"])
if (typeof window !== "undefined") {
  window.addEventListener(
    "keydown",
    (event) => {
      if (NOT_NAVIGATING.has(event.key) || event.metaKey || event.ctrlKey || event.altKey) return
      lastInput = "keyboard"
    },
    true
  )
  window.addEventListener("pointerdown", () => (lastInput = "pointer"), true)
}

/**
 * Dialog from the Oppizi Component Library: popover surface, 10px radius, 24px padding,
 * shadow/lg, over a 25% surface/foreground backdrop.
 */
export function DialogContent({
  className,
  children,
  showClose = true,
  initialFocus,
  finalFocus,
  restFocus,
  ...props
}: DialogPrimitive.Popup.Props & {
  /** The X in the corner. Off for a confirmation, which is answered with its two buttons. */
  showClose?: boolean
  /**
   * Where focus rests once the dialog has closed, for someone working with the pointer. For a
   * campaign's dialogs, the campaign's card. It is a place that shows nothing when it holds
   * focus itself, and whose first control shows the place when that one holds it: closed with
   * the pointer the place takes focus, closed with Escape its first control does.
   */
  restFocus?: () => HTMLElement | null
}) {
  const popup = useRef<HTMLDivElement>(null)

  // Where focus goes when the dialog opens, unless the dialog names a place itself. Opened with
  // the keyboard: its first control, which shows its focus ring. Opened with the pointer: the
  // dialog itself, which shows nothing. A control that held focus without having been tabbed
  // to would grow a ring at the next key press, even Shift or Cmd alone.
  const focusOnOpen =
    initialFocus === undefined
      ? () => (lastInput === "keyboard" ? true : popup.current)
      : initialFocus

  // Where focus goes when the dialog closes, unless the dialog names a place itself.
  //
  // Working with keys: back to the control that opened the dialog, with its focus ring, which
  // is what Base UI does by default.
  //
  // Working with the pointer, it goes to the dialog's resting place, the campaign's card:
  // - closed with Escape, to the first control of that place, with its ring. On a card that is
  //   the name, whose ring is drawn round the whole card: it marks the campaign that was open,
  //   and Enter opens it again. Base UI would go back to whatever opened the dialog, which
  //   after the card's menu is the three dots.
  // - closed with the pointer (the X, a button, a click outside), to the place itself, which
  //   shows nothing. The pointer is already where the person is looking.
  //
  // Either way no tooltip opens for it (see muteTooltipsOnFocus), and the next Tab goes on
  // from there.
  const focusOnClose =
    finalFocus === undefined
      ? (closeType: string) => {
          // Still open: this is not a close. In development React runs Base UI's clean-up
          // once as the dialog opens.
          if (!popup.current || popup.current.hasAttribute("data-open")) return true
          // Another dialog is taking over (Reject from the review, or Campaign submitted
          // after an approval): focus is that dialog's to place, so nothing moves it here.
          // Sending it back to the card would take it from the field of the Reject dialog.
          if (document.querySelector('[role$="dialog"][data-open]')) return false
          muteTooltipsOnFocus()
          if (lastInput === "keyboard") return true
          const rest = restFocus?.()
          if (!rest) return true
          // Escape: Base UI focuses the first control inside the element it is given, and
          // lights its ring.
          if (closeType === "keyboard") return rest
          // The pointer: Base UI would do the same, without the ring, and the next key press
          // would light it. So it is told to do nothing and the place itself is focused here,
          // after Base UI has let go of the page behind the dialog.
          queueMicrotask(() => rest.focus({ preventScroll: true }))
          return false
        }
      : finalFocus

  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Backdrop
        className={cn(
          "fixed inset-0 z-50 bg-[#020618]/25 transition-opacity duration-base",
          "data-[ending-style]:opacity-0 data-[starting-style]:opacity-0"
        )}
      />
      <DialogPrimitive.Popup
        ref={popup}
        initialFocus={focusOnOpen}
        finalFocus={focusOnClose}
        className={cn(
          "bg-popover text-popover-foreground fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-32px)] w-[calc(100vw-32px)] -translate-x-1/2 -translate-y-1/2 flex-col gap-4 rounded-lg border p-6 shadow-lg outline-none",
          "transition-[opacity,scale] duration-base ease-enter",
          "data-[ending-style]:scale-[0.97] data-[ending-style]:opacity-0 data-[starting-style]:scale-[0.97] data-[starting-style]:opacity-0",
          className
        )}
        {...props}
      >
        {children}
        {showClose && (
          <Tooltip content="Close">
            <DialogPrimitive.Close
              render={
                <Button variant="ghost" size="icon-xs" className="absolute top-[19px] right-[19px]" />
              }
            >
              <IconX />
              <span className="sr-only">Close</span>
            </DialogPrimitive.Close>
          </Tooltip>
        )}
      </DialogPrimitive.Popup>
    </DialogPrimitive.Portal>
  )
}
