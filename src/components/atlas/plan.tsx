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
} from "@tabler/icons-react"

import { COMPANIES, SC, STEPS, counts, findTxt, foundAt, letters, matchTxt, num, order, progOf, type Audience, type Client, type PlanRow } from "@/lib/atlas"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"

import { Matching } from "./match-views"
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
  children: React.ReactNode
}) {
  /*
    Keyed by the view: a step's card comes into focus when it takes the place of another.
    The step's name and the line about it are the card's own header, over a line, as in the
    library's Card: they belong to what is under them and are not left above it.
  */
  const card = (
    <section key={view} className="blur-in bg-card rounded-xl border shadow-sm">
      <header className="flex items-start gap-2 border-b px-4 py-3">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <PanelTitle>{title}</PanelTitle>
          <p className="text-muted-foreground text-xs text-pretty">{hint}</p>
        </div>
        {onClose && (
          <Button variant="ghost" size="icon-xs" className="-mt-0.5 -mr-1.5" aria-label="Close the plan" onClick={onClose}>
            <IconX />
          </Button>
        )}
      </header>
      <dl className="px-4 py-2">{children}</dl>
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
    <aside className="fade-in bg-background quiet-scrollbar w-[400px] shrink-0 overflow-y-auto border-l p-6 max-[1000px]:absolute max-[1000px]:inset-y-0 max-[1000px]:right-0 max-[1000px]:z-20 max-[1000px]:w-[min(400px,100%)] max-[1000px]:shadow-lg">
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

/**
 * The head of a progress row: the number that is growing, what it counts, and on the right, smaller,
 * how far along that is. One fact each, so nothing has to be strung together with dots.
 */
function Count({ value, unit, aside }: { value: string; unit: string; aside: string }) {
  return (
    <span className="flex items-baseline justify-between gap-3">
      <span className="min-w-0">
        <span className="text-foreground font-medium tabular-nums">{value}</span>{" "}
        <span className="text-muted-foreground font-normal">{unit}</span>
      </span>
      <span className="text-muted-foreground shrink-0 font-normal tabular-nums">{aside}</span>
    </span>
  )
}

/*
 * The text of these cards, kept to three sizes:
 *   text-sm   every line of content: a label in grey, its value in medium weight, a note in grey beside it;
 *   text-xs   only a second line under something: the card's hint, a figure's note, a caption;
 *   text-2xl  a figure, in semibold.
 */

/** A figure of the finished build: a grey label, the number large, and a quiet note under it. */
function Figure({ label, value, note }: { label: string; value: React.ReactNode; note: string }) {
  return (
    <div className="flex min-w-0 flex-col px-4 first:pl-0 last:pr-0">
      {/* No icon here: the label has a third of the card, and the icons stay with the rows of the plan. */}
      <dt className="text-muted-foreground truncate text-sm">{label}</dt>
      <dd className="mt-1 text-2xl leading-8 font-semibold tracking-tight tabular-nums">{value}</dd>
      <dd className="text-muted-foreground truncate text-xs">{note}</dd>
    </div>
  )
}

/** The builds whose result has been counted up once already: a card opened again shows its figures still. */
const COUNTED = new WeakSet<Client>()

/**
 * What the build gave, as three figures side by side with a line between them: the numbers lead.
 * This is where the client first learns them, so here they count up, one after the other, once.
 */
function Result({ c, n }: { c: Client; n: number }) {
  const [intro] = useState(() => !COUNTED.has(c))
  useEffect(() => void COUNTED.add(c), [c])
  const home = SC[c.sc].home
  return (
    <div className="grid grid-cols-3 divide-x py-3">
      <Figure label="People found" value={<Num value={n} intro={intro} delay={250} />} note="at 50 companies" />
      <Figure
        label="Home match"
        value={<Num value={Math.round((100 * home) / n)} suffix="%" intro={intro} delay={370} />}
        note={num(home) + " people"}
      />
      <Figure label="Tokens used" value={<Num value={n} intro={intro} delay={490} />} note="1 per person found" />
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
  // Where the build is. The squares sort themselves at the end of the matching: still its step.
  const at = c.phase === "chat" ? 0 : au ? 3 : q.find ? 1 : 2
  // The card shows the step the build is on, unless another was clicked; when the build moves on, it follows again.
  const [pick, setPick] = useState<{ at: number; view: number | null }>({ at, view: null })
  if (pick.at !== at) setPick({ at, view: null })
  const view = pick.at === at && pick.view !== null ? pick.view : at
  const side = {
    // Everything is checked once the audience is there.
    step: au ? 4 : at,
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
    return (
      <Side {...side} title="Find people" hint={q.find ? "Searching for the people described in your plan." : "All 50 companies are searched."}>
        {/*
          The companies lead: there are 50 of them, known from the start, so the bar under the figures
          measures them. How many people each one gives is not known before: the people are a running count.
        */}
        <div className="grid grid-cols-3 divide-x py-3">
          <Figure label="Companies" value={String(q.co)} note="of 50 searched" />
          <Figure label="People found" value={num(q.found)} note={q.find ? "so far" : "at 50 companies"} />
          <Figure label="Tokens used" value={num(q.found)} note="1 per person found" />
        </div>
        {/* The search is the first 30% of the build. */}
        <div className="pb-3">
          <Progress value={Math.min(100, (100 * c.prog) / 0.3)} aria-label={findTxt(c.sc, c.prog)} />
        </div>
        <div role="presentation" className="border-t" />
        {/*
          The search as it happens: the company being searched on top, and under it every one already
          searched with what it gave, the latest first. The list has a fixed height and scrolls; it ends
          on half a row, so it is seen that there is more.
        */}
        <ul
          className="quiet-scrollbar -mr-2 flex h-[180px] flex-col overflow-y-auto py-2 pr-2 text-sm"
          aria-label="Companies searched"
          tabIndex={0}
        >
          {Array.from({ length: Math.min(q.co, 49) + 1 }, (_, k) => Math.min(q.co, 49) - k)
            .map((i) => (
              <li key={i} className="row-fade flex h-8 shrink-0 items-center gap-2">
                {i === q.co ? (
                  <IconLoader2 className="text-muted-foreground size-4 shrink-0 animate-spin motion-reduce:animate-none" />
                ) : (
                  <IconCheck className="text-success-solid size-4 shrink-0" />
                )}
                <span className={cn("min-w-0 flex-1 truncate", i === q.co && "text-muted-foreground")}>{COMPANIES[i]}</span>
                <span className="text-muted-foreground shrink-0 tabular-nums">
                  {i === q.co ? "Searching" : foundAt(c.sc, i) + " people"}
                </span>
              </li>
            ))}
        </ul>
      </Side>
    )
  }

  if (view === 2) {
    return (
      <Side
        {...side}
        title="Match homes"
        hint={
          au ? (
            "Everyone is checked. Each square is a person."
          ) : c.sort ? (
            // The last moment of the build: nothing else changes, this line has a light passing over it.
            <span className="text-shimmer" role="status">
              Preparing your audience
            </span>
          ) : (
            "Looking for a home address for each person. Each square is a person."
          )
        }
      >
        <div className="py-2 text-sm">
          <Count value={num(q.done)} unit="people checked" aside={Math.round((100 * q.done) / n) + "% of " + num(n)} />
          {/* The grid: a square takes its colour when its person is checked; at the end they gather in blocks. */}
          <Matching cells={cells} found={q.found} done={q.done} sorted={c.sort} label={matchTxt(c.sc, c.prog)} />
        </div>
      </Side>
    )
  }

  // The last step: what the build gave, in three lines, and the audience itself with the button that opens it.
  const k = au ? counts(au) : { n, home: SC[c.sc].home }
  return (
    <Side {...side} title="Your audience" hint="Built and saved in Audiences.">
      <Result c={c} n={n} />
      {au && (
        <>
          <div role="presentation" className="my-2 border-t" />
          <div className="flex items-center gap-3 py-2">
            <span className="bg-success-subtle text-success-solid flex size-8 shrink-0 items-center justify-center rounded-md">
              <IconCheck className="size-4" stroke={2.5} />
            </span>
            <div className="flex min-w-0 flex-1 flex-col">
              <p className="truncate text-sm font-medium">{au.name}</p>
              <p className="text-muted-foreground truncate text-xs tabular-nums">
                {num(k.n)} people · {num(letters(au))} letters to send
              </p>
            </div>
            <Button size="sm" className="shrink-0" onClick={() => onAct("open")}>
              Open audience
              <IconArrowRight />
            </Button>
          </div>
        </>
      )}
    </Side>
  )
}
