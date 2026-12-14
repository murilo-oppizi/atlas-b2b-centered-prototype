import { IconAt, IconUsersGroup } from "@tabler/icons-react"
import { useLayoutEffect, useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/** An audience that can be named in a message: its name, and a line about it. */
export type AudienceRef = { name: string; note: string }

/**
 * Naming an audience in a message: "@" and then the first letters of its name open a list of the
 * client's audiences, and the one picked is written after the "@". The field stays a plain field:
 * the name is text in it, and is drawn as a chip once the message is sent.
 */
export function useMention(value: string, onChange: (value: string) => void, refs: AudienceRef[] | undefined) {
  const [index, setIndex] = useState(0)
  // The text at which the list was closed with Escape: it stays closed until the text changes.
  const [shut, setShut] = useState<string | null>(null)
  // The text the "@" button left in the field: while the client goes on from it, the list is by the button.
  const [byButton, setByButton] = useState<string | null>(null)
  const m = refs?.length ? /(^|\s)@([^@\n]*)$/.exec(value) : null
  const typed = m ? m[2] : ""
  const named = !!m && refs!.some((r) => typed.startsWith(r.name))
  const items = m && !named ? refs!.filter((r) => r.name.toLowerCase().includes(typed.toLowerCase())) : []
  const open = items.length > 0 && shut !== value
  const at = Math.min(index, items.length - 1)
  const pick = (r: AudienceRef) => {
    onChange(value.slice(0, value.length - typed.length) + r.name + " ")
    setIndex(0)
    setByButton(null)
  }
  return {
    open,
    /** Opened from the button at the end of the field, so the list is at that end. */
    atEnd: byButton !== null && value.startsWith(byButton),
    items,
    at,
    setAt: setIndex,
    pick,
    /** Starts a reference: an "@" at the end of the text, which opens the list. */
    start: () => {
      const next = value + (value && !/\s$/.test(value) ? " " : "") + "@"
      setByButton(next)
      onChange(next)
    },
    /** The keys that belong to the list while it is open. True when the key was taken. */
    onKeyDown(event: React.KeyboardEvent) {
      if (!open) return false
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault()
        setIndex((at + (event.key === "ArrowDown" ? 1 : items.length - 1)) % items.length)
        return true
      }
      if (event.key === "Enter" || event.key === "Tab") {
        event.preventDefault()
        pick(items[at])
        return true
      }
      if (event.key === "Escape") {
        event.preventDefault()
        setShut(value)
        return true
      }
      return false
    },
  }
}

/** The list of audiences, over or under the field it belongs to. */
export function MentionList({ m, side, className }: { m: ReturnType<typeof useMention>; side: "top" | "bottom"; className?: string }) {
  if (!m.open) return null
  return (
    <ul
      role="listbox"
      aria-label="Your audiences"
      className={cn(
        "bg-popover text-popover-foreground fade-rise quiet-scrollbar absolute z-20 flex max-h-64 w-80 max-w-full flex-col gap-0.5 overflow-y-auto rounded-lg border p-1 text-left shadow-md",
        m.atEnd ? "right-0" : "left-0",
        side === "top" ? "bottom-full mb-2" : "top-full mt-2",
        className
      )}
    >
      <li className="text-muted-foreground px-2 py-1.5 text-xs">Your audiences</li>
      {m.items.map((r, i) => (
        <li key={r.name} role="option" aria-selected={i === m.at}>
          <button
            type="button"
            // The field keeps the focus: the name is written where the client was typing.
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => m.pick(r)}
            // One item is marked at a time: the pointer moves the same mark the arrow keys do.
            onMouseMove={() => m.setAt(i)}
            className={cn("flex w-full cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 text-left", i === m.at && "bg-accent")}
          >
            {/* A see-through tint, not a solid fill: it darkens whatever is under it, so it still shows on the marked row. */}
            <span className="bg-foreground/[0.06] text-muted-foreground flex size-7 shrink-0 items-center justify-center rounded-md">
              <IconUsersGroup className="size-3.5" />
            </span>
            <span className="flex min-w-0 flex-col">
              <span className="truncate text-sm font-medium">{r.name}</span>
              <span className="text-muted-foreground truncate text-xs">{r.note}</span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  )
}

/** Beside "Attach a file": starts a reference to an audience, for who does not know the "@". */
export function MentionButton({ size, field, onClick }: { size: "icon-sm" | "icon-xs"; field: string; onClick: () => void }) {
  return (
    <Button
      variant="ghost"
      size={size}
      className="text-muted-foreground hover:text-foreground"
      aria-label="Reference an audience"
      title="Reference an audience"
      onClick={() => {
        onClick()
        document.querySelector<HTMLElement>(`[data-field="${field}"]`)?.focus()
      }}
    >
      <IconAt />
    </Button>
  )
}

/**
 * The chips of a field that is still being typed in. A field draws only plain text, so the text is
 * drawn a second time under it, with the names as chips, and the field's own text is made clear:
 * the caret and the selection stay the field's. The copy must take exactly the room of the text,
 * so a chip here has no padding and no heavier weight; a ring of its colour gives it its edge.
 * `field` is the field the copy follows when the text scrolls.
 */
export function MentionMirror({ value, names, field, className }: { value: string; names: string[]; field: React.RefObject<HTMLElement | null>; className?: string }) {
  const box = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = field.current
    const copy = box.current
    if (!el || !copy) return
    const follow = () => {
      copy.scrollLeft = el.scrollLeft
      copy.scrollTop = el.scrollTop
    }
    follow()
    el.addEventListener("scroll", follow)
    return () => el.removeEventListener("scroll", follow)
  })
  return (
    <div ref={box} aria-hidden className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}>
      <WithRefs flat text={value} refs={names} />
    </div>
  )
}

/** The audiences a text names, of those that can be named. */
export const namedIn = (value: string, refs: AudienceRef[] | undefined) => (refs ?? []).map((r) => r.name).filter((n) => value.includes("@" + n))

/** A message's text with the audiences it names drawn as chips. */
export function WithRefs({ text, refs, flat }: { text: string; refs?: string[]; /** In a field: the chip takes no more room than its text. */ flat?: boolean }) {
  if (!refs?.length) return <>{text}</>
  const parts: React.ReactNode[] = []
  let rest = text
  while (rest) {
    let first = -1
    let name = ""
    for (const r of refs) {
      const i = rest.indexOf("@" + r)
      if (i >= 0 && (first < 0 || i < first)) {
        first = i
        name = r
      }
    }
    if (first < 0) break
    if (first > 0) parts.push(rest.slice(0, first))
    parts.push(
      <span
        key={parts.length}
        className={cn("bg-brand-subtle text-brand-solid rounded-sm box-decoration-clone", flat ? "ring-brand-subtle ring-2" : "px-1 py-0.5 font-medium")}
      >
        @{name}
      </span>
    )
    rest = rest.slice(first + name.length + 1)
  }
  if (rest) parts.push(rest)
  return <>{parts}</>
}
