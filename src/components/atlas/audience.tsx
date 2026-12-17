import { IconAlertTriangle, IconArrowDown, IconBuilding, IconCoins, IconUsers, IconArrowLeft, IconArrowUp, IconArrowsSort, IconCheck, IconChevronDown, IconHome, IconSend, IconSearch, IconSparkles2, IconThumbUp, IconX } from "@tabler/icons-react"
import { useEffect, useLayoutEffect, useRef, useState } from "react"

import { Composer, Thread } from "@/components/atlas/chat"
import { Item } from "@/components/atlas/go-card"
import { Num, still } from "@/components/atlas/num"
import { GOOD_MATCH } from "@/components/atlas/plan"
import { Badge } from "@/components/ui/badge"
import { Button, LinkButton } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Empty } from "@/components/ui/empty"
import { Pagination } from "@/components/ui/pagination"
import { Input } from "@/components/ui/input"
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "@/components/ui/menu"
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table"
import { Tabs } from "@/components/ui/tabs"
import { Tooltip } from "@/components/ui/tooltip"
import { EASE_ENTER, MOTION } from "@/lib/motion"
import { ADD, CLIENT_USER, PAGE_SIZE, counts, destOf, denseNote, denseOf, denseTitle, letters, listOf, num, type Audience, type Dest, type Level, type Msg, type Person, type SortKey } from "@/lib/atlas"
import { cn } from "@/lib/utils"

/** Where a person's letter goes. "l": at the office, but the audience mails homes only. */
export function DestBadge({ d }: { d: Dest | "l" }) {
  if (d === "h") return <Badge variant="success">Home</Badge>
  if (d === "o") return <Badge variant="outline">Office</Badge>
  // A badge too, the quiet one: as plain text it started 8px left of the badges above and below it.
  return (
    <Badge variant="secondary" className="text-muted-foreground">
      {d === "l" ? "Left out" : "No letter"}
    </Badge>
  )
}

/** The table's columns, each sorted by its title. */
const COLUMNS: [SortKey, string][] = [
  ["n", "Name"],
  ["t", "Title"],
  ["c", "Company"],
  ["l", "City"],
  ["d", "Letter goes to"],
]

/** How long a person who left the audience takes to fade from the table. */
const OUT_MS = MOTION.base
const NONE: ReadonlySet<string> = new Set()

/**
 * The rows of the table across a change to who is in the audience (asked of Atlas, removed by
 * hand, undone). Who left fades out where they were; then the rows that stay slide to their new
 * place and who is new fades in. Searching, a tab or "Show more" change the rows at once: `sig`
 * says who is in the audience, and only its change is played.
 */
function useEdit(rows: Person[], sig: string, box: React.RefObject<HTMLElement | null>) {
  const [leave, setLeave] = useState<{ rows: Person[]; gone: Set<string> } | null>(null)
  const [fresh, setFresh] = useState(NONE)
  const last = useRef({ rows, sig })
  const tops = useRef(new Map<string, number>())
  const slide = useRef(false)
  const timers = useRef<number[]>([])
  const shown = leave ? leave.rows : rows

  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  // Before the browser paints: the rows as they were are put back for the time it takes to fade.
  useLayoutEffect(() => {
    const was = last.current
    last.current = { rows, sig }
    if (was.sig !== sig && !still()) {
      const now = new Set(rows.map((p) => p.n))
      const before = new Set(was.rows.map((p) => p.n))
      const gone = new Set(was.rows.filter((p) => !now.has(p.n)).map((p) => p.n))
      setFresh(new Set(rows.filter((p) => !before.has(p.n)).map((p) => p.n)))
      timers.current.push(window.setTimeout(() => setFresh(NONE), OUT_MS + 900))
      if (gone.size) {
        setLeave({ rows: was.rows, gone })
        timers.current.push(
          window.setTimeout(() => {
            slide.current = true
            setLeave(null)
          }, OUT_MS)
        )
        return
      }
      slide.current = true
    }
    const els = box.current?.querySelectorAll<HTMLElement>("tbody tr") ?? []
    const next = new Map<string, number>()
    shown.forEach((p, i) => els[i] && next.set(p.n, els[i].offsetTop))
    if (slide.current && !leave) {
      slide.current = false
      // Each row that stays starts from where it was and slides to where it is now.
      shown.forEach((p, i) => {
        const a = tops.current.get(p.n)
        const b = next.get(p.n)
        if (a === undefined || b === undefined || a === b) return
        for (const td of Array.from(els[i].children))
          td.animate([{ transform: "translateY(" + (a - b) + "px)" }, { transform: "none" }], {
            duration: MOTION.slow,
            easing: EASE_ENTER,
          })
      })
    }
    tops.current = next
  })

  const motion = (name: string) => (leave ? (leave.gone.has(name) ? "row-out" : undefined) : fresh.has(name) ? "row-in" : undefined)
  return { rows: shown, motion }
}

/** How long Atlas takes to slide in beside the audience, and out again. */
const PANEL_MS = MOTION.slow

/** True while `on`, and for `ms` after: what is closing stays on the page until it has slid away. */
function useLinger(on: boolean, ms: number) {
  const [kept, setKept] = useState(on)
  useEffect(() => {
    if (on) return setKept(true)
    const id = window.setTimeout(() => setKept(false), ms)
    return () => clearTimeout(id)
  }, [on, ms])
  return on || kept
}

/**
 * A figure in its card: what it counts on top, the number under it, large. The usual big-number
 * card. When the figure changes it counts to its new value; the card itself stays as it is.
 */
function Stat({ value, suffix, label, good }: { value: number; suffix?: string; label: string; good?: string }) {
  return (
    <Card className="min-w-0 gap-1">
      <span className="text-muted-foreground truncate text-sm">{label}</span>
      <span className="flex items-center gap-2 text-2xl leading-8 font-semibold tracking-tight tabular-nums">
        <Num value={value} suffix={suffix} />
        {good && (
          <Badge variant="success" className="tracking-normal">
            <IconThumbUp className="size-3" />
            {good}
          </Badge>
        )}
      </span>
    </Card>
  )
}

/**
 * The go for adding people to an audience that is built, in the chat beside it: the final go of
 * the first build, in the width of the panel. What is searched for, where, where the letters go,
 * and what it costs; the most it can take is on the button.
 */
function AddCard({ a, balance, onAct }: { a: Audience; balance: number; onAct: (action: string) => void }) {
  return (
    <section className="fade-rise bg-card shrink-0 rounded-xl border shadow-sm">
      <header className="border-b px-5 py-4">
        <h3 className="text-base font-medium">Add these people?</h3>
      </header>
      <ul className="flex flex-col gap-3 px-5 py-5">
        <Item icon={<IconUsers />} title={"~" + num(ADD.est) + " people"} note={ADD.who} />
        <Item icon={<IconBuilding />} title="The same 50 companies" note="United States" />
        {a.mode === "home" ? (
          <Item icon={<IconHome />} title="Home address only" note="No letter when the match is not certain" />
        ) : (
          <Item icon={<IconHome />} title="Home address first" note="Office when the match is not certain" />
        )}
        <Item icon={<IconCoins />} title={"~" + num(ADD.est) + " tokens"} note={"1 token per person found · " + num(balance - ADD.est) + " left after"} />
      </ul>
      <div className="flex flex-wrap justify-end gap-2 border-t px-5 py-4">
        <Button variant="outline" onClick={() => onAct("add:no")}>
          Cancel
        </Button>
        <Button data-next="add:go" onClick={() => onAct("add:go")}>Add for up to {num(ADD.lim)} tokens</Button>
      </div>
    </section>
  )
}

/**
 * The audience, in Audiences: its name, where the letters go, the people, and Atlas beside
 * them to change it by chat. Atlas is on the right, where the assistant of the app opens.
 */
export function AudiencePage({
  a,
  history,
  onAct,
  onName,
  onSearch,
  onComp,
  onAttach,
  balance,
  account,
  segAt = -1,
}: {
  a: Audience
  /** Where its home-only segment is among the client's other audiences, once made; -1 before. */
  segAt?: number
  /** The name of the client's account the audience belongs to. */
  account: string
  /** The conversation this audience was built in, shown above what is said about it since. */
  history?: Msg[]
  onAct: (action: string) => void
  onName: (value: string) => void
  onSearch: (value: string) => void
  onComp: (value: string) => void
  onAttach: (name: string) => void
  /** The client's tokens. */
  balance: number
}) {
  const k = counts(a)
  const list = listOf(a)
  const dense = denseOf(a)
  // The table is in pages. After a removal or a filter the page may be past the end: it is the last one then.
  const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE))
  const page = Math.min(a.page, pages)
  const from = (page - 1) * PAGE_SIZE
  const shown = Math.max(0, Math.min(PAGE_SIZE, list.length - from))
  const picks = Object.keys(a.pick).filter((n) => a.pick[n])
  const inList = list.filter((p) => a.pick[p.n]).length
  const allPicked = list.length > 0 && inList === list.length
  const somePicked = inList > 0
  const filtered = !!a.q || a.lvl !== "all"
  // The filter is by what is known for every person, whatever was searched: where the letter goes.
  // Each tab carries its count, so the split between home and office is said once, here.
  // With homes only, the people matched at their office are left out: their tab says so, as their
  // rows do. The counts move to their new value when the audience changes.
  const places: { value: Level; label: string; count: React.ReactNode }[] = [
    { value: "all", label: "All", count: <Num value={k.n} /> },
    { value: "h", label: "Home", count: <Num value={k.home} /> },
    { value: "o", label: a.mode === "home" ? "Left out" : "Office", count: <Num value={k.off} /> },
    { value: "x", label: "No letter", count: <Num value={k.out} /> },
  ]
  // Opened as the build ends, the page fades in, once and whole: its numbers were just counted on
  // the card that led here, so nothing is counted or dealt out again. Opened later, it is simply there.
  const [intro] = useState(a.boot)
  const column = useRef<HTMLDivElement>(null)
  const panel = useLinger(a.chat, PANEL_MS)
  const edit = useEdit(list.slice(from, from + shown), a.view + "/" + a.comm + "/" + Object.keys(a.rm).length + "/" + (a.add?.state === "done"), column)

  return (
    <div data-testid="audience-page" className="flex min-h-0 min-w-0 flex-1 max-[760px]:flex-col max-[760px]:overflow-y-auto">
      <div
        ref={column}
        className={cn(
          "quiet-scrollbar flex min-w-0 flex-1 flex-col gap-5 overflow-x-hidden overflow-y-auto p-10 max-[760px]:overflow-visible max-[760px]:p-4",
          intro && "fade-in"
        )}
      >
        {/*
          Back to the page this one was opened from: a muted link with a left arrow, flush with the
          name's left edge and 8px above it.
        */}
        <div className="-mb-3 flex shrink-0">
          <button
            type="button"
            data-next="page:audiences"
            onClick={() => onAct("page:audiences")}
            className="focus-ring text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 rounded-xs text-sm transition-colors [&_svg]:size-4"
          >
            <IconArrowLeft />
            Back to audiences
          </button>
        </div>

        {/* The name on the left, what can be done with the audience on the right, on the name's line. */}
        <div className="flex shrink-0 flex-col gap-1">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
          <div className="flex min-w-[300px] flex-1 flex-col max-sm:min-w-0">
            <input
              data-field="name"
              aria-label="Audience name"
              aria-invalid={a.err || undefined}
              value={a.name}
              placeholder="Name this audience"
              onChange={(event) => onName(event.target.value)}
              className={cn(
                "-ml-2 w-full truncate rounded-md border border-transparent bg-transparent px-[7px] py-0.5 text-2xl leading-8 font-semibold outline-none",
                "placeholder:text-muted-foreground hover:border-input transition-[border-color,box-shadow,background-color] duration-fast",
                "focus:bg-outline-bg focus:border-ring focus:shadow-[var(--ds-focus-default)]",
                "aria-invalid:border-destructive"
              )}
            />
          </div>
          {/*
            The audience is saved as soon as it is built, so the page says so in a plain line; after a
            change that line's place is taken by an Outline "Save". The next step, a campaign, is a
            button of its own, always the primary one, and keeps its place.
          */}
          <div className="flex shrink-0 items-center gap-2">
            {/*
              Button Group from the library, Outline: the save state and, after one separator, a menu.
              Saved, the first half is a status and does nothing; after a change it is "Save changes".
              Atlas is not beside the audience when the page opens, so the people have the whole
              width: the menu opens it to change the audience by chat, and closes it again.
            */}
            <div className="flex items-center">
              {a.saved ? (
                <span
                  role="status"
                  className="bg-outline-bg text-foreground inset-ring-border inline-flex h-9 items-center gap-1.5 rounded-l-md px-4 text-sm font-medium whitespace-nowrap shadow-xs inset-ring"
                >
                  <IconCheck className="text-success-solid size-4" />
                  Audience saved
                </span>
              ) : (
                <Button data-next="save" variant="outline" className="rounded-r-none" onClick={() => onAct("save")}>
                  Save changes
                </Button>
              )}
              <Menu>
                <MenuTrigger
                  render={<Button variant="outline" data-next="chat" className="-ml-px w-9 rounded-l-none px-0" aria-label="More audience options" />}
                >
                  <IconChevronDown />
                </MenuTrigger>
                <MenuContent align="end" className="w-72">
                  <MenuItem className="items-start gap-3" onClick={() => onAct("chat")}>
                    <span className="text-muted-foreground mt-0.5 flex">
                      <IconSparkles2 />
                    </span>
                    <span className="flex flex-col">
                      <span className="font-medium">{a.chat ? "Close Atlas" : "Edit audience with Atlas"}</span>
                      <span className="text-muted-foreground text-xs">
                        {a.chat ? "Give the audience the whole width again" : "Describe the change and Atlas makes it"}
                      </span>
                    </span>
                  </MenuItem>
                  {/*
                    Under a line, what makes another audience from this one and leaves this one as it is:
                    the people matched to a home, as an audience of their own. It asks first.
                  */}
                  {!a.seg && (
                    <>
                      <MenuSeparator />
                      <MenuItem className="items-start gap-3" onClick={() => onAct("segment")}>
                        <span className="text-muted-foreground mt-0.5 flex">
                          <IconHome />
                        </span>
                        <span className="flex flex-col">
                          <span className="font-medium">Create home-only segment</span>
                          <span className="text-muted-foreground text-xs text-pretty">{num(k.home)} people with a home address. No tokens used.</span>
                        </span>
                      </MenuItem>
                    </>
                  )}
                </MenuContent>
              </Menu>
            </div>
            <Tooltip
              side="bottom"
              content={a.saved ? "Use this audience in a new campaign" : "Save changes and use this audience in a new campaign"}
            >
              <Button data-next="camp" onClick={() => onAct("camp")}>
                <IconSend />
                Create campaign
              </Button>
            </Tooltip>
          </div>
        </div>
        {/* Who made it, for which account, and when: as an audience in Core says it. */}
        <p className="text-muted-foreground text-sm">
          Created by {a.by === "ops" ? "Oppizi" : CLIENT_USER} at {account} · {a.made}
        </p>
        </div>

        {/* Four figures, each said once on the page. They are still when the page opens and move when the audience changes. */}
        {a.seg ? (
          // In a segment everyone is matched to a home: the rate would be 100% and says nothing, so it is not shown.
          <div className="grid shrink-0 grid-cols-3 gap-3 max-sm:grid-cols-1">
            <Stat value={k.n} label="People" />
            <Stat value={a.part?.co ?? 50} label="Companies" />
            <Stat value={letters(a)} label="Letters to send" />
          </div>
        ) : (
          <div className="grid shrink-0 grid-cols-4 gap-3 max-sm:grid-cols-2">
            <Stat value={k.n} label="People" />
            <Stat value={a.part?.co ?? 50} label="Companies" />
            <Stat value={Math.round((100 * k.home) / k.n)} suffix="%" label="Home match rate" good={k.home / k.n >= GOOD_MATCH ? "Good" : undefined} />
            {/* How many letters this audience makes: everyone with an address, as the client answered Atlas. The choice is not made on this page. */}
            <Stat value={letters(a)} label="Letters to send" />
          </div>
        )}

        {/* Some addresses each get very many of the letters: a warning, with the way to them. */}
        {dense.length > 0 && (
          <div className="bg-warning-subtle border-warning-border flex shrink-0 flex-wrap items-center gap-x-3 gap-y-3 rounded-lg border p-4 text-[var(--ds-status-warning-subtle-foreground)]">
            <IconAlertTriangle className="size-5 shrink-0" />
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <p className="text-sm font-medium tabular-nums">{denseTitle(dense)}</p>
              <p className="text-sm text-pretty">{denseNote(dense)}</p>
            </div>
            {/* A ghost button in the alert's own colour: its hover is a tint of that colour, not the grey of the page. */}
            <Button variant="ghost" size="sm" className="text-inherit hover:bg-[color-mix(in_srgb,currentColor_10%,transparent)]" onClick={() => onAct("dense")}>
              {dense.length === 1 ? "Review this address" : "Review these addresses"}
            </Button>
          </div>
        )}

        {/* The people in a card of their own, as the rows of an uploaded file are: its title, its toolbar, its table. */}
        <Card className="shrink-0 gap-6 p-[23px]">
        <h2 className="text-lg leading-7 font-medium">People</h2>
        {picks.length ? (
          <div className="flex min-h-9 flex-wrap items-center gap-2">
            <span className="mr-1 text-sm font-medium">{picks.length} selected</span>
            <Button variant="outline" size="sm" onClick={() => onAct("drop")}>
              Remove from the audience
            </Button>
            <Button variant="ghost" size="sm" onClick={() => onAct("unpick")}>
              Clear
            </Button>
          </div>
        ) : (
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <Input
              type="search"
              aria-label="Search this audience"
              placeholder="Search people or companies"
              value={a.q}
              onChange={(event) => onSearch(event.target.value)}
              leading={<IconSearch />}
              className="w-[260px] max-sm:w-full"
            />
            {/* A segment has one kind of address, so there is nothing to filter by. */}
            {!a.seg && (
              <div className="ml-auto max-sm:ml-0">
                <Tabs aria-label="Where the letter goes" value={a.lvl} onValueChange={(value) => onAct("lvl:" + value)} options={places} />
              </div>
            )}
          </div>
        )}

        {/*
          With "Home" picked, the way to keep those people as an audience of their own: the same dialog
          as the menu's. Once made, the line says so and opens it. Not on a segment, and not when the
          audience already sends to homes only.
        */}
        {a.lvl === "h" && !a.seg && a.mode !== "home" && !picks.length && !(segAt < 0 ? a.tipSeen : a.segSeen) && (
          <div className="bg-info-subtle border-info-border flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2 rounded-lg border px-4 py-3 text-sm text-[var(--ds-status-info-subtle-foreground)]">
            {segAt < 0 ? (
              <>
                <IconHome className="size-4 shrink-0" aria-hidden />
                <p className="min-w-0 flex-1 text-pretty">
                  <span className="font-medium">Only sending to homes?</span> Create a home-only segment with these {num(k.home)} people. No tokens used.
                </p>
                {/* A ghost button in the bar's own blue: its hover is a tint of that blue, not the grey of the page. */}
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-inherit hover:bg-[color-mix(in_srgb,currentColor_10%,transparent)] hover:text-inherit"
                  onClick={() => onAct("segment")}
                >
                  Create segment
                </Button>
              </>
            ) : (
              <>
                <IconCheck className="size-4 shrink-0" aria-hidden />
                <p className="min-w-0 flex-1 font-medium">Home-only segment created</p>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-inherit hover:bg-[color-mix(in_srgb,currentColor_10%,transparent)] hover:text-inherit"
                  onClick={() => onAct("swap:" + segAt)}
                >
                  Open
                </Button>
              </>
            )}
            {/* Either line can be closed for good: the offer, or the word that the segment was made. */}
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Dismiss"
              className="-mr-2 text-inherit hover:bg-[color-mix(in_srgb,currentColor_10%,transparent)] hover:text-inherit"
              onClick={() => onAct(segAt < 0 ? "tipSeen" : "segSeen")}
            >
              <IconX />
            </Button>
          </div>
        )}

        {/* Beside the chat the page can be narrow: the table keeps its width and scrolls sideways. */}
        <Table className="quiet-scrollbar [&>table]:min-w-[640px]">
          <THead>
            <TR>
              <TH className="w-10 pr-0">
                {/* Everyone in the list as it is filtered: a dash when only some are selected. */}
                <Checkbox
                  checked={allPicked}
                  indeterminate={somePicked && !allPicked}
                  disabled={!list.length}
                  onCheckedChange={() => onAct("pickall")}
                  aria-label={allPicked ? "Clear the selection" : "Select everyone in the list"}
                />
              </TH>
              {COLUMNS.map(([by, label]) => {
                const on = a.sort?.by === by
                const Arrow = !on ? IconArrowsSort : a.sort?.desc ? IconArrowDown : IconArrowUp
                return (
                  <TH key={by} ariaSort={on ? (a.sort?.desc ? "descending" : "ascending") : undefined} className={by === "d" ? "w-px" : undefined}>
                    {/* The arrows show on a sorted column, and on the others when pointed at or reached by keyboard. */}
                    <button
                      type="button"
                      onClick={() => onAct("sort:" + by)}
                      className="group focus-ring hover:text-foreground -mx-1 flex cursor-pointer items-center gap-1 rounded-xs px-1 font-medium"
                    >
                      {label}
                      <Arrow className={cn("size-3.5 shrink-0 transition-opacity duration-fast", on ? "opacity-100" : "text-muted-foreground opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100")} />
                    </button>
                  </TH>
                )
              })}
            </TR>
          </THead>
          <TBody>
            {edit.rows.map((p) => {
              const on = !!a.pick[p.n]
              return (
                // A click anywhere on the row ticks it, as its checkbox does: a row has nothing else to click.
                <TR key={p.n} selected={on} className={edit.motion(p.n)} onClick={() => onAct("pick:" + p.n)}>
                  <TD className="w-10 pr-0">
                    <span className="flex" onClick={(event) => event.stopPropagation()}>
                      <Checkbox checked={on} onCheckedChange={() => onAct("pick:" + p.n)} aria-label={"Select " + p.n} />
                    </span>
                  </TD>
                  <TD className="text-foreground font-medium whitespace-nowrap">{p.n}</TD>
                  <TD>{p.t}</TD>
                  <TD className="whitespace-nowrap">{p.c}</TD>
                  <TD className="whitespace-nowrap">{p.l}</TD>
                  <TD>
                    <DestBadge d={a.mode === "home" && destOf(a, p) === "o" ? "l" : destOf(a, p)} />
                  </TD>
                </TR>
              )
            })}
            {!shown && (
              <TR still>
                <TD colSpan={6} className="py-8">
                  {a.q ? (
                    <Empty
                      icon={<IconSearch />}
                      title="No people found"
                      description={<>No one matches “{a.q}”. Check the spelling, or search by company.</>}
                      action={<Button variant="outline" onClick={() => onSearch("")}>Clear search</Button>}
                    />
                  ) : (
                    <Empty
                      icon={<IconUsers />}
                      title="No people here"
                      description="No one in this audience is in this group."
                      action={<Button variant="outline" onClick={() => onAct("lvl:all")}>Show everyone</Button>}
                    />
                  )}
                </TD>
              </TR>
            )}
          </TBody>
        </Table>

        {/* Under the table: which rows are shown on the left, the pages on the right. Nothing, with nobody shown and nothing to undo. */}
        {(!!shown || !!a.undo) && (
        <div className="flex min-h-8 shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-2">
          {/* With nobody shown the table says so: no count here, only the undo if there is one. */}
          <p className="text-muted-foreground text-sm tabular-nums">
            {!!shown && <>Showing {from + 1 + "–" + (from + shown)} of <Num value={filtered ? list.length : k.n} /></>}
            {a.undo && (
              <>
                {!!shown && " · "}
                <LinkButton onClick={() => onAct("undo")}>Undo the last change</LinkButton>
              </>
            )}
          </p>
          {/* Nothing to page through when everyone fits on one page. */}
          {pages > 1 && <Pagination page={page} count={pages} onPage={(p) => onAct("goto:" + p)} />}
        </div>
        )}
        </Card>
      </div>

      {/* Atlas is on the right of the audience, as the assistant of the rest of the app is: the
          thread of the build goes on in it. */}
      {/*
        Opened or closed, the panel does not jump: its place grows from nothing to 440px in 0.35s, the
        panel slides in from the right edge with it, and the audience gives way at the same pace.
      */}
      <div
        className="flex min-h-0 shrink-0 justify-start overflow-hidden transition-[width] duration-slow ease-enter motion-reduce:transition-none max-[1000px]:hidden"
        style={{ width: a.chat ? 440 : 0 }}
      >
      {panel && (
      <aside className="bg-background flex min-h-0 w-[440px] shrink-0 flex-col border-l" inert={!a.chat}>
        {/* The chat's own header: what this panel is, and the way out. The thread scrolls under
            its line, so nothing is cut off in mid-air and the X does not float over the text. */}
        <header className="flex h-14 shrink-0 items-center gap-2 border-b pr-3 pl-6">
          <IconSparkles2 className="text-muted-foreground size-4 shrink-0" />
          <h2 className="min-w-0 flex-1 truncate text-sm font-medium">Edit with Atlas</h2>
          <Tooltip side="bottom" content="Close Atlas">
            <Button variant="ghost" size="icon-sm" aria-label="Close Atlas" onClick={() => onAct("chat")}>
              <IconX />
            </Button>
          </Tooltip>
        </header>
        <div className="flex min-h-0 flex-1 flex-col gap-4 p-6 pt-0">
        <Thread
          // While the page prepares, Atlas says so; its message about the audience comes with the page.
          msgs={history ? [...history, ...a.dock] : a.dock}
          // The search for more people is a step, as those of the first build were.
          think={a.add?.state === "run" ? "Finding people" : a.think}
          className="-mr-2 w-[calc(100%+0.5rem)] pt-5 pr-2"
        >
          {a.add?.state === "ask" && <AddCard a={a} balance={balance} onAct={onAct} />}
        </Thread>
        <Composer
          field="d"
          value={a.comp}
          placeholder="Tell Atlas what to change…"
          file={a.file}
          onRemoveFile={() => onAct("rmfile:d")}
          onAttach={onAttach}
          onChange={onComp}
          onSend={() => onAct("send:d")}
        />
        </div>
      </aside>
      )}
      </div>
    </div>
  )
}
