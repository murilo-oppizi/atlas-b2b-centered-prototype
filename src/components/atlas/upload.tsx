import {
  IconArrowLeft,
  IconDotsVertical,
  IconDownload,
  IconFilterPlus,
  IconLoader2,
  IconMapPinCheck,
  IconSearch,
  IconSend,
  IconTrash,
} from "@tabler/icons-react"
import { useMemo, useState } from "react"

import { Num } from "@/components/atlas/num"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "@/components/ui/menu"
import { Pagination } from "@/components/ui/pagination"
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table"
import { Tabs } from "@/components/ui/tabs"
import { Tooltip } from "@/components/ui/tooltip"
import { PAGE_SIZE, num, recipientsOf, sharesOf, type Upload } from "@/lib/atlas"

type Part = "good" | "bad" | "moved" | "all"

/** A figure in its card, as on the page of an audience from Atlas. Without a value yet, a badge says why. */
function Stat({ value, label, running }: { value: number | null; label: string; running?: boolean }) {
  return (
    <Card className="min-w-0 gap-1">
      <span className="text-muted-foreground truncate text-sm">{label}</span>
      <span className="flex h-8 items-center text-2xl leading-8 font-semibold tracking-tight tabular-nums">
        {value !== null ? (
          <Num value={value} />
        ) : (
          <Badge variant="outline" className="text-muted-foreground font-normal tracking-normal">
            {running && <IconLoader2 className="size-3 animate-spin" />}
            {running ? "Verifying" : "Not verified"}
          </Badge>
        )}
      </span>
    </Card>
  )
}

/**
 * An audience the client uploaded as a file, in Audiences: the page an audience from Atlas has,
 * with what is known of an upload. Its name and what can be done with it, its figures, the rows
 * of the file, and the campaigns it is used in. Once its addresses are verified the rows are in
 * parts: the deliverable ones, those removed, those corrected, and the file as it was.
 */
export function UploadPage({ u, onAct }: { u: Upload; onAct: (action: string) => void }) {
  const [name, setName] = useState(u.name)
  const [q, setQ] = useState("")
  const [part, setPart] = useState<Part>("good")
  const [at, setAt] = useState(1)
  const verified = u.ver === "yes"

  const rows = useMemo(() => recipientsOf(u), [u.i, u.rows])
  const shares = useMemo(() => sharesOf(u), [u.i, u.rows, u.bad, u.moved])
  const list = useMemo(() => {
    const query = q.trim().toLowerCase()
    return rows.filter((r, k) => {
      if (verified && part !== "all" && (part === "bad" ? !shares.bad.has(k) : part === "moved" ? !shares.moved.has(k) : shares.bad.has(k))) return false
      return !query || (r.first + " " + r.last + " " + r.city + " " + r.zip).toLowerCase().includes(query)
    })
  }, [rows, shares, verified, part, q])

  const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE))
  const page = Math.min(at, pages)
  const from = (page - 1) * PAGE_SIZE
  const shown = list.slice(from, from + PAGE_SIZE)
  const parts: { value: Part; label: string; count: React.ReactNode }[] = [
    { value: "good", label: "Deliverable", count: <Num value={u.recipients} /> },
    { value: "bad", label: "Undeliverable", count: <Num value={u.bad} /> },
    { value: "moved", label: "Updated", count: <Num value={u.moved} /> },
    { value: "all", label: "Original", count: <Num value={u.rows} /> },
  ]

  return (
    <div className="quiet-scrollbar flex min-w-0 flex-1 flex-col gap-5 overflow-x-hidden overflow-y-auto p-10 max-[760px]:p-4">
      <div className="-mb-3 flex shrink-0">
        <button
          type="button"
          onClick={() => onAct("page:audiences")}
          className="focus-ring text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 rounded-xs text-sm transition-colors [&_svg]:size-4"
        >
          <IconArrowLeft />
          Back to audiences
        </button>
      </div>

      <div className="flex shrink-0 flex-col gap-1">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
          <div className="flex min-w-[300px] flex-1 flex-col max-sm:min-w-0">
            <input
              aria-label="Audience name"
              value={name}
              maxLength={50}
              placeholder="Name this audience"
              onChange={(event) => setName(event.target.value)}
              className="placeholder:text-muted-foreground hover:border-input duration-fast focus:bg-outline-bg focus:border-ring -ml-2 w-full truncate rounded-md border border-transparent bg-transparent px-[7px] py-0.5 text-2xl leading-8 font-semibold transition-[border-color,box-shadow,background-color] outline-none focus:shadow-[var(--ds-focus-default)]"
            />
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Menu>
              <Tooltip side="bottom" content="More options">
                <MenuTrigger render={<Button variant="outline" className="w-9 px-0" aria-label="More audience options" />}>
                  <IconDotsVertical />
                </MenuTrigger>
              </Tooltip>
              <MenuContent align="end">
                <MenuItem onClick={() => onAct("out")}>
                  <IconFilterPlus />
                  Segment audience
                </MenuItem>
                <MenuItem onClick={() => onAct("out")}>
                  <IconDownload />
                  Download
                </MenuItem>
                {verified && (
                  <MenuItem onClick={() => onAct("out")}>
                    <IconMapPinCheck />
                    Run address verification
                  </MenuItem>
                )}
                <MenuSeparator />
                <MenuItem variant="destructive" onClick={() => onAct("out")}>
                  <IconTrash />
                  Delete
                </MenuItem>
              </MenuContent>
            </Menu>
            <Tooltip side="bottom" content="Use this audience in a new campaign">
              <Button onClick={() => onAct("out")}>
                <IconSend />
                Create campaign
              </Button>
            </Tooltip>
          </div>
        </div>
        <p className="text-muted-foreground text-sm">
          File Upload · {u.file} · {verified ? "Addresses verified " + u.verified : "Created " + u.created}
        </p>
      </div>

      {/* The same four figures before and after the verification: the two it makes say so until then. */}
      <div className="grid shrink-0 grid-cols-4 gap-3 max-sm:grid-cols-2">
        <Stat value={u.recipients} label="Recipients" />
        <Stat value={u.rows} label="In your file" />
        <Stat value={verified ? u.bad : null} running={u.ver === "run"} label="Undeliverable, removed" />
        <Stat value={verified ? u.moved : null} running={u.ver === "run"} label="Addresses updated" />
      </div>

      {!verified && (
        <div className="bg-card flex shrink-0 flex-wrap items-center gap-4 rounded-lg border p-[15px] shadow-sm">
          <span className="bg-accent flex size-9 shrink-0 items-center justify-center rounded-md">
            {u.ver === "run" ? <IconLoader2 className="size-5 animate-spin" aria-hidden /> : <IconMapPinCheck className="size-5" stroke={1.67} aria-hidden />}
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            {/* Not a warning: an unverified audience can be mailed, and Compose checks it when the mailing list is prepared. */}
            <p className="flex flex-wrap items-center gap-2 text-sm font-medium">
              {u.ver === "run" ? "Verifying addresses" : "Verify addresses"}
              {u.ver === "no" && <Badge variant="success">Recommended</Badge>}
            </p>
            <p className="text-muted-foreground text-sm text-pretty">
              {u.ver === "run" ? "You'll get an email when it's done." : "Without it, addresses are checked only when a campaign's mailing list is prepared, so the recipient count may drop after you submit."}
            </p>
          </div>
          {u.ver === "no" && (
            <Button variant="outline" className="px-3" data-next="verify" onClick={() => onAct("verify")}>
              Verify addresses
            </Button>
          )}
        </div>
      )}

      {/* The rows of the file in a card of their own, as "Your audiences" is on the list: its title, its toolbar, its table. */}
      <Card className="shrink-0 gap-6 p-[23px]">
      <h2 className="text-lg leading-7 font-medium">Recipients</h2>
      <div className="flex shrink-0 flex-wrap items-center gap-2">
        <Input
          type="search"
          aria-label="Search this audience"
          placeholder="Search name, city or ZIP code"
          value={q}
          onChange={(event) => {
            setQ(event.target.value)
            setAt(1)
          }}
          leading={<IconSearch />}
          className="w-[260px] max-sm:w-full"
        />
        {verified && (
          <div className="ml-auto max-sm:ml-0">
            <Tabs
              aria-label="Result of the address verification"
              value={part}
              onValueChange={(value) => {
                setPart(value)
                setAt(1)
              }}
              options={parts}
            />
          </div>
        )}
      </div>

      <Table className="quiet-scrollbar shrink-0 [&>table]:min-w-[720px]">
        <THead>
          <TR>
            <TH>First name</TH>
            <TH>Last name</TH>
            <TH>Address 1</TH>
            <TH>Address 2</TH>
            <TH>City</TH>
            <TH>State</TH>
            <TH>ZIP code</TH>
          </TR>
        </THead>
        <TBody>
          {shown.map((r, k) => (
            <TR key={from + k}>
              <TD className="text-foreground font-medium whitespace-nowrap">{r.first}</TD>
              <TD className="text-foreground font-medium whitespace-nowrap">{r.last}</TD>
              <TD className="whitespace-nowrap">{r.a1}</TD>
              <TD className="whitespace-nowrap">{r.a2}</TD>
              <TD className="whitespace-nowrap">{r.city}</TD>
              <TD>{r.state}</TD>
              <TD className="tabular-nums">{r.zip}</TD>
            </TR>
          ))}
          {!shown.length && (
            <TR>
              <TD colSpan={7}>Nobody here.</TD>
            </TR>
          )}
        </TBody>
      </Table>

      <div className="flex min-h-8 shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <p className="text-muted-foreground text-sm tabular-nums">
          Showing {shown.length ? num(from + 1) + "–" + num(from + shown.length) : 0} of {num(list.length)}
        </p>
        {pages > 1 && <Pagination page={page} count={pages} onPage={setAt} />}
      </div>
      </Card>

      {u.camps.length > 0 && (
        <Card className="shrink-0 gap-2 p-[23px]">
          <h2 className="text-lg leading-7 font-medium">Used in campaigns</h2>
          <ul className="flex flex-col">
            {u.camps.map(([camp, state]) => (
              <li key={camp} className="flex items-center justify-between gap-4 border-t py-3 text-sm first:border-t-0 last:pb-0">
                <span className="min-w-0 truncate">{camp}</span>
                <span className="text-muted-foreground shrink-0">{state}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  )
}
