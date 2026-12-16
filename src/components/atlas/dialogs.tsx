import { IconChevronRight, IconHome, IconListCheck, IconMessageCircle, IconInfoCircle, IconTag, IconUsers } from "@tabler/icons-react"

import { Fragment, useState } from "react"

import { DetailRows } from "@/components/atlas/chat"
import { Limit } from "@/components/atlas/go-card"
import { Mark } from "@/components/atlas/start"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table"
import { cn } from "@/lib/utils"
import { DENSE_MIN, counts, denseOf, denseSplit, denseTitle, num, progOf, raiseRange, segName, tokNow, type State } from "@/lib/atlas"

/** Where an existing Oppizi page would open: a dashed box that says so. */
function Placeholder({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1 rounded-md border border-dashed p-6 text-sm">
      <p className="font-medium">{title}</p>
      <p className="text-muted-foreground">{children}</p>
    </div>
  )
}

/** "Create campaign": the hand-off to the Campaign Builder, which is outside this prototype. */
function CampaignDialog({ st, onAct }: { st: State; onAct: (action: string) => void }) {
  const a = st.au
  const open = st.modal === "camp2" && !!a
  if (!a) return null
  return (
    <Dialog modal="trap-focus" open={open} onOpenChange={(next) => !next && onAct("close")}>
      <DialogContent className="w-[540px]">
        <DialogTitle className="pr-10 text-lg leading-7 font-medium">Create a campaign with this audience</DialogTitle>
        <Placeholder title="Prototype: the Campaign Builder opens here.">
          It is the existing page, with this audience already selected.
        </Placeholder>
        <div className="flex justify-end gap-2">
          <Button variant="outline" data-next="close" onClick={() => onAct("close")}>
            Back to the audience
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

/**
 * Before a home-only segment is made: what it will be, under what name, and that it costs nothing.
 * It is a second audience on the list, so the client is asked once.
 */
function SegmentDialog({ st, onAct }: { st: State; onAct: (action: string) => void }) {
  const a = st.au
  if (!a) return null
  return (
    <Dialog modal="trap-focus" open={st.modal === "segment"} onOpenChange={(next) => !next && onAct("close")}>
      <DialogContent className="w-[480px]">
        <div className="flex flex-col gap-1.5">
          <DialogTitle className="pr-10 text-lg leading-7 font-medium">Create a home-only segment?</DialogTitle>
          <DialogDescription className="text-muted-foreground text-sm text-pretty">
            Only the people matched to a home address, saved as a new audience. No tokens used.
          </DialogDescription>
        </div>
        {/* The dialogs' label-and-value lines, each label after its icon, with more room than the dense ones. */}
        <dl className="flex flex-col text-sm">
          {([
            [<IconTag />, "Name", segName(st)],
            [<IconUsers />, "People", num(counts(a).home) + " of " + num(counts(a).n)],
          ] as const).map(([icon, name, value]) => (
            <div key={name} className="grid grid-cols-[120px_minmax(0,1fr)] gap-4 border-t py-3">
              <dt className="text-muted-foreground flex items-center gap-1.5 [&_svg]:size-3.5">
                {icon}
                {name}
              </dt>
              <dd className="tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => onAct("close")}>
            Cancel
          </Button>
          <Button onClick={() => onAct("segment2")}>Create segment</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

/** A few names, then how many more: a line stays a line however many people it speaks of. */
function someOf(people: { n: string }[]) {
  const first = people.slice(0, 2).map((p) => p.n)
  const more = people.length - first.length
  return more > 0 ? first.join(", ") + " and " + num(more) + " more" : first.join(" and ")
}

/**
 * The addresses that each get very many letters, and one answer for all of them: a limit of
 * letters per address. Each row says how many letters its address gets now and how many with the
 * limit, and can be left out of it; it opens on who stays and who leaves, as a line. The people
 * over the limit leave the audience, which can be undone on the page. "Cancel" and the cross
 * change nothing; "Dismiss alert" makes the page stop saying it.
 */
function DenseDialog({ st, onAct }: { st: State; onAct: (action: string) => void }) {
  const now = st.au ? denseOf(st.au) : []
  // Kept while the dialog closes, after people are removed or the alert dismissed: it would empty as it fades.
  const [last, setLast] = useState(now)
  const same = now.length === last.length && now.every((at, i) => at.c === last[i].c && at.n === last[i].n)
  if (now.length && !same) setLast(now)
  const list = now.length ? now : last
  /** The limit as it is typed. */
  const [text, setText] = useState("50")
  /** The addresses left out of the limit. */
  const [off, setOff] = useState<Record<string, boolean>>({})
  /** The addresses open on their people. */
  const [open, setOpen] = useState<Record<string, boolean>>({})
  if (!list.length) return null
  const cap = Math.round(Number(text))
  const bad = !text.trim() || !Number.isFinite(cap) || cap < 1
  const rows = list.map((at) => ({ at, on: !off[at.c], ...denseSplit(at, bad || off[at.c] ? at.n : cap) }))
  const leaving = rows.flatMap((r) => r.leave)
  const changed = rows.filter((r) => r.leave.length).length
  const allOn = rows.every((r) => r.on)
  const done = (action: string) => {
    onAct(action)
    setText("50")
    setOff({})
    setOpen({})
  }
  return (
    <Dialog modal="trap-focus" open={st.modal === "dense"} onOpenChange={(next) => !next && done("close")}>
      <DialogContent className="w-[640px]">
        <div className="flex flex-col gap-1.5">
          <DialogTitle className="pr-10 text-lg leading-7 font-medium">{denseTitle(list)}</DialogTitle>
          <DialogDescription className="text-muted-foreground text-sm text-pretty">
            {(list.length === 1 ? "This office gets " : "Each of these offices gets ") + num(DENSE_MIN) + " letters or more."}
          </DialogDescription>
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="flex flex-wrap items-center gap-2 text-sm">
            Send at most
            <Input
              type="number"
              inputMode="numeric"
              min={1}
              step={1}
              value={text}
              onChange={(event) => setText(event.target.value)}
              aria-label="Letters per address"
              aria-invalid={bad || undefined}
              className="w-20 tabular-nums"
            />
            letters to each address
          </label>
          {bad && <p className="text-destructive text-xs">Enter a number of 1 or more.</p>}
        </div>
        {/* The audience page's table. The header stays while the rows scroll. */}
        <Table className="quiet-scrollbar max-h-[320px] overflow-y-auto [&_thead]:sticky [&_thead]:top-0 [&_thead]:z-10">
          <THead>
            <TR>
              <TH className="w-10 pr-0">
                <Checkbox
                  checked={allOn}
                  indeterminate={!allOn && rows.some((r) => r.on)}
                  onCheckedChange={() => setOff(allOn ? Object.fromEntries(list.map((at) => [at.c, true])) : {})}
                  aria-label={allOn ? "Leave every address out of the limit" : "Apply the limit to every address"}
                />
              </TH>
              <TH>Company</TH>
              <TH>City</TH>
              <TH className="w-px text-right whitespace-nowrap">Now</TH>
              <TH className="w-px text-right whitespace-nowrap">After</TH>
            </TR>
          </THead>
          <TBody>
            {rows.map(({ at, on, stay, leave }) => {
              const shown = !!open[at.c]
              return (
                <Fragment key={at.c}>
                  {/* The whole row opens the address; the button in it is what the keyboard reaches. */}
                  <TR onClick={() => setOpen({ ...open, [at.c]: !shown })}>
                    <TD className="w-10 pr-0">
                      <span className="flex" onClick={(event) => event.stopPropagation()}>
                        <Checkbox checked={on} onCheckedChange={() => setOff({ ...off, [at.c]: on })} aria-label={"Apply the limit to " + at.c} />
                      </span>
                    </TD>
                    <TD className="whitespace-nowrap">
                      <button type="button" aria-expanded={shown} className="focus-ring text-foreground flex cursor-pointer items-center gap-2 rounded-xs font-medium">
                        <IconChevronRight className={cn("text-muted-foreground size-4 transition-transform duration-fast", shown && "rotate-90")} />
                        {at.c}
                      </button>
                    </TD>
                    <TD className="whitespace-nowrap">{at.l}</TD>
                    <TD className="text-right tabular-nums">{num(at.n)}</TD>
                    <TD className={cn("text-right tabular-nums", leave.length && "text-foreground font-medium")}>{num(stay.length)}</TD>
                  </TR>
                  {shown && (
                    <TR className="bg-muted/50 hover:bg-muted/50!">
                      {/* Under the company's name. Who they are, in a line: never the hundreds of them. */}
                      <TD colSpan={5} className="text-muted-foreground h-auto py-3 pl-[72px] text-xs text-pretty">
                        {leave.length ? (
                          <>
                            <span className="text-foreground">Stays:</span> {someOf(stay)}.<br />
                            <span className="text-foreground">Leaves:</span> {someOf(leave)}.
                          </>
                        ) : (
                          <>
                            <span className="text-foreground">Everyone stays:</span> {someOf(stay)}.
                          </>
                        )}
                      </TD>
                    </TR>
                  )}
                </Fragment>
              )
            })}
          </TBody>
        </Table>
        {!bad && (
          <p className="text-muted-foreground text-sm tabular-nums">
            {leaving.length
              ? num(leaving.length) + (leaving.length > 1 ? " people leave" : " person leaves") + " the audience, from " + changed + (changed > 1 ? " addresses." : " address.")
              : "Nobody leaves the audience."}
          </p>
        )}
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
          <Button variant="ghost" onClick={() => done("dense3")}>
            Dismiss alert
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => done("close")}>
              Cancel
            </Button>
            <Button disabled={!leaving.length} onClick={() => done("dense2:" + leaving.map((p) => p.n).join("\n"))}>
              Apply limit
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

/**
 * Before a build is stopped: what stopping keeps and what it costs. The search waits while the
 * question is open, so the figures hold; "Keep building" lets it go on.
 */
function StopDialog({ st, onAct }: { st: State; onAct: (action: string) => void }) {
  const c = st.c
  const q = progOf(c.sc, c.prog)
  return (
    <Dialog modal="trap-focus" open={st.modal === "stop"} onOpenChange={(next) => !next && onAct("close")}>
      <DialogContent className="w-[480px]" showClose={false}>
        <div className="flex flex-col gap-1.5">
          <DialogTitle className="text-lg leading-7 font-medium">Stop building this audience?</DialogTitle>
          <DialogDescription className="text-muted-foreground text-sm text-pretty">
            {q.found
              ? "Atlas stops looking for more people, matches addresses for the ones found so far, and they become your audience."
              : "Nobody is found yet, so nothing is built."}
          </DialogDescription>
        </div>
        <DetailRows
          rows={[
            ["People found", <span className="tabular-nums">{num(q.found)}</span>],
            ["Companies searched", <span className="tabular-nums">{q.co} of 50</span>],
            ["Tokens used", c.free ? "None: your first audience is free" : <span className="tabular-nums">{num(q.found)}</span>],
          ]}
        />
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => onAct("close")}>
            Keep building
          </Button>
          <Button data-next="stop2" variant="destructive" onClick={() => onAct("stop2")}>Stop build</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

/** On a build paused at its limit: tokens added to the limit, and the search goes on. */
function LimitDialog({ st, onAct }: { st: State; onAct: (action: string) => void }) {
  const open = st.modal === "limit"
  return (
    <Dialog modal="trap-focus" open={open} onOpenChange={(next) => !next && onAct("close")}>
      <DialogContent className="w-[480px]" showClose={false}>
        {open && <LimitForm st={st} onAct={onAct} />}
      </DialogContent>
    </Dialog>
  )
}

function LimitForm({ st, onAct }: { st: State; onAct: (action: string) => void }) {
  const c = st.c
  const q = progOf(c.sc, c.prog)
  const r = raiseRange(c)
  // What is used cannot change, so the client picks how much more: the limit is that, over what is used.
  const most = Math.max(0, r.max - q.found)
  const [add, setAdd] = useState(Math.min(most, r.def - q.found))
  return (
    <>
      <div className="flex flex-col gap-1.5">
        <DialogTitle className="text-lg leading-7 font-medium">Add to the spending limit</DialogTitle>
        <DialogDescription className="text-muted-foreground text-sm text-pretty">
          The search used all {num(q.found)} tokens of the limit you set. {50 - q.co} of your 50 companies have not been searched yet.
        </DialogDescription>
      </div>
      <div className="flex flex-col gap-3 rounded-lg border p-4">
        <Limit label="Add" value={add} min={0} max={most} onChange={setAdd} />
        {/* Under a rule, the sum the range makes: what is used, what is added, and the limit they make. A line that names tokens gives only the figure. Each is named at the left with its figure at the right. */}
        <dl className="flex flex-col gap-1.5 border-t pt-3 text-sm">
          {[
            ["Tokens used", num(q.found)],
            ["Tokens added", "+" + num(add)],
            ["New limit", num(q.found + add) + " tokens"],
          ].map(([name, n]) => (
            <div key={name} className="flex items-baseline justify-between gap-3">
              <dt className="text-muted-foreground">{name}</dt>
              <dd className={cn("font-medium tabular-nums", name === "Tokens added" && "text-success-solid")}>{n}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={() => onAct("close")}>
          Cancel
        </Button>
        <Button disabled={add === 0} onClick={() => onAct("lim:" + (q.found + add))}>
          Add {num(add)} tokens
        </Button>
      </div>
    </>
  )
}

const OFFER = ["Your", "first", "audience", "is", "free."]

/** What Atlas B2B does, in three lines: said once, with the offer. */
const FEATURES: [React.ReactNode, string, string][] = [
  [<IconMessageCircle />, "Describe who you want to reach", "In your own words, or with a list of your target accounts."],
  [<IconHome />, "Letters that reach people at home", "Atlas matches each person to a home address, or their office."],
  [<IconListCheck />, "Review the plan before it runs", "See who Atlas will look for, then build the audience."],
]

/**
 * The welcome to Atlas B2B for a client whose first audience is free. It opens once, over the
 * start screen: the mark over a glow, the offer word by word, then what Atlas does and the
 * button that leaves it for the field, together. Closed any way, it does not come back.
 */
function FreeDialog({ st, onAct }: { st: State; onAct: (action: string) => void }) {
  const c = st.c
  // Asked for from another page, it opens there (`modal`); reached straight on Atlas, it opens over the start screen.
  const asked = st.modal === "free"
  const open = asked || (c.free && !c.freeSeen && c.page === "atlas" && c.phase === "chat" && !c.msgs.length && !st.modal)
  return (
    <Dialog modal="trap-focus" open={open} onOpenChange={(next) => !next && onAct(asked ? "close" : "freeSeen")}>
      <DialogContent className="w-[480px] overflow-hidden">
        <div className="relative flex flex-col items-center pt-4 text-center">
          <span className="free-glow" aria-hidden="true" />
          <div className="relative">
            <Mark />
          </div>
          <DialogTitle className="relative mt-5 text-[28px] leading-9 font-semibold tracking-tight text-balance" aria-label={OFFER.join(" ")}>
            {OFFER.map((word, i) => (
              <span key={i} aria-hidden="true" className={"free-word" + (word === "free." ? " text-primary" : "")} style={{ animationDelay: 400 + i * 140 + "ms" }}>
                {word}{" "}
              </span>
            ))}
          </DialogTitle>
          <DialogDescription className="text-muted-foreground free-rise relative mx-auto mt-2 max-w-[360px] text-sm text-pretty" style={{ animationDelay: "1500ms" }}>
            Build it with Atlas, no tokens required.
          </DialogDescription>
        </div>
        {/* The three and the button come in together, as one block: same rise, same moment. */}
        <ul className="free-rise flex flex-col gap-4" style={{ animationDelay: "2200ms" }}>
          {FEATURES.map(([icon, title, text]) => (
            <li key={title} className="flex items-start gap-3">
              <span className="bg-brand-subtle text-brand-solid flex size-8 shrink-0 items-center justify-center rounded-md [&_svg]:size-4">{icon}</span>
              <span className="flex min-w-0 flex-col">
                <span className="text-sm font-medium">{title}</span>
                <span className="text-muted-foreground text-sm text-pretty">{text}</span>
              </span>
            </li>
          ))}
        </ul>
        <Button data-next="freeGo" className="free-rise w-full" style={{ animationDelay: "2200ms" }} onClick={() => onAct("freeGo")}>
          Build my first audience
        </Button>
        <p className="free-rise text-muted-foreground -mt-2 flex items-center justify-center gap-1.5 text-xs [&_svg]:size-3.5" style={{ animationDelay: "2200ms" }}>
          <IconInfoCircle aria-hidden />
          A limit of 6,000 tokens applies.
        </p>
      </DialogContent>
    </Dialog>
  )
}

/** The token balance. Buying is an example: packs and prices are not decided. */
function TokensDialog({ st, onAct }: { st: State; onAct: (action: string) => void }) {
  return (
    <Dialog modal="trap-focus" open={st.modal === "tokens"} onOpenChange={(next) => !next && onAct("close")}>
      <DialogContent className="w-[540px]">
        <div className="flex flex-col gap-1.5">
          <DialogTitle className="pr-10 text-lg leading-7 font-medium">Oppizi tokens</DialogTitle>
          <DialogDescription className="text-muted-foreground text-sm">
            Your balance: {num(tokNow(st.c))} tokens. The same tokens pay for Atlas B2B searches and for the AI
            Designer.
          </DialogDescription>
        </div>
        <Placeholder title="Prototype: the Oppizi token page opens here.">
          Packs and prices are not decided yet.
        </Placeholder>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => onAct("close")}>
            Close
          </Button>
          <Button data-next="bought" onClick={() => onAct("bought")}>Add 5,000 tokens (example)</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export function Dialogs(props: { st: State; onAct: (action: string) => void }) {
  return (
    <>
      <CampaignDialog {...props} />
      <TokensDialog {...props} />
      <SegmentDialog {...props} />
      <FreeDialog {...props} />
      <StopDialog {...props} />
      <LimitDialog {...props} />
      <DenseDialog {...props} />
    </>
  )
}
