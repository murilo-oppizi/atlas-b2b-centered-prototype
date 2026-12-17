import { useEffect, useState } from "react"
import {
  IconArrowRight,
  IconCheck,
  IconLoader2,
  IconX,
  IconThumbUp,
  IconCoin,
  IconMinus,
  IconAlertTriangle,
  IconUserOff,
  IconPlayerPause,
  IconPlayerStop,
} from "@tabler/icons-react"

import { COMPANIES, LOW_MATCH, SC, STEPS, counts, findTxt, foundAt, lowOrder, matchTxt, num, order, progOf, type Audience, type Client } from "@/lib/atlas"
import { Button, LinkButton } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

import { PlanPanels } from "./go-card"
import { MatchBar, MatchKeys } from "./match-views"
import { Num } from "./num"

type StepState = "done" | "current" | "next"

/** The numbered dot of a step: filled with the foreground once done, with the primary colour while current. */
function StepDot({ state, n }: { state: StepState; n: number }) {
  return (
    <span
      className={cn(
        "flex size-5 shrink-0 items-center justify-center rounded-full text-xs font-medium",
        state === "done" && "bg-foreground text-background",
        state === "current" && "bg-primary text-primary-foreground",
        state === "next" && "text-muted-foreground inset-ring inset-ring-border"
      )}
    >
      {state === "done" ? <IconCheck className="size-3" stroke={3} /> : n}
    </span>
  )
}

const stateOf = (i: number, step: number): StepState => (i < step ? "done" : i === step ? "current" : "next")

/** A section's title in the side panels: sentence case, in the foreground, above its own block. */
function PanelTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="text-sm font-medium">{children}</h2>
}

/**
 * The four steps, in a column on the left of the side. They say where the build is, and they are
 * how its parts are looked at: each step has its own view in the card under them, and a step that
 * has been reached can be clicked to see it again.
 */
function Steps({ step, view, onView, row }: { step: number; view: number; onView: (i: number) => void; /** In a line, above the card: the steps of a card that sits in the conversation. */ row?: boolean }) {
  return (
    <nav aria-label="Steps">
      <ol className={cn("-ml-1.5 flex text-sm", row ? "flex-row flex-wrap gap-x-1 gap-y-1" : "flex-col gap-2")}>
        {STEPS.map((name, i) => {
          const state = stateOf(i, step)
          const reached = i <= step
          return (
            <li
              key={name}
              aria-current={state === "current" ? "step" : undefined}
              // Every step but the last has the line to the next dot under its own, in the 8px between two steps.
              className={cn(
                "relative flex whitespace-nowrap",
                !row && "not-last:after:bg-border not-last:after:absolute not-last:after:top-7 not-last:after:left-[15.5px] not-last:after:h-2 not-last:after:w-px"
              )}
            >
              <button
                type="button"
                disabled={!reached}
                aria-pressed={reached ? i === view : undefined}
                onClick={() => onView(i)}
                className={cn(
                  "focus-ring flex items-center gap-2 rounded-full py-1 pr-3 pl-1.5 transition-colors",
                  // The step whose view is in the card has its name in medium weight, and no pill behind
                  // it: the dot in the primary colour already says where the build is. The others it can
                  // go to react to the pointer.
                  i === view ? "font-medium" : reached ? "hover:bg-accent/60" : "text-muted-foreground"
                )}
              >
                <StepDot state={state} n={i + 1} />
                {name}
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

/**
 * The side of the conversation, the same from the first answer to the end of the build: the
 * steps on the left, and beside them one titled card. The card shows one step at a time.
 */
function Side({
  step,
  view,
  onView,
  title,
  hint,
  aside,
  children,
  mode,
  onClose,
}: {
  step: number
  view: number
  onView: (i: number) => void
  /** "panel": the plan, in a panel on the right that a button opens. "inline": a card in the conversation, with the steps in a line above it. */
  mode: "panel" | "inline"
  onClose?: () => void
  title: string
  /** A line under the title, only when it says something the card does not: the build's last moment. */
  hint?: React.ReactNode
  /** A quiet figure at the right of the header. */
  aside?: React.ReactNode
  children: React.ReactNode
}) {
  /*
    Keyed by the view: a step's card comes into focus when it takes the place of another.
    The step's name and the line about it are the card's own header, over a line, as in the
    library's Card: they belong to what is under them and are not left above it.
  */
  const card = (
    <section data-testid="build-card" key={view} className={cn("blur-in", mode === "inline" && "bg-card rounded-xl border shadow-sm")}>
      <header className={cn("flex items-start gap-2 border-b", mode === "inline" ? "px-5 py-4" : "px-6 py-4")}>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <PanelTitle>{title}</PanelTitle>
          {hint && <p className="text-muted-foreground text-xs text-pretty">{hint}</p>}
        </div>
        {aside && <div className="flex shrink-0 items-center tabular-nums">{aside}</div>}
        {onClose && (
          <Button variant="ghost" size="icon-xs" className="-mt-0.5 -mr-1.5" aria-label="Close the plan" onClick={onClose}>
            <IconX />
          </Button>
        )}
      </header>
      <dl className={mode === "inline" ? "px-5 py-3" : "px-6 py-3"}>{children}</dl>
    </section>
  )
  if (mode === "inline") {
    // In the conversation: the steps in a line, then the card of the step in view. One column, as the thread is.
    return (
      <div className="fade-rise flex w-full shrink-0 flex-col gap-3">
        <Steps row step={step} view={view} onView={onView} />
        {card}
      </div>
    )
  }
  return (
    // Beside the conversation, only while it is asked for. On a narrow window it lies over the page.
    <aside data-testid="plan-panel" data-plan-panel className="fade-in bg-background quiet-scrollbar w-[400px] shrink-0 overflow-y-auto border-l max-[1000px]:absolute max-[1000px]:inset-y-0 max-[1000px]:right-0 max-[1000px]:z-20 max-[1000px]:w-[min(400px,100%)] max-[1000px]:shadow-lg">
      {card}
    </aside>
  )
}

/*
 * The text of these cards, kept to three sizes:
 *   text-sm   every line of content: a label in grey, its value in medium weight, a note in grey beside it;
 *   text-xs   only a second line under something: the card's hint, a figure's note, a caption;
 *   text-2xl  a figure, in semibold.
 */

/**
 * The 50 companies with what each one gave, in a box of a fixed height that scrolls. Of a search
 * that did not reach the end, the first `co` are searched and the others are not.
 */
function CompanyList({ sc, co = 50 }: { sc: Client["sc"]; co?: number }) {
  return (
    <ul className="quiet-scrollbar fade-rise -mr-2 flex h-[180px] flex-col overflow-y-auto pr-2 text-sm" aria-label="Companies searched" tabIndex={0}>
      {COMPANIES.map((name, i) => (
        <li key={name} className="flex h-8 shrink-0 items-center gap-2">
          {i < co ? <IconCheck className="text-success-solid size-4 shrink-0" /> : <IconMinus className="text-muted-foreground size-4 shrink-0" />}
          <span className={cn("min-w-0 flex-1 truncate", i >= co && "text-muted-foreground")}>{name}</span>
          <span className="text-muted-foreground shrink-0 tabular-nums">{i < co ? foundAt(sc, i) + " people" : "Not searched"}</span>
        </li>
      ))}
    </ul>
  )
}

type StageInfo = {
  /** "stopped": ended before its end, by the client. */
  state: "done" | "now" | "next" | "stopped" | "paused" | "failed"
  /** The stage's figure, large. Not known yet: a dash. */
  value?: string
  unit: string
  good?: boolean
  /** Few people matched: said beside the figure, as "Good" is. */
  low?: boolean
  foot: string
  /** What the stage is doing this second, at the right of its foot. */
  now?: string
  /** How many of the 50 companies are searched, when the search did not reach the end. */
  co?: number
  /** The companies are not offered: there is nobody to show in them. */
  noList?: boolean
  /** In place of "Up next", for a stage that will not run. */
  tag?: string
  bar: React.ReactNode
}

/**
 * A stage of the build as a panel of its own inside the card: its mark and name, its figure large,
 * its bar, and a line under the bar. The two stand side by side, so the build reads left to right,
 * and each one keeps its place and its size from the first second to the end.
 */
function Stage({ n, name, s, action, top, below }: { n: number; name: string; s: StageInfo; action?: React.ReactNode; /** At the right of the stage's name: what can be done to this stage now. */ top?: React.ReactNode; /** What explains this stage's bar, under a line: the legend of its colours. */ below?: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-3 rounded-lg border p-4" aria-current={s.state === "now" ? "step" : undefined}>
      <div className="flex h-5 items-center gap-2 text-sm">
        {/* The stage's state: a mark on a round tile of its colour, 20px, as tall as the name's line. */}
        <span
          className={cn(
            "flex size-5 shrink-0 items-center justify-center rounded-full [&_svg]:size-3 [&_svg]:stroke-[2.5]",
            s.state === "done" && "bg-success-subtle text-success-solid",
            s.state === "paused" && "bg-warning-subtle text-warning-solid",
            s.state === "failed" && "bg-destructive-10 text-destructive",
            // Ended before every company was searched: over, and not a full run.
            s.state === "stopped" && "bg-muted text-muted-foreground",
            s.state === "now" && "bg-brand-subtle text-primary",
            s.state === "next" && "text-muted-foreground inset-ring-border text-[10px] font-medium inset-ring"
          )}
        >
          {s.state === "done" || s.state === "stopped" ? (
            <IconCheck />
          ) : s.state === "paused" ? (
            <IconPlayerPause />
          ) : s.state === "failed" ? (
            <IconAlertTriangle />
          ) : s.state === "now" ? (
            <IconLoader2 className="animate-spin motion-reduce:animate-none" />
          ) : (
            n
          )}
        </span>
        <span className={cn("truncate font-medium", s.state === "next" && "text-muted-foreground")}>{name}</span>
        {s.state === "next" && (
          <Badge variant="outline" className="ml-auto">
            {s.tag ?? "Up next"}
          </Badge>
        )}
        {top && <span className="-my-1 ml-auto flex">{top}</span>}
      </div>
      <p className="flex h-9 items-baseline gap-2">
        <span className={cn("text-3xl leading-9 font-semibold tracking-tight tabular-nums", !s.value && "text-muted-foreground font-normal")}>{s.value ?? "–"}</span>
        <span className="text-muted-foreground truncate text-sm">{s.unit}</span>
        {s.good && (
          <Badge variant="success">
            <IconThumbUp className="size-3" />
            Good
          </Badge>
        )}
        {s.low && <Badge variant="warning">Low</Badge>}
      </p>
      {s.bar}
      <div className="text-muted-foreground flex h-5 items-center justify-between gap-3 text-xs tabular-nums">
        <span className="shrink-0">{s.foot}</span>
        {action ?? (s.now && (
          <span className="min-w-0 truncate" role="status">
            {s.now}
          </span>
        ))}
      </div>
      {below && <div className="border-t pt-3">{below}</div>}
    </div>
  )
}

/**
 * The Build card under its header: the two stages side by side, then the legend of the matching
 * bar. The companies searched open under them, across the card, from the first stage's foot.
 */
function BuildBody({ sc, find, match, keys, notice, stop }: { sc: Client["sc"]; find: StageInfo; match: StageInfo; keys: React.ReactNode; /** The button that stops the search, in the stage it stops. */ stop?: React.ReactNode; /** Under the stages, what the build waits for. */ notice?: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="flex flex-col gap-4 py-2">
      <div className="grid grid-cols-2 gap-3 max-[560px]:grid-cols-1">
        <Stage
          n={1}
          name="Find people"
          s={find}
          top={stop}
          action={
            find.state !== "now" && !find.noList ? (
              <LinkButton className="shrink-0 text-xs" aria-expanded={open} onClick={() => setOpen(!open)}>
                {open ? "Hide companies" : "Show companies"}
              </LinkButton>
            ) : undefined
          }
          // The companies open in this stage: they are what it searched.
          below={open && find.state !== "now" ? <CompanyList sc={sc} co={find.co} /> : undefined}
        />
        {/* The legend is in this stage: its colours are those of this bar only. */}
        <Stage n={2} name="Match homes" s={match} below={keys} />
      </div>
      {notice}
    </div>
  )
}

/** From this share of people matched to a home address, the match is a good one. */
export const GOOD_MATCH = 0.3

/** The builds whose result has been counted up once already: a card opened again shows its figures still. */
const COUNTED = new WeakSet<Client>()

/**
 * A figure of the finished audience in a panel of its own, as the stages of the build are:
 * what it counts, the number large, and a line under it.
 */
function Tile({ label, value, note, good, low }: { label: string; value: React.ReactNode; note: string; good?: boolean; low?: boolean }) {
  return (
    <div className="flex min-w-0 flex-col gap-2 rounded-lg border p-4">
      <dt className="text-muted-foreground truncate text-sm">{label}</dt>
      <dd className="flex h-9 items-baseline gap-2">
        <span className="text-3xl leading-9 font-semibold tracking-tight tabular-nums">{value}</span>
        {good && (
          <Badge variant="success">
            <IconThumbUp className="size-3" />
            Good
          </Badge>
        )}
        {low && <Badge variant="warning">Low</Badge>}
      </dd>
      <dd className="text-muted-foreground truncate text-xs tabular-nums">{note}</dd>
    </div>
  )
}

/**
 * What the audience holds, as three panels side by side: who is in it, how many were matched to a
 * home, and where they are. This is where the client first learns them, so here they
 * count up, one after the other, once.
 */
function Result({ c, n, home, co = 50 }: { c: Client; n: number; home: number; co?: number }) {
  const [intro] = useState(() => !COUNTED.has(c))
  useEffect(() => void COUNTED.add(c), [c])
  const good = n > 0 && home / n >= GOOD_MATCH
  const s = SC[c.sc]
  return (
    <div className="grid grid-cols-3 gap-3 max-[560px]:grid-cols-1">
      <Tile label="People" value={<Num value={n} intro={intro} delay={250} />} note={"at " + co + " companies"} />
      {/* A client has nothing to compare a third with: 30% or more is a good match, and the card says so. */}
      <Tile label="Home match" value={<Num value={n ? Math.round((100 * home) / n) : 0} suffix="%" intro={intro} delay={370} />} good={good} low={n > 0 && home / n < LOW_MATCH} note={num(home) + " of " + num(n) + " people"} />
      {/* Where they are: a letter is a thing sent to a place, and the client thinks of the audience on a map. */}
      <Tile label="Cities" value={<Num value={s.cities} intro={intro} delay={490} />} note={"most in " + s.top + " · " + Math.round((100 * s.topN) / s.n) + "%"} />
    </div>
  )
}

/*
 * Under each step's name is a line that says what the step is doing. That the page can be left is
 * not said here: Atlas says it once, in the conversation, when the build starts.
 */

/**
 * The side of the conversation, from the first answer to the built audience. Each step has its
 * own view in the card: the plan, the search, the matching, the audience. The card follows the
 * build, and a step already reached can be opened again from the steps.
 */
export function SidePanel({
  c,
  au,
  own,
  onAct,
  mode,
  onClose,
}: {
  c: Client
  mode: "panel" | "inline"
  onClose?: () => void
  /** The audience, once it is built: the last step then shows it and offers to open it. */
  au: Audience | null
  /** Our own account: tokens are at cost. */
  own: boolean
  onAct: (action: string) => void
}) {
  // A stopped build is the people found by then: its counts, its squares and its total are theirs.
  // The search stops there; the matching of those people then runs as for any build.
  const stopped = c.cut !== null
  const live = progOf(c.sc, c.prog)
  const n = stopped ? c.cut! : SC[c.sc].n
  // A build that matched few homes shows it here too: its squares, its share and its counts are its own.
  const low = c.err === "low" && !!au
  const cells = low ? lowOrder(c.sc) : stopped ? order(c.sc).slice(0, n) : order(c.sc)
  const matched = stopped ? Math.floor(n * Math.max(0, (c.prog - 0.3) / 0.7)) : 0
  const q = stopped ? { co: c.cutCo, found: n, done: matched, home: cells.slice(0, matched).filter((k) => k === "h").length, find: false } : low ? { ...live, home: cells.slice(0, live.done).filter((k) => k === "h").length } : live
  // Where the build is. Finding people and matching homes are one step: Build.
  // A search that found nobody ended at the Build step: its card shows the empty result.
  const none = c.err === "empty"
  const at = none ? 1 : c.phase === "chat" ? 0 : au ? 2 : 1
  // The card shows the step the build is on, unless another was clicked; when the build moves on, it follows again.
  const [pick, setPick] = useState<{ at: number; view: number | null }>({ at, view: null })
  if (pick.at !== at) setPick({ at, view: null })
  const view = pick.at === at && pick.view !== null ? pick.view : at
  const side = {
    // Everything is checked once the audience is there.
    step: au ? 3 : at,
    view,
    mode,
    onClose,
    onView: (i: number) => setPick({ at, view: i === at ? null : i }),
  }

  if (view === 0) {
    return (
      <Side {...side} title="Plan">
        {/* The same panels the client agreed to on the final go, with the balance as it was then. */}
        <div className="py-2">
          <PlanPanels c={c} own={own} balance={c.phase === "chat" ? c.tokens : c.tok0} />
        </div>
      </Side>
    )
  }

  if (view === 1) {
    const checked = q.done >= n
    const share = q.done ? Math.round((100 * q.home) / q.done) : 0
    return (
      <Side
        {...side}
        title={none ? "No audience built" : c.pause === "error" ? "Build interrupted" : c.pause ? "Build paused" : !au ? "Building your audience" : "Audience built"}
        aside={
          // What the build has cost so far, with the coin the balance in the header has: a token for
          // each person found.
          !c.free &&
          q.found > 0 && (
            <Badge variant="secondary" className="tabular-nums">
              <IconCoin className="size-3" />
              {num(q.found)} {q.found === 1 ? "token" : "tokens"} used
            </Badge>
          )
        }
        hint={
          // The last moment of the build: nothing else changes, so this line says it, with a light passing over it.
          !au && c.sort ? (
            <span className="text-shimmer" role="status">
              Preparing your audience
            </span>
          ) : undefined
        }
      >
        <BuildBody
          sc={c.sc}
          find={{
            ...(none
              ? // Every company was searched, and nobody in them fits the plan.
                { state: "stopped" as const, value: "0", unit: "people", foot: "50 of 50 companies", noList: true, bar: <Progress value={100} aria-label="All 50 companies searched" /> }
              : {
                  state: c.pause === "error" ? ("failed" as const) : c.pause ? ("paused" as const) : stopped ? ("stopped" as const) : q.find ? ("now" as const) : ("done" as const),
                  value: num(q.found),
                  unit: (q.found === 1 ? "person" : "people") + (q.find ? " so far" : ""),
                  foot: q.co + " of 50 companies",
                  co: c.pause || stopped ? q.co : undefined,
                  now: q.find ? "Searching " + COMPANIES[Math.min(q.co, 49)] : undefined,
                  bar: <Progress value={stopped ? 2 * c.cutCo : Math.min(100, (100 * c.prog) / 0.3)} aria-label={findTxt(c.sc, c.prog)} />,
                }),
          }}
          match={{
            state: q.find ? "next" : checked ? "done" : "now",
            // With nobody found there is nobody to match.
            tag: none ? "Skipped" : undefined,
            value: q.done ? share + "%" : undefined,
            unit: q.done ? "home match" : "",
            good: checked && q.home / n >= GOOD_MATCH,
            low: checked && q.home / n < LOW_MATCH,
            foot: q.find ? "" : num(q.done) + " of " + num(n) + " checked",
            bar: <MatchBar cells={cells} done={q.done} label={matchTxt(c.sc, c.prog)} />,
          }}
          keys={<MatchKeys cells={cells} done={q.done} />}
          stop={
            // Only the search can be stopped, so the button is in its stage: what is found by then is kept.
            q.find &&
            !au &&
            !none &&
            !c.pause && (
              <Button variant="destructive" size="2xs" onClick={() => onAct("stop")}>
                <IconPlayerStop />
                Stop
              </Button>
            )
          }
          notice={
            // What the build waits for: nobody found, or a pause and the two ways on, in the card that is waiting.
            none ? (
              <div className="fade-rise flex items-center gap-4 rounded-lg border p-4">
                <span className="bg-muted text-muted-foreground flex size-9 shrink-0 items-center justify-center rounded-md">
                  <IconUserOff className="size-5" />
                </span>
                <div className="flex min-w-0 flex-col gap-0.5">
                  <p className="text-sm font-medium">Nobody found</p>
                  <p className="text-muted-foreground text-xs text-pretty">No tokens used.</p>
                </div>
              </div>
            ) : c.pause && (
              <div className="fade-rise flex flex-wrap items-center gap-x-4 gap-y-3 rounded-lg border p-4">
                {c.pause === "error" ? (
                  <span className="bg-destructive-10 text-destructive flex size-9 shrink-0 items-center justify-center rounded-md">
                    <IconAlertTriangle className="size-5" />
                  </span>
                ) : (
                  <span className="bg-warning-subtle text-warning-solid flex size-9 shrink-0 items-center justify-center rounded-md">
                    <IconCoin className="size-5" />
                  </span>
                )}
                <div className="flex min-w-0 flex-1 basis-56 flex-col gap-0.5">
                  <p className="text-sm font-medium">{c.pause === "error" ? "The search was interrupted" : c.pause === "limit" ? "Spending limit reached" : "You are out of tokens"}</p>
                  <p className="text-muted-foreground text-xs text-pretty">
                    {c.pause === "error" && "Something went wrong on our side. "}
                    {50 - q.co} of your 50 companies have not been searched yet.
                  </p>
                </div>
                <div className="ml-auto flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => onAct("keep")}>
                    Keep the {num(q.found)} found
                  </Button>
                  {c.pause === "error" ? (
                    <Button data-next="retry" size="sm" onClick={() => onAct("retry")}>
                      Try again
                    </Button>
                  ) : c.pause === "limit" ? (
                    <Button data-next="raise" size="sm" onClick={() => onAct("raise")}>
                      Add to the limit
                    </Button>
                  ) : (
                    <Button data-next="tokens" size="sm" onClick={() => onAct("tokens")}>
                      Buy tokens
                    </Button>
                  )}
                </div>
              </div>
            )
          }
        />
      </Side>
    )
  }

  // The last step: the audience itself, with the button that opens it, then what it holds in three panels.
  const k = au ? counts(au) : { n, home: SC[c.sc].home }
  return (
    <Side {...side} title="Your audience">
      <div className="flex flex-col gap-3 py-2">
        {au && (
          <div className="flex items-center gap-3 rounded-lg border p-4">
            <span className="bg-success-subtle text-success-solid flex size-10 shrink-0 items-center justify-center rounded-lg">
              <IconCheck className="size-5" stroke={2.5} />
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <p className="truncate text-base font-medium">{au.name}</p>
              <p className="text-muted-foreground truncate text-xs">Saved in Audiences</p>
            </div>
            <Button data-next="open" size="sm" className="shrink-0" onClick={() => onAct("open")}>
              Open audience
              <IconArrowRight />
            </Button>
          </div>
        )}
        <Result c={c} n={k.n} home={k.home} co={au?.part?.co} />
      </div>
    </Side>
  )
}
