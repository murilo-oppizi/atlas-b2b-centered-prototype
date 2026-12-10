import { useLayoutEffect, useRef, useState } from "react"

import { cn } from "@/lib/utils"

/**
 * Tabs from the library: a 36px neutral/muted track with 4px of padding and a 10px radius.
 * A trigger is 28px high with 8px of padding each side, an 8px radius and text-sm/medium in
 * neutral/muted-foreground; the active one is on interaction/outline-background with shadow/sm
 * and its text in surface/foreground. The track hugs its triggers here; the library's also
 * comes filling its width.
 *
 * The active tab's white face is one piece that slides from tab to tab in 0.2s and takes each
 * one's width, where the library's is drawn on the tab itself and so jumps.
 */
export function Tabs<T extends string>({
  value,
  onValueChange,
  options,
  "aria-label": ariaLabel,
}: {
  value: T
  onValueChange: (value: T) => void
  /** `count`: how many are behind the tab, shown after its label in a lighter weight. */
  options: { value: T; label: string; count?: React.ReactNode }[]
  "aria-label": string
}) {
  const track = useRef<HTMLDivElement>(null)
  // Where the active tab is in the track. Measured after every render: a label or a count can change its width.
  const [face, setFace] = useState<{ left: number; width: number } | null>(null)
  // The face is placed without motion the first time, and moves from then on.
  const [moving, setMoving] = useState(false)
  useLayoutEffect(() => {
    const tab = track.current?.querySelector<HTMLElement>('[aria-selected="true"]')
    if (!tab) return
    if (!face || face.left !== tab.offsetLeft || face.width !== tab.offsetWidth) setFace({ left: tab.offsetLeft, width: tab.offsetWidth })
    else if (!moving) setMoving(true)
  })
  return (
    <div ref={track} role="tablist" aria-label={ariaLabel} className="bg-muted relative inline-flex h-9 shrink-0 items-center rounded-lg p-1">
      {face && (
        <span
          aria-hidden="true"
          className={cn(
            "bg-outline-bg pointer-events-none absolute top-1 bottom-1 left-0 rounded-md shadow-sm",
            moving && "transition-[transform,width] duration-base ease-enter motion-reduce:transition-none"
          )}
          style={{ width: face.width, transform: "translateX(" + face.left + "px)" }}
        />
      )}
      {options.map((option) => {
        const active = value === option.value
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onValueChange(option.value)}
            onKeyDown={(event) => {
              // Arrow keys move between tabs, as on a tab list.
              const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0
              if (!step) return
              event.preventDefault()
              const i = options.findIndex((o) => o.value === value)
              const next = options[(i + step + options.length) % options.length]
              onValueChange(next.value)
              const tabs = event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role="tab"]')
              tabs?.[options.indexOf(next)]?.focus()
            }}
            className={cn(
              "relative flex h-full items-center justify-center gap-1.5 rounded-md border border-transparent px-2 text-sm font-medium whitespace-nowrap outline-none transition-colors duration-base",
              "focus-visible:border-ring focus-visible:shadow-[var(--ds-focus-default)]",
              active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {option.label}
            {option.count !== undefined && <span className={cn("font-normal tabular-nums", active && "text-muted-foreground")}>{option.count}</span>}
          </button>
        )
      })}
    </div>
  )
}
