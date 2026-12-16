import { IconChevronRight, IconCircleOff, IconCoins, IconDotsVertical, IconPlus, IconSearch, IconSparkles2 } from "@tabler/icons-react"
import { useState } from "react"

import { AiRing } from "@/components/shell/header"
import { CardTitle, Page, PageTabs, Status } from "@/components/ops/parts"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "@/components/ui/menu"
import { Select } from "@/components/ui/select"
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table"
import { Tooltip } from "@/components/ui/tooltip"
import { ACC, num } from "@/lib/atlas"
import { CLIENTS, figures, money, statusOf, totalSpend, type OpsState, type Run, type RunStatus } from "@/lib/ops"

type Row = { key: string; name: string; /** The client, and under it its team the audience is for. */ team: string; /** Every client it was delivered to. */ teams: string[]; sub: string; people: string; rate: string; status: RunStatus; spend: string; date: string; /** Who created it, and whose they are: Oppizi, or the client. */ by: string; org: string; self: boolean; /** The action that opens its page. */ open: string }

/** An audience as a row of the list: its figures are those of its page. */
function rowOf(r: Run, key: string, open: string): Row {
  const f = figures(r)
  return { key, name: r.name, team: r.team === null ? "" : ACC[r.team].n, teams: r.sent.map((j) => ACC[j].n), sub: r.team === null ? "" : CLIENTS[r.team].team, people: r.prog < 1 ? num(f.found) + " so far" : num(f.n), rate: f.rate === null ? "—" : f.rate + "%", status: statusOf(r), spend: money(r.prog < 1 ? f.spend : totalSpend(r)), date: r.date ?? "Today", by: r.by ?? "Alec Admin", org: r.self && r.team !== null ? ACC[r.team].n : "Oppizi", self: !!r.self, open }
}

/** Every audience built so far: the one being built or just built first, then the earlier ones. Each opens on its page. */
function rowsOf(st: OpsState): Row[] {
  return [...(st.run ? [rowOf(st.run, "run", "open")] : []), ...st.past.map((r, i) => rowOf(r, "past" + i, "open:" + i))]
}

/** Oppizi's own account is not a client: it is left out of what ops sees and picks from. */
const clientCount = () => ACC.filter((a) => !a.own).length

/** The clients Atlas B2B is enabled for: who they are, what they have left to spend, and what was built for them. An audience starts from a client's row. */
function Clients({ rows, onAct }: { rows: Row[]; onAct: (action: string) => void }) {
  const [q, setQ] = useState("")
  const query = q.trim().toLowerCase()
  const total = clientCount()
  const shown = ACC.map((a, i) => ({ a, i, info: CLIENTS[i], built: rows.filter((row) => row.teams.includes(a.n)) })).filter(({ a }) => !a.own).filter(({ a, info }) => !query || (a.n + " " + info.id + " " + info.team).toLowerCase().includes(query))
  return (
    <Card className="shrink-0 gap-4 p-[23px]">
      <CardTitle title="Clients" count={total}>
        <Button data-next="add" onClick={() => onAct("add")}>
          <IconPlus />
          Add client
        </Button>
      </CardTitle>
      <Input type="search" aria-label="Search clients" placeholder="Search a client or an ID" value={q} onChange={(event) => setQ(event.target.value)} leading={<IconSearch />} />
      <Table className="quiet-scrollbar [&>table]:min-w-[820px]">
        <THead>
          <TR>
            <TH>Client</TH>
            <TH>Team</TH>
            <TH>Account owner</TH>
            <TH className="text-right">Token balance</TH>
            <TH className="text-right">Audiences</TH>
            <TH>Last audience</TH>
            <TH className="w-12" />
          </TR>
        </THead>
        <TBody>
          {shown.map(({ a, i, info, built }) => (
            <TR key={a.n}>
              <TD className="whitespace-nowrap">
                <span className="flex flex-col">
                  <span className="text-foreground font-medium">{a.n}</span>
                  <span className="text-muted-foreground text-xs tabular-nums">{info.id}</span>
                </span>
              </TD>
              <TD className="whitespace-nowrap">{info.team}</TD>
              <TD className="whitespace-nowrap">{info.owner}</TD>
              <TD className="text-right tabular-nums">{num(a.tok)}</TD>
              <TD className="text-right tabular-nums">{built.length}</TD>
              <TD className="text-muted-foreground whitespace-nowrap">{built[0]?.date ?? info.last}</TD>
              <TD className="text-right">
                <Menu>
                  <Tooltip content="Actions">
                    <MenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label={`Actions for ${a.n}`} />}>
                      <IconDotsVertical />
                    </MenuTrigger>
                  </Tooltip>
                  <MenuContent>
                    <MenuItem onClick={() => onAct("tokens:" + i)}>
                      <IconCoins />
                      Add tokens
                    </MenuItem>
                    <MenuSeparator />
                    <MenuItem variant="destructive" onClick={() => onAct("remove:" + i)}>
                      <IconCircleOff />
                      Turn off Atlas B2B
                    </MenuItem>
                  </MenuContent>
                </Menu>
              </TD>
            </TR>
          ))}
          {!shown.length && (
            <TR>
              <TD colSpan={7}>No client here.</TD>
            </TR>
          )}
        </TBody>
      </Table>
      <p className="text-muted-foreground text-sm tabular-nums">
        {shown.length} of {total} clients
      </p>
    </Card>
  )
}

/** Every Atlas B2B audience: those Oppizi's own people built, and those the clients built themselves. The one being built or just built is the first row, and opens. */
function Audiences({ rows, onAct }: { rows: Row[]; onAct: (action: string) => void }) {
  const [q, setQ] = useState("")
  const [status, setStatus] = useState("all")
  const [team, setTeam] = useState("all")
  const [by, setBy] = useState("all")
  const query = q.trim().toLowerCase()
  const shown = rows.filter((row) => (!query || (row.name + " " + row.teams.join(" ")).toLowerCase().includes(query)) && (status === "all" || row.status === status) && (team === "all" || row.teams.includes(team)) && (by === "all" || (by === "client") === row.self))
  const teams = [...new Set(rows.flatMap((row) => row.teams))]
  return (
    <Card className="shrink-0 gap-4 p-[23px]">
      <CardTitle title="Audiences" count={rows.length}>
        <AiRing>
          <Button variant="outline" className="bg-card hover:bg-accent relative" data-next="new" onClick={() => onAct("new")}>
            <IconSparkles2 />
            Build new audience with Atlas
          </Button>
        </AiRing>
      </CardTitle>
      <div className="flex flex-wrap items-center gap-2">
        <Input type="search" aria-label="Search audiences" placeholder="Search audiences" value={q} onChange={(event) => setQ(event.target.value)} leading={<IconSearch />} className="min-w-[220px] flex-1" />
        <Select
          aria-label="Status"
          className="w-[170px]"
          value={status}
          onValueChange={setStatus}
          options={[{ value: "all", label: "Status: All" }, ...["Building", "Paused", "Ready", "Delivered"].map((s) => ({ value: s, label: s }))]}
        />
        <Select aria-label="Client" className="w-[200px]" value={team} onValueChange={setTeam} options={[{ value: "all", label: "Client: All" }, ...teams.map((t) => ({ value: t, label: t }))]} />
        <Select
          aria-label="Created by"
          className="w-[190px]"
          value={by}
          onValueChange={setBy}
          options={[
            { value: "all", label: "Created by: All" },
            { value: "oppizi", label: "Oppizi" },
            { value: "client", label: "Clients" },
          ]}
        />
      </div>
      <Table className="quiet-scrollbar [&>table]:min-w-[940px]">
        <THead>
          <TR>
            <TH>Audience</TH>
            <TH>Client</TH>
            <TH>Created by</TH>
            <TH>Status</TH>
            <TH className="text-right">People</TH>
            <TH className="text-right">Home match</TH>
            <TH className="text-right">Provider spend</TH>
            <TH>Date</TH>
            <TH className="w-10" />
          </TR>
        </THead>
        <TBody>
          {shown.map((row) => (
            <TR key={row.key} onClick={() => onAct(row.open)}>
              <TD className="text-foreground font-medium whitespace-nowrap">
                {/* The row opens with the pointer; its name is the button the keyboard opens it with. */}
                <button type="button" data-next={row.key === "run" ? "open" : undefined} className="focus-ring rounded-xs text-left" onClick={(event) => (event.stopPropagation(), onAct(row.open))}>
                  {row.name}
                </button>
              </TD>
              <TD className="whitespace-nowrap">
                <span className="flex flex-col">
                  {row.team || <span className="text-muted-foreground">Not delivered yet</span>}
                  {(row.sub || row.teams.length > 1) && <span className="text-muted-foreground text-xs">{row.teams.length > 1 ? "and " + (row.teams.length - 1) + " more" : row.sub}</span>}
                </span>
              </TD>
              <TD className="whitespace-nowrap">
                <span className="flex flex-col">
                  {row.by}
                  <span className="text-muted-foreground text-xs">{row.org}</span>
                </span>
              </TD>
              <TD>
                <Status status={row.status} />
              </TD>
              <TD className="text-right whitespace-nowrap tabular-nums">{row.people}</TD>
              <TD className="text-right tabular-nums">{row.rate}</TD>
              <TD className="text-right tabular-nums">{row.spend}</TD>
              <TD className="text-muted-foreground whitespace-nowrap">{row.date}</TD>
              <TD className="text-muted-foreground">
                <IconChevronRight className="size-4" aria-hidden />
              </TD>
            </TR>
          ))}
          {!shown.length && (
            <TR>
              <TD colSpan={9}>No audience here.</TD>
            </TR>
          )}
        </TBody>
      </Table>
      <p className="text-muted-foreground text-sm tabular-nums">
        {shown.length} of {rows.length} audiences
      </p>
    </Card>
  )
}

/**
 * Atlas B2B in Core, in two tabs: the clients it is enabled for, and the audiences built for
 * them. A new audience starts from the page's button, or from a client's row, for that client.
 */
export function OpsList({ st, onAct }: { st: OpsState; onAct: (action: string) => void }) {
  const rows = rowsOf(st)
  return (
    <Page>
      <div className="flex shrink-0 flex-col gap-1">
        <h1 className="text-2xl leading-8 font-semibold">Atlas B2B</h1>
        <p className="text-muted-foreground text-sm">Audiences built for clients, with every source and cost.</p>
      </div>
      <PageTabs
        aria-label="Atlas B2B"
        next="ltab:"
        value={st.ltab}
        onValueChange={(value) => onAct("ltab:" + value)}
        options={[
          { value: "audiences", label: "Audiences", count: rows.length },
          { value: "clients", label: "Clients", count: clientCount() },
        ]}
      />
      {st.ltab === "clients" ? <Clients rows={rows} onAct={onAct} /> : <Audiences rows={rows} onAct={onAct} />}
    </Page>
  )
}
