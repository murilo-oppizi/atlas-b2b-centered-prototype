import { useEffect, useState } from "react"
import {
  IconArrowRight,
  IconBriefcase,
  IconBuilding,
  IconCheck,
  IconHome,
  IconLoader2,
  IconMapPin,
  IconUsers,
  IconX,
  IconThumbUp,
  IconCircleCheckFilled,
} from "@tabler/icons-react"

import { COMPANIES, SC, STEPS, counts, findTxt, foundAt, matchTxt, num, order, progOf, type Audience, type Client, type PlanRow } from "@/lib/atlas"
import { Button, LinkButton } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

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
  hint: React.ReactNode
  /** A quiet figure at the right of the header. */
  aside?: string
  children: React.ReactNode
}) {
  /*
    Keyed by the view: a step's card comes into focus when it takes the place of another.
    The step's name and the line about it are the card's own header, over a line, as in the
    library's Card: they belong to what is under them and are not left above it.
  */
  const card = (
    <section key={view} className={cn("blur-in", mode === "inline" && "bg-card rounded-xl border shadow-sm")}>
      <header className={cn("flex items-start gap-2 border-b", mode === "inline" ? "px-5 py-4" : "px-6 py-4")}>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <PanelTitle>{title}</PanelTitle>
          <p className="text-muted-foreground text-xs text-pretty">{hint}</p>
        </div>
        {aside && <p className="text-muted-foreground shrink-0 text-xs tabular-nums">{aside}</p>}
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
    <aside data-plan-panel className="fade-in bg-background quiet-scrollbar w-[400px] shrink-0 overflow-y-auto border-l max-[1000px]:absolute max-[1000px]:inset-y-0 max-[1000px]:right-0 max-[1000px]:z-20 max-[1000px]:w-[min(400px,100%)] max-[1000px]:shadow-lg">
      {card}
    </aside>
  )
}

function Row({
  label,
  icon,
  muted,
  rule,
  fresh,
  delay = 0,
  children,
}: {
  label: string
  /** A small glyph before the label, in its colour: the rows of the plan have one each. */
  icon?: React.ReactNode
  muted?: boolean
  /** A line above the row: it starts another group, or another part of the progress. */
  rule?: boolean
  /** Filled ("New") or changed ("Updated") by the last answer: the row is shaded in grey and the value comes in; the shade stays until the next answer. The word is for screen readers. */
  fresh?: "New" | "Updated"
  delay?: number
  children: React.ReactNode
}) {
  return (
    <>
      {rule && <div role="presentation" className="my-2 border-t" />}
      <div
        className={cn(
          "plan-row grid grid-cols-[100px_minmax(0,1fr)] gap-2 py-2 text-sm",
          fresh && "is-fresh"
        )}
        style={fresh ? ({ "--plan-delay": delay + "ms" } as React.CSSProperties) : undefined}
      >
        <dt className="text-muted-foreground flex h-5 items-center gap-1.5 [&_svg]:size-3.5 [&_svg]:shrink-0">
          {icon}
          {label}
        </dt>
        <dd className={cn("plan-value min-w-0", muted ? "text-muted-foreground" : "font-medium")}>
          {children}
          {fresh && <span className="sr-only"> ({fresh} by your last answer)</span>}
        </dd>
      </div>
    </>
  )
}

const PLAN_ICONS: Record<string, React.ReactNode> = {
  Companies: <IconBuilding />,
  People: <IconUsers />,
  Level: <IconBriefcase />,
  Country: <IconMapPin />,
  Letters: <IconHome />,
}

/**
 * A word every 120ms, about 8 a second. Slower than the conversation (22 a second): a value here is
 * two to four words, and at that pace it would be over before it is seen to be written.
 */
const WORD_MS = 120

/** A value the last answer filled, written out word by word as Atlas's answers are, `from` ms after the first row. */
function Written({ text, from }: { text: string; from: number }) {
  return (
    <>
      {/* Read out whole; the words that appear one by one are for the eye only. */}
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.split(" ").map((word, i) => (
          <span key={i} className="word-in" style={{ animationDelay: from + i * WORD_MS + "ms" }}>
            {word}{" "}
          </span>
        ))}
      </span>
    </>
  )
}

/** The view of the first step: what Atlas has understood so far. A row with no answer yet shows a short bar. */
function PlanRows({ rows }: { rows: PlanRow[] }) {
  // Which rows the last answer filled or changed. They are marked until the next answer changes the plan again.
  const vals = rows.map((r) => r[1])
  const sig = vals.join("|")
  const [seen, setSeen] = useState({ sig, vals, fresh: [] as string[], changed: [] as string[], gen: 0 })
  if (seen.sig !== sig) {
    const hit = rows.filter((r, i) => r[1] !== "…" && r[1] !== seen.vals[i])
    const fresh = hit.map((r) => r[0])
    // A row that already had a value is "Updated"; one that was still waiting is "New".
    const changed = hit.filter((r) => seen.vals[rows.indexOf(r)] !== "…").map((r) => r[0])
    setSeen({ sig, vals, fresh, changed, gen: seen.gen + 1 })
  }
  return (
    <>
      {rows.map(([label, value, note]) => {
        const at = seen.fresh.indexOf(label)
        return (
          <Row
            key={at < 0 ? label : label + seen.gen}
            label={label}
            icon={PLAN_ICONS[label]}
            muted={value === "…"}
            fresh={at < 0 ? undefined : seen.changed.includes(label) ? "Updated" : "New"}
            delay={at * 180}
          >
            {value === "…" ? (
              // Not answered yet: a short bar where the value will be.
              <>
                <span className="bg-border my-[7px] block h-1.5 w-12 rounded-full" />
                <span className="sr-only">Not known yet</span>
              </>
            ) : (
              <>
                {at < 0 ? value : <Written text={value} from={at * 180} />}
                {note && (
                  <span className="text-muted-foreground ml-2 font-normal">
                    {at < 0 ? note : <Written text={note} from={at * 180 + value.split(" ").length * WORD_MS} />}
                  </span>
                )}
              </>
            )}
          </Row>
        )
      })}
    </>
  )
}

/*
 * The text of these cards, kept to three sizes:
 *   text-sm   every line of content: a label in grey, its value in medium weight, a note in grey beside it;
 *   text-xs   only a second line under something: the card's hint, a figure's note, a caption;
 *   text-2xl  a figure, in semibold.
 */

/** The 50 companies with what each one gave, in a box of a fixed height that scrolls. */
function CompanyList({ sc }: { sc: Client["sc"] }) {
  return (
    <ul className="quiet-scrollbar fade-rise -mr-2 flex h-[180px] flex-col overflow-y-auto border-t py-2 pr-2 text-sm" aria-label="Companies searched" tabIndex={0}>
      {COMPANIES.map((name, i) => (
        <li key={name} className="flex h-8 shrink-0 items-center gap-2">
          <IconCheck className="text-success-solid size-4 shrink-0" />
          <span className="min-w-0 flex-1 truncate">{name}</span>
          <span className="text-muted-foreground shrink-0 tabular-nums">{foundAt(sc, i)} people</span>
        </li>
      ))}
    </ul>
  )
}

type StageInfo = {
  state: "done" | "now" | "next"
  /** The stage's figure, large. Not known yet: a dash. */
  value?: string
  unit: string
  good?: boolean
  foot: string
  /** What the stage is doing this second, at the right of its foot. */
  now?: string
  bar: React.ReactNode
}

/**
 * A stage of the build as a panel of its own inside the card: its mark and name, its figure large,
 * its bar, and a line under the bar. The two stand side by side, so the build reads left to right,
 * and each one keeps its place and its size from the first second to the end.
 */
function Stage({ n, name, s, action }: { n: number; name: string; s: StageInfo; action?: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-3 rounded-lg border p-4" aria-current={s.state === "now" ? "step" : undefined}>
      <div className="flex h-5 items-center gap-2 text-sm">
        <span className="flex size-4 shrink-0 items-center justify-center">
          {s.state === "done" ? (
            <IconCircleCheckFilled className="text-success-solid size-4" />
          ) : s.state === "now" ? (
            <IconLoader2 className="text-primary size-4 animate-spin motion-reduce:animate-none" />
          ) : (
            <span className="text-muted-foreground inset-ring-border flex size-4 items-center justify-center rounded-full text-[10px] font-medium inset-ring">{n}</span>
          )}
        </span>
        <span className={cn("font-medium", s.state === "next" && "text-muted-foreground")}>{name}</span>
        {s.state === "next" && (
          <Badge variant="outline" className="ml-auto">
            Up next
          </Badge>
        )}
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
    </div>
  )
}

/**
 * The Build card under its header: the two stages side by side, then the legend of the matching
 * bar. The companies searched open under them, across the card, from the first stage's foot.
 */
function BuildBody({ sc, find, match, keys }: { sc: Client["sc"]; find: StageInfo; match: StageInfo; keys: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="flex flex-col gap-4 py-2">
      <div className="grid grid-cols-2 gap-3 max-[560px]:grid-cols-1">
        <Stage
          n={1}
          name="Find people"
          s={find}
          action={
            find.state === "done" ? (
              <LinkButton className="shrink-0 text-xs" aria-expanded={open} onClick={() => setOpen(!open)}>
                {open ? "Hide companies" : "Show companies"}
              </LinkButton>
            ) : undefined
          }
        />
        <Stage n={2} name="Match homes" s={match} />
      </div>
      {keys}
      {open && find.state === "done" && <CompanyList sc={sc} />}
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
function Tile({ label, value, note, good }: { label: string; value: React.ReactNode; note: string; good?: boolean }) {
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
function Result({ c, n, home }: { c: Client; n: number; home: number }) {
  const [intro] = useState(() => !COUNTED.has(c))
  useEffect(() => void COUNTED.add(c), [c])
  const good = n > 0 && home / n >= GOOD_MATCH
  const s = SC[c.sc]
  return (
    <div className="grid grid-cols-3 gap-3 max-[560px]:grid-cols-1">
      <Tile label="People" value={<Num value={n} intro={intro} delay={250} />} note={"50 companies · ~" + Math.round(n / 50) + " each"} />
      {/* A client has nothing to compare a third with: 30% or more is a good match, and the card says so. */}
      <Tile label="Home match" value={<Num value={n ? Math.round((100 * home) / n) : 0} suffix="%" intro={intro} delay={370} />} good={good} note={num(home) + " of " + num(n) + " people"} />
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
  rows,
  onAct,
  mode,
  onClose,
}: {
  c: Client
  mode: "panel" | "inline"
  onClose?: () => void
  /** The audience, once it is built: the last step then shows it and offers to open it. */
  au: Audience | null
  rows: PlanRow[]
  onAct: (action: string) => void
}) {
  const q = progOf(c.sc, c.prog)
  const cells = order(c.sc)
  const n = SC[c.sc].n
  // Where the build is. Finding people and matching homes are one step: Build.
  const at = c.phase === "chat" ? 0 : au ? 2 : 1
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
      <Side {...side} title="Plan" hint="What Atlas will search for, from your answers.">
        <PlanRows rows={rows} />
      </Side>
    )
  }

  if (view === 1) {
    const checked = q.done >= n
    const share = q.done ? Math.round((100 * q.home) / q.done) : 0
    return (
      <Side
        {...side}
        title={au ? "Audience built" : "Building your audience"}
        aside={num(q.found) + " tokens used"}
        hint={
          au ? (
            "Everyone is found and checked."
          ) : c.sort ? (
            // The last moment of the build: nothing else changes, this line has a light passing over it.
            <span className="text-shimmer" role="status">
              Preparing your audience
            </span>
          ) : q.find ? (
            "Finding the people in your plan."
          ) : (
            "Checking each person\u2019s address."
          )
        }
      >
        <BuildBody
          sc={c.sc}
          find={{
            state: q.find ? "now" : "done",
            value: num(q.found),
            unit: q.find ? "people so far" : "people",
            foot: q.co + " of 50 companies",
            now: q.find ? "Searching " + COMPANIES[Math.min(q.co, 49)] : undefined,
            bar: <Progress value={Math.min(100, (100 * c.prog) / 0.3)} aria-label={findTxt(c.sc, c.prog)} />,
          }}
          match={{
            state: q.find ? "next" : checked ? "done" : "now",
            value: q.done ? share + "%" : undefined,
            unit: q.done ? "home match" : "",
            good: checked && q.home / n >= GOOD_MATCH,
            foot: q.find ? "Starts when everyone is found" : num(q.done) + " of " + num(n) + " checked",
            bar: <MatchBar cells={cells} done={q.done} label={matchTxt(c.sc, c.prog)} />,
          }}
          keys={<MatchKeys cells={cells} done={q.done} />}
        />
      </Side>
    )
  }

  // The last step: the audience itself, with the button that opens it, then what it holds in three panels.
  const k = au ? counts(au) : { n, home: SC[c.sc].home }
  return (
    <Side {...side} title="Your audience" hint="What Atlas built from your plan.">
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
            <Button size="sm" className="shrink-0" onClick={() => onAct("open")}>
              Open audience
              <IconArrowRight />
            </Button>
          </div>
        )}
        <Result c={c} n={k.n} home={k.home} />
      </div>
    </Side>
  )
}
