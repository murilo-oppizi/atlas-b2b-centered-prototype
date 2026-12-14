import { Fragment, useEffect, useRef, useState } from "react"
import { IconCheck, IconChevronDown, IconRefresh } from "@tabler/icons-react"

import { Button } from "@/components/ui/button"
import { Menu, MenuContent, MenuItem, MenuGroup, MenuSeparator, MenuTrigger } from "@/components/ui/menu"
import { JUMPS, JUMP_MENUS, nextOf, nextText, whereOf, type State } from "@/lib/atlas"
import { cn } from "@/lib/utils"

const NAMES = Object.fromEntries(JUMPS) as Record<string, string>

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
  st,
  onAct,
  onType,
}: {
  st: State
  onAct: (action: string) => void
  /** Write in a chat field, as the client would: "c" the conversation, "d" the chat beside the audience. */
  onType: (field: "c" | "d", value: string) => void
}) {
  const next = nextOf(st)
  const where = whereOf(st)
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
    const text = nextText(st, action)
    if (calm || (!text && !controlOf(action))) return onAct(action)
    setPlaying(true)
    if (text) {
      const key = action.slice(5) as "c" | "d"
      const { field } = fieldOf(action)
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
    <div
      data-theme="dark"
      className="bg-background text-foreground relative z-[55] flex min-h-12 shrink-0 flex-wrap items-center gap-x-4 gap-y-1 px-4 py-2 text-sm"
    >
      <span className="font-semibold">Prototype</span>
      <span className="text-muted-foreground">Client in OS</span>
      {/*
        The states, in a menu each. The menu that holds the state on screen says its name; the other
        only says what it is for. The state on screen is checked in its menu.
      */}
      <div className="flex min-w-0 flex-1 flex-wrap gap-1" role="group" aria-label="Jump to a state">
        {JUMP_MENUS.map((menu) => {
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
