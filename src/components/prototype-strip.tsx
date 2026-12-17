import { Fragment, useEffect, useRef, useState } from "react"
import { IconCheck, IconChevronDown, IconRefresh } from "@tabler/icons-react"

import { Button } from "@/components/ui/button"
import { Menu, MenuContent, MenuItem, MenuGroup, MenuSeparator, MenuTrigger } from "@/components/ui/menu"
import { cn } from "@/lib/utils"

export type Side = "client" | "ops"

/** What the strip shows of the side on screen: its states in their menus, where it is, and its next step. */
export type StripStory = {
  menus: { name: string; groups: { label: string; items: string[] }[] }[]
  names: Record<string, string>
  where: string
  next: [string, string] | null
  /** What is typed before a step that sends a message. */
  text: (action: string) => string
}

const wait = (ms: number) => new Promise<void>((done) => window.setTimeout(done, ms))
const shown = (el: Element) => (el as HTMLElement).offsetParent !== null

/** The field a message is typed in, and the button that sends it: the one beside that field. */
function fieldOf(action: string) {
  const field = document.querySelector<HTMLElement>(`[data-field="${action.slice(5)}"]`)
  let send: HTMLElement | null = null
  for (let box = field?.parentElement; box && !send; box = box.parentElement) send = box.querySelector<HTMLElement>('button[aria-label="Send"]')
  return { field, send }
}

/** The control of the page that a step of the story clicks: a dialog's own before the page's. */
function controlOf(action: string) {
  // A step of the ops side's conversation is the conversation's own: the same controls.
  action = action.replace(/^chat:/, "")
  if (action.startsWith("send:")) return fieldOf(action).send
  // A ready answer under the field: the button that says it.
  if (action.startsWith("answer:")) return [...document.querySelectorAll<HTMLElement>("main button")].find((b) => b.textContent?.trim() === action.slice(7).replace(/\.$/, "")) ?? null
  const all = [...document.querySelectorAll<HTMLElement>(`[data-next="${action}"]`)].filter(shown)
  return all.find((el) => el.closest('[role="dialog"]')) ?? all[0] ?? null
}

/**
 * Not part of the product: the strip above the page, from JP's prototype, for whoever is
 * presenting. It jumps to each designed state, starts again, and its primary button does the
 * next natural click of the story.
 *
 * It is always dark, whatever the page's mode: data-theme="dark" on the strip itself switches
 * the library's tokens for everything inside it.
 */
export function PrototypeStrip({
  side,
  onSide,
  story,
  onAct,
  onType,
}: {
  /** Whose app is on screen: the client's, or Oppizi's own. */
  side: Side
  onSide: (side: Side) => void
  story: StripStory
  onAct: (action: string) => void
  /** Write in a chat field, as the client would: "c" the conversation, "d" the chat beside the audience. */
  onType: (field: "c" | "d", value: string) => void
}) {
  const { next, where, names: NAMES } = story
  /** The step being played: "Next" waits for it. */
  const [playing, setPlaying] = useState(false)
  const alive = useRef(true)
  useEffect(() => {
    alive.current = true
    return () => void (alive.current = false)
  }, [])

  /**
   * "Next" does what the client would do, where they would do it: the message is typed in its
   * field, then the control of the page is shown pressed, and only then the step is taken. A step
   * with no control on the page (skipping the wait) is taken at once, as is every step when
   * motion is reduced.
   */
  const play = async (action: string) => {
    if (playing) return
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const inner = action.replace(/^chat:/, "")
    const text = story.text(inner)
    if (calm || (!text && !controlOf(action))) return onAct(action)
    setPlaying(true)
    if (text) {
      const key = inner.slice(5) as "c" | "d"
      const { field } = fieldOf(inner)
      field?.scrollIntoView({ block: "nearest", behavior: "smooth" })
      field?.focus({ preventScroll: true })
      // A long message is typed no slower than a short one: about a second at most.
      const step = Math.max(1, Math.ceil(text.length / 45))
      for (let i = 0; i <= text.length && alive.current; i += step) {
        onType(key, text.slice(0, i))
        await wait(22)
      }
      onType(key, text)
      await wait(180)
    }
    // Looked for now: the button that sends is the same, and a typed message may have drawn another.
    const el = controlOf(action)
    if (el && alive.current) {
      el.scrollIntoView({ block: "nearest", behavior: "smooth" })
      el.setAttribute("data-pressing", "")
      await wait(520)
      el.removeAttribute("data-pressing")
    }
    if (!alive.current) return
    setPlaying(false)
    onAct(action)
  }
  return (
    <div data-testid="prototype-strip"
      data-theme="dark"
      className="bg-background text-foreground relative z-[55] flex min-h-12 shrink-0 flex-wrap items-center gap-x-4 gap-y-1 px-4 py-2 text-sm"
    >
      <span className="font-semibold">Prototype</span>
      {/* The two apps of the prototype: the client's, and Oppizi's own, where the same audience is built for a team. */}
      <div role="group" aria-label="Who is using it" className="bg-accent/60 flex h-8 items-center gap-0.5 rounded-lg p-0.5">
        {(["client", "ops"] as const).map((key) => (
          <button
            key={key}
            type="button"
            aria-pressed={side === key}
            onClick={() => onSide(key)}
            className={cn("focus-ring h-7 rounded-md px-2.5 text-xs font-medium whitespace-nowrap transition-colors", side === key ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground")}
          >
            {key === "client" ? "Client in OS" : "Ops in Core"}
          </button>
        ))}
      </div>
      {/*
        The states, in a menu each. The menu that holds the state on screen says its name; the other
        only says what it is for. The state on screen is checked in its menu.
      */}
      <div className="flex min-w-0 flex-1 flex-wrap gap-1" role="group" aria-label="Jump to a state">
        {story.menus.map((menu) => {
          const here = menu.groups.some((group) => group.items.includes(where))
          return (
            <Menu key={menu.name}>
              <MenuTrigger
                className={cn(
                  "focus-ring flex h-7 items-center gap-1.5 rounded-md px-2 text-xs font-medium whitespace-nowrap transition-colors [&_svg]:size-3.5",
                  here ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                )}
              >
                <span className={here ? "text-muted-foreground" : undefined}>{menu.name}</span>
                {here && <span>{NAMES[where]}</span>}
                <IconChevronDown />
              </MenuTrigger>
              <MenuContent align="start">
                {menu.groups.map((group, i) => (
                  <Fragment key={group.label}>
                    {i > 0 && <MenuSeparator />}
                    <MenuGroup label={group.label}>
                      {group.items.map((key) => (
                        <MenuItem key={key} onClick={() => onAct("jump:" + key)}>
                          <span className="flex-1">{NAMES[key]}</span>
                          {key === where && <IconCheck />}
                        </MenuItem>
                      ))}
                    </MenuGroup>
                  </Fragment>
                ))}
              </MenuContent>
            </Menu>
          )
        })}
      </div>
      <Button variant="ghost" size="sm" onClick={() => onAct("restart")}>
        <IconRefresh />
        Restart
      </Button>
      {next ? (
        <Button size="sm" disabled={playing} onClick={() => play(next[0])}>
          Next: {next[1]}
        </Button>
      ) : (
        <Button size="sm" disabled>
          One moment…
        </Button>
      )}
    </div>
  )
}
