import { useEffect, useState } from "react"
import { IconAlertTriangle, IconArrowUpRight, IconBuilding, IconCalculator, IconCheck, IconChevronRight, IconCoins, IconDotsVertical, IconDownload, IconEye, IconEyeOff, IconFlag, IconGauge, IconHome, IconMailOff, IconPencil, IconPlayerPause, IconPlayerPlay, IconReceipt2, IconSearch, IconSend, IconTrash, IconUserCheck, IconUsers, IconX } from "@tabler/icons-react"

import { DestBadge } from "@/components/atlas/audience"
import { DetailRows } from "@/components/atlas/chat"
import { Item } from "@/components/atlas/go-card"
import { CardTitle, Crumbs, Fact, Page, PageTabs, Status } from "@/components/ops/parts"
import { Alert } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button, LinkButton } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Combobox } from "@/components/ui/combobox"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "@/components/ui/menu"
import { Pagination } from "@/components/ui/pagination"
import { Progress } from "@/components/ui/progress"
import { Tooltip } from "@/components/ui/tooltip"
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table"
import { ACC, num } from "@/lib/atlas"
import { cn } from "@/lib/utils"
import { CLIENTS, DET, candidates, STEPS, checkedOf, cosOf, openOf, sampleOf, figures, logsOf, money, peopleOf, scaleOf, sourceOf, spend, statusOf, totalSpend, type OpsState, type OpsTab, type Run } from "@/lib/ops"

const PAGE_SIZE = 10

/** "Showing 1–10 of 60", and the pages when there is more than one. */
function Foot({ from, shown, total, page, pages, onPage }: { from: number; shown: number; total: number; page: number; pages: number; onPage: (page: number) => void }) {
  return (
    <div className="flex min-h-8 flex-wrap items-center justify-between gap-x-4 gap-y-2">
      <p className="text-muted-foreground text-sm tabular-nums">
        Showing {shown ? num(from + 1) + "–" + num(from + shown) : 0} of {num(total)}
      </p>
      {pages > 1 && <Pagination page={page} count={pages} onPage={onPage} />}
    </div>
  )
}

/** A filter as chips: one is on at a time, and each says how many rows it keeps. */
function Chips({ value, onValueChange, options, "aria-label": ariaLabel }: { value: string; onValueChange: (value: string) => void; options: { value: string; label: string; count: number }[]; "aria-label": string }) {
  return (
    <div role="group" aria-label={ariaLabel} className="flex flex-wrap gap-1.5">
      {options.map((option) => {
        const on = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={on}
            onClick={() => onValueChange(option.value)}
            className={cn(
              "focus-ring flex h-8 items-center gap-1.5 rounded-full border px-3 text-sm font-medium whitespace-nowrap transition-colors",
              on ? "bg-brand-subtle text-brand-solid border-transparent" : "bg-outline-bg text-foreground hover:bg-accent"
            )}
          >
            {option.label}
            <span className={cn("font-normal tabular-nums", !on && "text-muted-foreground")}>{num(option.count)}</span>
          </button>
        )
      })}
    </div>
  )
}

/** A link written like the others of a table, that opens something outside the row. */
function Open({ children, onClick, next }: { children: React.ReactNode; onClick: () => void; next?: string }) {
  return (
    <LinkButton data-next={next} onClick={onClick} className="inline-flex items-center gap-0.5 whitespace-nowrap">
      {children}
      <IconArrowUpRight className="size-3.5" aria-hidden />
    </LinkButton>
  )
}

/** The people checked so far, each with how sure the home address is and what the person cost. */
function People({ r, onAct, onSearch }: { r: Run; onAct: (action: string) => void; onSearch: (value: string) => void }) {
  const all = checkedOf(r)
  const list = peopleOf(r)
  const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE))
  const page = Math.min(r.pg, pages)
  const from = (page - 1) * PAGE_SIZE
  const shown = list.slice(from, from + PAGE_SIZE)
  const flagged = Object.values(r.flags).filter(Boolean).length
  // The counts are those of the whole audience, as in the summary: the rows are a sample of it.
  const f = figures(r)
  const counts = { all: f.checked, h: f.home, o: f.office, x: f.out, f: flagged }
  return (
    <Card className="shrink-0 gap-4 p-[23px]">
      <CardTitle title="People" count={num(counts.all)}>
        {/* Once it is built, as in the menu of the page: while it builds the list is not whole. */}
        {r.prog >= 1 && (
          <Button variant="outline" size="sm" onClick={() => onAct("dlp")}>
            <IconDownload />
            Download people
          </Button>
        )}
      </CardTitle>
      <div className="flex flex-wrap items-center gap-2">
        <Input type="search" aria-label="Search people" placeholder="Search a person or a company" value={r.q} onChange={(event) => onSearch(event.target.value)} leading={<IconSearch />} className="min-w-[220px] flex-1" />
      </div>
      <Chips
        aria-label="Letter goes to"
        value={r.dest}
        onValueChange={(value) => onAct("dest:" + value)}
        options={[
          { value: "all", label: "All", count: counts.all },
          { value: "h", label: "Home", count: counts.h },
          { value: "o", label: "Office", count: counts.o },
          { value: "x", label: "No letter", count: counts.x },
          { value: "f", label: "Flagged", count: counts.f },
        ]}
      />
      <Table className="quiet-scrollbar [&>table]:min-w-[820px]">
        <THead>
          <TR>
            <TH>Name</TH>
            <TH>Company</TH>
            <TH>Proof</TH>
            <TH>Epsilon link</TH>
            <TH>Letter goes to</TH>
            <TH>Cost</TH>
            <TH className="w-10" />
          </TR>
        </THead>
        <TBody>
          {shown.map((p) => {
            const d = DET[p.n]
            return (
              <TR key={p.n} selected={p.n === r.sel} onClick={() => onAct("sel:" + p.n)}>
                <TD className="whitespace-nowrap">
                  <span className="flex items-center gap-2">
                    <button type="button" data-next={"sel:" + p.n} className="focus-ring text-foreground rounded-xs text-left font-medium" onClick={(event) => (event.stopPropagation(), onAct("sel:" + p.n))}>
                      {p.n}
                    </button>
                    {r.flags[p.n] && (
                      <Badge variant="warning">
                        <IconFlag className="size-3" />
                        Flagged
                      </Badge>
                    )}
                  </span>
                </TD>
                <TD className="whitespace-nowrap">{p.c}</TD>
                <TD className="whitespace-nowrap">{d.proof}</TD>
                <TD className="whitespace-nowrap">{d.link}</TD>
                <TD>
                  <DestBadge d={p.d} />
                </TD>
                <TD className="text-muted-foreground whitespace-nowrap tabular-nums">{d.cost}</TD>
                <TD className="text-muted-foreground">
                  <IconChevronRight className="size-4" aria-hidden />
                </TD>
              </TR>
            )
          })}
          {!shown.length && (
            <TR>
              <TD colSpan={7}>{all.length ? "Nobody here." : "Nobody is checked yet."}</TD>
            </TR>
          )}
        </TBody>
      </Table>
      <Foot from={from} shown={shown.length} total={r.q.trim() ? list.length : counts[r.dest]} page={page} pages={pages} onPage={(next) => onAct("pg:" + next)} />
      {/* What the two columns mean, for whoever reads them for the first time. */}
      <p className="text-muted-foreground text-xs text-pretty">
        Proof: independent sources that confirm the home record is this person. Exact: an email, a phone or an address of that record leads to one row of the Epsilon file, so the letter goes home. Any other link is not sure enough, so the letter goes to the office.
      </p>
    </Card>
  )
}

/** Every call made so far, the newest first: when, to which source, about whom, what it answered and what it cost. */
function Log({ r, onAct }: { r: Run; onAct: (action: string) => void }) {
  const all = logsOf(r)
  const list = all.filter((l) => r.filt === "All" || l.step.startsWith(r.filt)).reverse()
  const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE))
  const page = Math.min(r.logPg, pages)
  const from = (page - 1) * PAGE_SIZE
  const shown = list.slice(from, from + PAGE_SIZE)
  // As for the people: the calls counted are those of the whole audience.
  const whole = (n: number) => Math.round(n * scaleOf(r))
  return (
    <Card className="shrink-0 gap-4 p-[23px]">
      <CardTitle title="Log" count={num(whole(all.length))}>
        <Button variant="outline" size="sm" onClick={() => onAct("dl")}>
          <IconDownload />
          Download log
        </Button>
      </CardTitle>
      <div className="flex flex-wrap items-center gap-2">
        <Chips aria-label="Step" value={r.filt} onValueChange={(value) => onAct("filt:" + value)} options={STEPS.map((step) => ({ value: step, label: step, count: whole(step === "All" ? all.length : all.filter((l) => l.step.startsWith(step)).length) }))} />
      </div>
      <Table className="quiet-scrollbar [&>table]:min-w-[900px]">
        <THead>
          <TR>
            <TH>Time</TH>
            <TH>Step</TH>
            <TH>Source</TH>
            <TH>Company or person</TH>
            <TH>Value found</TH>
            <TH className="text-right">Cost</TH>
            <TH className="w-16" />
          </TR>
        </THead>
        <TBody>
          {shown.map((l, i) => (
            <TR key={l.t + l.who + l.step + i} className={l.bad ? "bg-destructive-subtle" : undefined}>
              <TD className="text-muted-foreground font-mono text-xs whitespace-nowrap">{l.t}</TD>
              <TD className="whitespace-nowrap">{l.step}</TD>
              <TD className="whitespace-nowrap">{l.src}</TD>
              <TD className="whitespace-nowrap">
                {l.step === "Find" ? (
                  <span className="text-foreground font-medium">{l.who}</span>
                ) : (
                  <LinkButton onClick={() => onAct("sel:" + l.who)}>{l.who}</LinkButton>
                )}
              </TD>
              <TD className="min-w-[260px]">{l.txt}</TD>
              <TD className="text-muted-foreground text-right whitespace-nowrap tabular-nums">{l.cost}</TD>
              <TD>{l.k !== undefined && <Open onClick={() => onAct("src:" + l.who + "|" + l.k)}>Open</Open>}</TD>
            </TR>
          ))}
          {!shown.length && (
            <TR>
              <TD colSpan={7}>Nothing logged for this step yet.</TD>
            </TR>
          )}
        </TBody>
      </Table>
      <Foot from={from} shown={shown.length} total={whole(list.length)} page={page} pages={pages} onPage={(next) => onAct("logpg:" + next)} />
    </Card>
  )
}

/** Everything found on one person, beside the page: why the letter goes where it goes, then each source in the order it was read. */
function Evidence({ r, onAct }: { r: Run; onAct: (action: string) => void }) {
  const p = sampleOf(r).find((x) => x.n === r.sel)
  if (!p) return null
  const d = DET[p.n]
  return (
    <aside aria-label={"Evidence for " + p.n} className="bg-card quiet-scrollbar flex w-[420px] shrink-0 flex-col gap-5 overflow-y-auto border-l p-6 max-[1100px]:absolute max-[1100px]:inset-y-0 max-[1100px]:right-0 max-[1100px]:z-10 max-[1100px]:max-w-full max-[1100px]:shadow-lg">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <h2 className="text-lg leading-7 font-medium">{p.n}</h2>
          <p className="text-muted-foreground text-sm">
            {p.t} · {p.c} · {p.l}
          </p>
        </div>
        <Button variant="ghost" size="icon-sm" aria-label="Close" onClick={() => onAct("sel:")}>
          <IconX />
        </Button>
      </div>

      <div className="bg-muted flex flex-col gap-2 rounded-lg p-4">
        <div className="flex items-center gap-2">
          <DestBadge d={p.d} />
          {r.flags[p.n] && (
            <Badge variant="warning">
              <IconFlag className="size-3" />
              Flagged
            </Badge>
          )}
        </div>
        <p className="text-sm text-pretty">{d.why}</p>
      </div>

      <ol className="flex flex-col">
        {d.tl.map((call, k) => (
          <li key={k} className="grid grid-cols-[64px_minmax(0,1fr)] gap-3 border-t py-3 text-sm first:border-t-0 first:pt-0">
            <span className="text-muted-foreground pt-0.5 font-mono text-xs">{call.t}</span>
            <div className="flex min-w-0 flex-col items-start gap-1">
              <p className="flex flex-wrap items-baseline gap-x-2">
                <span className="font-medium">{call.src}</span>
                {call.cost && <span className="text-muted-foreground text-xs tabular-nums">{call.cost}</span>}
              </p>
              <p className="text-muted-foreground text-pretty">{call.txt}</p>
              <Open next={k === 1 ? "src:" + p.n + "|1" : undefined} onClick={() => onAct("src:" + p.n + "|" + k)}>
                See what it said
              </Open>
            </div>
          </li>
        ))}
      </ol>

      <DetailRows
        rows={[
          ["Epsilon link", d.link + (d.row ? " · " + d.row : "")],
          ["Cost", d.cost],
        ]}
      />

      <div className="flex flex-wrap gap-2">
        <Button variant="outline" size="sm" onClick={() => onAct("flag")}>
          <IconFlag />
          {r.flags[p.n] ? "Remove the flag" : "Flag for a manual check"}
        </Button>
        <Button variant="outline" size="sm" onClick={() => onAct("dl")}>
          <IconDownload />
          Download log
        </Button>
      </div>
    </aside>
  )
}

/**
 * An audience built for a team, from the moment its build starts: what it is and what it has
 * cost, then its people and its log in two tabs. While it builds the log is the open tab and the
 * figures move; once built, the people are. A person opens beside the page, on their evidence.
 */
export function OpsAudience({ st, onAct, onSearch }: { st: OpsState; onAct: (action: string) => void; onSearch: (value: string) => void }) {
  const r = openOf(st)
  if (!r) return null
  const f = figures(r)
  // Whose it is: nobody's until it is delivered.
  const team = r.team === null ? null : ACC[r.team].n
  const more = r.sent.length - 1
  const built = r.prog >= 1
  const status = statusOf(r)
  return (
    <div data-testid="ops-audience-page" className="relative flex min-h-0 min-w-0 flex-1">
      <Page>
        <Crumbs items={[["Atlas B2B", () => onAct("list")], [r.name]]} />
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-3">
          <div className="flex min-w-0 flex-col gap-1">
            <h1 className="flex flex-wrap items-center gap-3 text-2xl leading-8 font-semibold">
              {r.name}
              <Status status={status} />
            </h1>
            <p className="text-muted-foreground text-sm">Created by {r.by ?? "Alec Admin"}{r.self && team ? " at " + team : ""} · {r.date ?? "Today"}, {r.hour ?? "6:41 PM"}</p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {!built && !r.ask && (
              <Button variant="outline" data-next="pause" onClick={() => onAct("pause")}>
                {r.paused ? <IconPlayerPlay /> : <IconPlayerPause />}
                {r.paused ? "Resume" : "Pause"}
              </Button>
            )}
            {built && !r.delivered && !r.self && (
              <Button data-next="deliver" onClick={() => onAct("deliver")}>
                <IconSend />
                Deliver to a client
              </Button>
            )}
            {/* Once delivered, who has it is said where the button was: most audiences go to one client only. */}
            {r.delivered && (
              <Button variant="outline" disabled>
                <IconCheck />
                Delivered to {team}
                {more > 0 && " and " + more + " more"}
              </Button>
            )}
            <Menu>
              <Tooltip content="More actions">
                <MenuTrigger render={<Button variant="outline" className="w-9 px-0" aria-label="More actions" />}>
                  <IconDotsVertical />
                </MenuTrigger>
              </Tooltip>
              <MenuContent>
                {r.delivered && (
                  <>
                    <MenuItem onClick={() => onAct("deliver")}>
                      <IconSend />
                      Deliver to another client
                    </MenuItem>
                    <MenuSeparator />
                  </>
                )}
                {/* One a client built is theirs: Oppizi reads it, and does not rename or delete it. */}
                {!r.self && (
                  <MenuItem onClick={() => onAct("rename")}>
                    <IconPencil />
                    Rename
                  </MenuItem>
                )}
                {built && (
                  <MenuItem onClick={() => onAct("dlp")}>
                    <IconUsers />
                    Download people
                  </MenuItem>
                )}
                <MenuItem onClick={() => onAct("dl")}>
                  <IconDownload />
                  Download log
                </MenuItem>
                {!r.delivered && !r.self && (
                  <>
                    <MenuSeparator />
                    <MenuItem variant="destructive" onClick={() => onAct("delete")}>
                      <IconTrash />
                      Delete audience
                    </MenuItem>
                  </>
                )}
              </MenuContent>
            </Menu>
          </div>
        </div>

        <Card className="shrink-0 gap-4 p-[23px]">
          <CardTitle title={built ? "Summary" : "Build progress"} />
          {/* The cap is reached: the run waits, and says what finishing it would cost. It is in the card of the figures it is about. */}
          {r.ask && (
            <Alert
              title={"Budget cap reached: " + money(spend(r)) + " spent"}
              actions={
                <>
                  <Button variant="ghost" className="hover:bg-warning-border/60 aria-expanded:bg-warning-border/60" onClick={() => onAct("capno")}>
                    Keep it paused
                  </Button>
                  <Button data-next="capgo" onClick={() => onAct("capgo")}>
                    Finish the run
                  </Button>
                </>
              }
            >
              {num(f.n - f.checked)} people are left to check, for about ${Math.max(1, Math.round(totalSpend(r) - spend(r)))} more.
            </Alert>
          )}

          {!built && <Progress value={100 * r.prog} aria-label="Build progress" />}
          <dl className="grid grid-cols-5 gap-x-6 gap-y-5 max-[1100px]:grid-cols-2">
            <Fact icon={<IconSearch />} label="Companies searched">
              {f.co} of {cosOf(r)}
            </Fact>
            <Fact icon={<IconUsers />} label="People found">{num(f.found)}</Fact>
            <Fact icon={<IconUserCheck />} label="People checked">
              {num(f.checked)} of {num(f.n)}
            </Fact>
            <Fact icon={<IconHome />} label="Letter at home">
              {num(f.home)}
              {f.rate !== null && <span className="text-muted-foreground font-normal"> · {f.rate}%</span>}
            </Fact>
            <Fact icon={<IconBuilding />} label="Letter at the office">
              {num(f.office)}
              {f.rate !== null && <span className="text-muted-foreground font-normal"> · {Math.round((100 * f.office) / f.of)}%</span>}
            </Fact>
            <Fact icon={<IconMailOff />} label="No letter">
              {num(f.out)}
              {f.rate !== null && <span className="text-muted-foreground font-normal"> · {Math.round((100 * f.out) / f.of)}%</span>}
            </Fact>
            <Fact icon={<IconReceipt2 />} label="Provider spend">{money(f.spend)}</Fact>
            <Fact icon={<IconCalculator />} label="Cost per home match">{money((f.perHome ?? 0) / 100)}</Fact>
            {!r.self && (
              <Fact icon={<IconGauge />} label="Budget cap">{"$" + r.cap}</Fact>
            )}
          </dl>
        </Card>

        <PageTabs<OpsTab>
          aria-label="Audience"
          value={r.tab}
          onValueChange={(value) => onAct("tab:" + value)}
          options={[
            { value: "log", label: "Log", count: num(Math.round(logsOf(r).length * scaleOf(r))) },
            { value: "people", label: "People", count: num(f.checked) },
          ]}
        />
        {r.tab === "people" ? <People r={r} onAct={onAct} onSearch={onSearch} /> : <Log r={r} onAct={onAct} />}
        <p className="text-muted-foreground -mt-2 text-xs">The people and calls of 60 of the audience are shown, as an example.</p>
      </Page>
      <Evidence r={r} onAct={onAct} />
    </div>
  )
}

/** The dialogs of an audience: one answer of one source, as it was read, the delivery, renaming and deleting. */
export function OpsDialogs({ st, onAct }: { st: OpsState; onAct: (action: string) => void }) {
  const r = openOf(st)
  const src = st.modal && typeof st.modal === "object" ? sourceOf(...st.modal.src) : null
  const f = r && figures(r)
  // The client the audience would go to, and whether its balance covers it.
  const who = st.pre === null ? null : (ACC[st.pre] ?? null)
  const short = !!who && !!f && who.tok < f.n
  // Or the organization outside Atlas B2B it would go to.
  const org = st.pre === null ? (candidates().find((x) => x.n === st.preOrg) ?? null) : null
  const to = who ?? org
  return (
    <>
      <Dialog modal="trap-focus" open={!!src} onOpenChange={(next) => !next && onAct("close")}>
        <DialogContent className="w-[520px]">
          {src && (
            <>
              <div className="flex flex-col gap-1.5">
                <DialogTitle className="pr-10 text-lg leading-7 font-medium">{src.call.src}</DialogTitle>
                <DialogDescription className="text-muted-foreground text-sm">
                  {src.person.n} · read at {src.call.t}
                  {src.call.cost ? " · " + src.call.cost : ""}
                </DialogDescription>
              </div>
              <DetailRows rows={src.rows} />
              <p className="text-muted-foreground text-xs">The full answer is kept with its date and its cost.</p>
              <div className="flex justify-end gap-2">
                {src.call.step !== "Epsilon" && (
                  <Button variant="outline" onClick={() => onAct("page0")}>
                    Open the page
                    <IconArrowUpRight />
                  </Button>
                )}
                <Button data-next="close" onClick={() => onAct("close")}>
                  Close
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <Dialog modal="trap-focus" open={st.modal === "deliver" && !!r} onOpenChange={(next) => !next && onAct("close")}>
        <DialogContent className="w-[520px]">
          {r && f && (
            <>
              <div className="flex flex-col gap-1.5">
                <DialogTitle className="pr-10 text-lg leading-7 font-medium">Deliver this audience</DialogTitle>
                <DialogDescription className="text-muted-foreground text-sm text-pretty">
                  {org ? "It appears in the client's audiences." : "Delivering charges the client " + num(f.n) + " tokens, 1 per person found. It then appears in their audiences."}
                </DialogDescription>
              </div>
              <div className="flex flex-col gap-2">
                <label htmlFor="deliver-name" className="text-sm font-medium">
                  Audience name
                </label>
                <Input id="deliver-name" value={r.name} onChange={(event) => onAct("name:" + event.target.value)} />
              </div>
              <div className="flex flex-col gap-2">
                <p className="text-sm font-medium">Client</p>
                <Combobox
                  aria-label="Client"
                  placeholder="Search a client by name or ID"
                  empty="No client found."
                  value={org ? "org:" + org.n : st.pre === null ? null : String(st.pre)}
                  onValueChange={(key) => onAct(key.startsWith("org:") ? "preOrg:" + key.slice(4) : "pre:" + key)}
                  // Every client of Core: those of Atlas B2B first, with their balance, then the others.
                  options={[
                    ...ACC.map((a, i) => ({ a, i }))
                      .filter(({ a, i }) => !a.own && !r.sent.includes(i))
                      .map(({ a, i }) => ({ value: String(i), label: a.n, sub: CLIENTS[i].id + " · " + CLIENTS[i].team, side: num(a.tok) + " tokens" })),
                    ...candidates().map((x) => ({ value: "org:" + x.n, label: x.n, sub: x.id, side: "Not in Atlas B2B" })),
                  ]}
                />
                {org && (
                  <span className="text-warning-solid flex items-start gap-1.5 text-xs [&_svg]:mt-px [&_svg]:size-3.5 [&_svg]:shrink-0">
                    <IconAlertTriangle aria-hidden />
                    Atlas B2B is not enabled for {org.n}.
                  </span>
                )}
              </div>
              {/* What delivering costs the client, said as a charge: the amount, and what it does to their balance. */}
              {!org && (
                <div className={cn("flex flex-col rounded-lg border text-sm tabular-nums", short && "border-destructive")}>
                  <div className="flex items-center justify-between gap-3 px-3 py-2.5">
                    <span className="flex items-center gap-2 font-medium [&_svg]:size-4">
                      <IconCoins aria-hidden className="text-muted-foreground" />
                      {who && st.pre !== null ? "Charge to " + who.n : "Charge to the client"}
                    </span>
                    <span className="font-medium">{num(f.n)} tokens</span>
                  </div>
                  {who && st.pre !== null && (
                    <>
                      <div className="text-muted-foreground flex items-center justify-between gap-3 border-t px-3 py-2">
                        <span>Balance now</span>
                        <span>{num(who.tok)} tokens</span>
                      </div>
                      {short ? (
                        <div className="text-destructive flex items-center gap-1.5 border-t px-3 py-2 [&_svg]:size-4 [&_svg]:shrink-0">
                          <IconAlertTriangle aria-hidden />
                          {num(f.n - who.tok)} tokens short. It cannot be delivered.
                        </div>
                      ) : (
                        <div className="text-muted-foreground flex items-center justify-between gap-3 border-t px-3 py-2">
                          <span>Balance after</span>
                          <span className="text-foreground">{num(who.tok - f.n)} tokens</span>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
              <div className="flex flex-col gap-3 rounded-lg border p-3">
                <Item icon={<IconEye />} title="The client sees" note="Business profiles and where each letter goes" />
                <Item icon={<IconEyeOff />} title="The client does not see" note="Addresses, sources and costs" />
              </div>
              <div className="flex justify-end">
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => onAct("close")}>
                    Cancel
                  </Button>
                  <Button data-next={to && !short ? "delivered" : undefined} disabled={!to || short || !r.name.trim()} onClick={() => onAct("delivered")}>
                    {to && !org ? "Deliver and charge " + num(f.n) + " tokens" : to ? "Deliver to " + to.n : "Deliver"}
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <Rename open={st.modal === "rename" && !!r} name={r?.name ?? ""} onAct={onAct} />

      <Dialog modal="trap-focus" open={st.modal === "delete" && !!r} onOpenChange={(next) => !next && onAct("close")}>
        <DialogContent className="w-[440px]">
          <div className="flex flex-col gap-1.5">
            <DialogTitle className="pr-10 text-lg leading-7 font-medium">Delete this audience?</DialogTitle>
            <DialogDescription className="text-muted-foreground text-sm text-pretty">
              {r?.name} is removed with its people and its log. What the providers were paid is not returned.
            </DialogDescription>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => onAct("close")}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={() => onAct("deleted")}>
              Delete audience
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}

/** The audience's name, changed: the field starts with the name it has. */
function Rename({ open, name, onAct }: { open: boolean; name: string; onAct: (action: string) => void }) {
  const [v, setV] = useState(name)
  useEffect(() => {
    if (open) setV(name)
    // Only when it opens: the name is the one it had then.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])
  return (
    <Dialog modal="trap-focus" open={open} onOpenChange={(next) => !next && onAct("close")}>
      <DialogContent className="w-[440px]">
        <DialogTitle className="pr-10 text-lg leading-7 font-medium">Rename audience</DialogTitle>
        <form
          className="flex flex-col gap-5"
          onSubmit={(event) => {
            event.preventDefault()
            if (v.trim()) onAct("renamed:" + v)
          }}
        >
          <div className="flex flex-col gap-2">
            <label htmlFor="rename-name" className="text-sm font-medium">
              Audience name
            </label>
            <Input id="rename-name" value={v} onChange={(event) => setV(event.target.value)} />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onAct("close")}>
              Cancel
            </Button>
            <Button type="submit" disabled={!v.trim()}>
              Save
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
