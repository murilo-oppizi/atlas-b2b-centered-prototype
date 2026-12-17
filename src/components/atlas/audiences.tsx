import {
  IconChevronDown,
  IconDotsVertical,
  IconDownload,
  IconEye,
  IconFilter,
  IconFilterPlus,
  IconLoader2,
  IconMail,
  IconMapPinCheck,
  IconPencil,
  IconSearch,
  IconSparkles,
  IconSparkles2,
  IconTrash,
  IconUserSquareRounded,
  IconUsers,
} from "@tabler/icons-react"
import { useState } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { AiRing } from "@/components/shell/header"
import { Card } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "@/components/ui/menu"
import { Select } from "@/components/ui/select"
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table"
import { Tooltip } from "@/components/ui/tooltip"
import { OLD, letters, num, uploadOf, type State } from "@/lib/atlas"
import { cn } from "@/lib/utils"

/*
 * Audiences, as the page is drawn in Figma (Oppizi Platform Redesign, "Audiences page",
 * https://www.figma.com/design/HHWa5l94hEbdBWv1GSEsq1/Oppizi-Platform-Redesign?node-id=5816-83968)
 * and built in oppizi-platform-next (app/dashboard/[clientId]/audience): the page header, the
 * "Need to buy an audience list?" Item, and the "Your audiences" Card with its split button,
 * its toolbar and its table.
 *
 * What Atlas B2B adds to that page, and nothing else: a third entry in the split button's menu,
 * "Atlas B2B" as a source, and the audience's own row, which is on the list from the moment
 * Atlas starts building it.
 */

type SourceKey = "csv" | "atlas"
type Row = {
  id: string
  name: string
  source: SourceKey
  /** Null while the audience is being built. */
  recipients: number | null
  updated: string
  created: string
  /** 0 to 1 while Atlas is building it. */
  building?: number
  /** The build waits for the client: out of tokens, at its limit, or interrupted. */
  held?: "paused" | "interrupted"
  /** Oppizi's own people built it and delivered it. */
  ops?: boolean
}

const SOURCE_LABEL: Record<SourceKey, string> = { csv: "File Upload", atlas: "Atlas B2B" }
const SOURCE_OPTIONS = [
  { value: "all", label: "All" },
  { value: "csv", label: "File Upload" },
  { value: "atlas", label: "Atlas B2B" },
]

const TODAY = new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })

export function AudiencesPage({ st, onAct }: { st: State; onAct: (action: string) => void }) {
  const { c, au } = st
  const [search, setSearch] = useState("")
  const [source, setSource] = useState("all")
  const [picked, setPicked] = useState<string[]>([])

  // The client's audiences from Atlas: the one last opened and the others. Each is a row of its own;
  // home-only segments are the newer ones, so they come first. What a row does when opened goes with it.
  const ours = (au ? [{ a: au, act: "page:aud" }, ...st.others.map((a, i) => ({ a, act: "swap:" + i }))] : [])
    .map((x, i) => ({ ...x, id: "atlas" + i }))
    .sort((x, y) => +!!y.a.seg - +!!x.a.seg)
  const ourAct = (id: string) => ours.find((x) => x.id === id)?.act

  const rows: Row[] = [
    ...(c.phase === "building"
      ? [{ id: "building", name: "New audience", source: "atlas" as const, recipients: null, updated: TODAY, created: TODAY, building: c.prog, held: c.pause ? (c.pause === "error" ? ("interrupted" as const) : ("paused" as const)) : undefined }]
      : []),
    ...ours.map(({ a, id }) => ({ id, name: a.name, source: "atlas" as const, ops: a.by === "ops", recipients: letters(a), updated: TODAY, created: TODAY })),
    ...OLD.map(([name, , date], i) => ({ id: name, name, source: "csv" as const, recipients: uploadOf(st, i).recipients, updated: date, created: date })),
  ]

  const query = search.trim().toLowerCase()
  const shown = rows.filter((row) => (!query || row.name.toLowerCase().includes(query)) && (source === "all" || row.source === source))
  const pickable = shown.filter((row) => row.building === undefined).map((row) => row.id)
  const chosen = picked.filter((id) => rows.some((row) => row.id === id))
  const allPicked = pickable.length > 0 && pickable.every((id) => chosen.includes(id))

  const toggle = (id: string) => setPicked((now) => (now.includes(id) ? now.filter((value) => value !== id) : [...now, id]))
  const toggleAll = () => setPicked(allPicked ? chosen.filter((id) => !pickable.includes(id)) : [...new Set([...chosen, ...pickable])])
  // An uploaded audience has a page of its own.
  const upload = (id: string) => OLD.findIndex(([name]) => name === id)
  const open = (row: Row) => onAct(row.building !== undefined ? "page:atlas" : (ourAct(row.id) ?? (upload(row.id) >= 0 ? "csv:" + upload(row.id) : "out")))
  // A campaign starts from the audience on its page: only the one last opened has it here.
  const campaign = (ids: string[]) => onAct(ids.length === 1 && ourAct(ids[0]) === "page:aud" ? "camp" : "out")

  return (
    <div data-testid="audiences-page" className="quiet-scrollbar min-w-0 flex-1 overflow-y-auto p-10 max-[760px]:p-4">
      <div className="flex flex-col gap-8">
        <div className="flex flex-col gap-2">
          <h1 className="text-[32px] leading-10 font-semibold tracking-tight">Audiences</h1>
          <p className="text-muted-foreground text-sm">Create and manage your audiences for Direct Mail campaigns</p>
        </div>

        <div className="flex w-full max-w-[max(1080px,70vw)] flex-col gap-6">
          {/* Item, Variant=Outline, on surface/card. */}
          <div className="bg-card flex items-center gap-4 rounded-lg border p-[15px] shadow-sm max-[620px]:flex-wrap">
            <span className="bg-accent flex size-9 shrink-0 items-center justify-center rounded-md">
              <IconUserSquareRounded className="size-5" stroke={1.67} aria-hidden />
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <p className="text-sm font-medium">Need to buy an audience list?</p>
              <p className="text-muted-foreground text-sm text-pretty">Talk to a specialist to build, price, and purchase your list.</p>
            </div>
            <Button variant="outline" className="px-3" onClick={() => onAct("out")}>
              Talk to a specialist
            </Button>
          </div>

          <Card className="gap-6 p-[23px]">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-lg leading-7 font-medium">Your audiences</h2>
              <div className="flex flex-wrap items-center justify-end gap-2">
                {/* The same AI button as "Ask AI Assistant" in the header, at the 36px of its neighbour. */}
                <AiRing>
                  <button
                    type="button"
                    data-next={c.phase === "building" ? undefined : "page:atlas"}
                    onClick={() => onAct("newAtlas")}
                    className="focus-ring bg-card text-foreground inset-ring-border hover:bg-accent relative inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-md px-4 text-sm font-medium whitespace-nowrap shadow-xs inset-ring transition-colors select-none"
                  >
                    <IconSparkles2 className="size-4" />
                    Build with Atlas B2B
                  </button>
                </AiRing>
                <CreateSplitButton onAct={onAct} />
              </div>
            </div>

            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center gap-4">
                <Input
                  className="w-60"
                  leading={<IconSearch />}
                  aria-label="Search your audiences"
                  placeholder="Search your audiences"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
                <Select
                  className="w-[200px] gap-1"
                  aria-label="Source"
                  leading={<span className="text-muted-foreground">Source:</span>}
                  value={source}
                  onValueChange={setSource}
                  options={SOURCE_OPTIONS}
                />
                <div className="flex items-center gap-2">
                  <IconAction tooltip="Create campaign using selected audiences" disabled={!chosen.length} onClick={() => campaign(chosen)} size="md">
                    <IconMail />
                  </IconAction>
                  <IconAction tooltip="Delete selected audiences" disabled={!chosen.length} onClick={() => onAct("out")} size="md">
                    <IconTrash />
                  </IconAction>
                </div>
              </div>

              {shown.length === 0 ? (
                <div className="flex flex-col items-center gap-1 py-12 text-center">
                  <p className="text-sm font-medium">We couldn&apos;t find any matching audiences</p>
                  <p className="text-muted-foreground text-sm">Double-check for typos or try different keywords or filters.</p>
                </div>
              ) : (
                <Table>
                  <THead>
                    <TR>
                      <TH className="w-10 px-3 first:pl-3">
                        <span className="flex">
                          <Checkbox
                            checked={allPicked}
                            indeterminate={!allPicked && pickable.some((id) => chosen.includes(id))}
                            onCheckedChange={toggleAll}
                            aria-label="Select all audiences"
                          />
                        </span>
                      </TH>
                      <TH>Name</TH>
                      <TH className="w-32">Source</TH>
                      <TH className="w-32">Recipients</TH>
                      <TH className="w-32">Updated at</TH>
                      <TH className="w-32">Creation date</TH>
                      <TH className="w-32 last:pr-2">Actions</TH>
                    </TR>
                  </THead>
                  <TBody>
                    {shown.map((row) => {
                      const building = row.building !== undefined
                      const atlas = row.source === "atlas"
                      return (
                        <TR key={row.id} selected={chosen.includes(row.id)} still>
                          <TD className="w-10 px-3 first:pl-3">
                            <span className="flex">
                              <Checkbox
                                checked={chosen.includes(row.id)}
                                disabled={building}
                                onCheckedChange={() => toggle(row.id)}
                                aria-label={`Select ${row.name}`}
                              />
                            </span>
                          </TD>
                          <TD>
                            <span className="flex items-center gap-2">
                              <button
                                type="button"
                                data-next={building ? "page:atlas" : undefined}
                                onClick={() => open(row)}
                                className="focus-ring min-w-0 truncate rounded-xs text-left hover:underline hover:underline-offset-4"
                              >
                                {row.name}
                              </button>
                              {ours.some((x) => x.id === row.id && !x.a.saved) && (
                                <Badge variant="outline" className="text-muted-foreground font-normal">
                                  Unsaved changes
                                </Badge>
                              )}
                              {building &&
                                (row.held ? (
                                  <Badge variant={row.held === "paused" ? "warning" : "outline"} className={cn("font-normal", row.held === "interrupted" && "text-destructive")}>
                                    {row.held === "paused" ? "Paused" : "Interrupted"}
                                  </Badge>
                                ) : (
                                  <Badge variant="outline" className="text-muted-foreground font-normal">
                                    <IconLoader2 className="size-3 animate-spin" />
                                    Processing, {Math.round(100 * (row.building ?? 0))}%
                                  </Badge>
                                ))}
                            </span>
                          </TD>
                          <TD className="text-muted-foreground whitespace-nowrap">{SOURCE_LABEL[row.source]}{row.ops ? " · built by Oppizi" : ""}</TD>
                          <TD className="whitespace-nowrap tabular-nums">{row.recipients === null ? "—" : num(row.recipients)}</TD>
                          <TD className="text-muted-foreground whitespace-nowrap">{row.updated}</TD>
                          <TD className="text-muted-foreground whitespace-nowrap">{row.created}</TD>
                          <TD className="w-32 last:pr-2">
                            <div className="flex items-center gap-2">
                              <IconAction tooltip="Segment audience" disabled={atlas} onClick={() => onAct("out")}>
                                <IconFilterPlus />
                              </IconAction>
                              <IconAction tooltip="Create campaign using this audience" disabled={building} onClick={() => campaign([row.id])}>
                                <IconMail />
                              </IconAction>
                              <Menu>
                                <Tooltip content="More options">
                                  <MenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label={`Actions for ${row.name}`} />}>
                                    <IconDotsVertical />
                                  </MenuTrigger>
                                </Tooltip>
                                <MenuContent>
                                  {atlas && (
                                    <MenuItem
                                      onClick={() => {
                                        // The audience page, with the conversation with Atlas open beside it.
                                        open(row)
                                        if (row.building === undefined) onAct("chat:on")
                                      }}
                                    >
                                      <IconSparkles />
                                      Open in Atlas B2B
                                    </MenuItem>
                                  )}
                                  <MenuItem disabled={building} className={DISABLED_ITEM} onClick={() => onAct("out")}>
                                    <IconPencil />
                                    Rename
                                  </MenuItem>
                                  <MenuItem disabled={building} className={DISABLED_ITEM} onClick={() => open(row)}>
                                    <IconEye />
                                    Preview
                                  </MenuItem>
                                  {!atlas && (
                                    <>
                                      <MenuItem onClick={() => onAct("out")}>
                                        <IconDownload />
                                        Download
                                      </MenuItem>
                                      <MenuItem onClick={() => onAct("out")}>
                                        <IconMapPinCheck />
                                        Run address verification
                                      </MenuItem>
                                    </>
                                  )}
                                  <MenuSeparator />
                                  <MenuItem variant="destructive" onClick={() => onAct("out")}>
                                    <IconTrash />
                                    Delete
                                  </MenuItem>
                                </MenuContent>
                              </Menu>
                            </div>
                          </TD>
                        </TR>
                      )
                    })}
                  </TBody>
                </Table>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}

const DISABLED_ITEM = "data-[disabled]:pointer-events-none data-[disabled]:opacity-50"

/**
 * A ghost icon button with its name in a tooltip. The tooltip is on a wrapping span, since a
 * disabled button swallows the hover the tooltip needs.
 */
function IconAction({
  tooltip,
  disabled,
  onClick,
  size = "sm",
  children,
}: {
  tooltip: string
  disabled?: boolean
  onClick: () => void
  size?: "sm" | "md"
  children: React.ReactNode
}) {
  return (
    <Tooltip content={tooltip}>
      <span className="flex">
        <Button
          variant="ghost"
          size="icon-sm"
          className={size === "md" ? "size-9" : undefined}
          disabled={disabled}
          onClick={onClick}
          aria-label={tooltip}
        >
          {children}
        </Button>
      </span>
    </Tooltip>
  )
}

/** Button Group from the library: the primary button and, after a 1px separator, its menu. */
function CreateSplitButton({ onAct }: { onAct: (action: string) => void }) {
  return (
    <div className="flex items-center gap-px">
      <Button className="rounded-r-none" onClick={() => onAct("out")}>
        Create new audience
      </Button>
      <Menu>
        <MenuTrigger render={<Button className="w-9 rounded-l-none px-0" aria-label="More create options" />}>
          <IconChevronDown />
        </MenuTrigger>
        <MenuContent className="w-72">
          <SplitItem icon={<IconUsers />} title="Create new audience" text="Upload audience file or connect Shopify" onClick={() => onAct("out")} />
          <SplitItem icon={<IconFilter />} title="Create segment" text="Filter an existing audience or Shopify data" onClick={() => onAct("out")} />
          <SplitItem icon={<IconSparkles />} title="Build with Atlas B2B" text="Describe the people you want to reach" onClick={() => onAct("newAtlas")} />
        </MenuContent>
      </Menu>
    </div>
  )
}

function SplitItem({ icon, title, text, onClick }: { icon: React.ReactNode; title: string; text: string; onClick: () => void }) {
  return (
    <MenuItem className="items-start gap-3" onClick={onClick}>
      <span className="text-muted-foreground mt-0.5 flex">{icon}</span>
      <span className="flex flex-col">
        <span className="font-medium">{title}</span>
        <span className="text-muted-foreground text-xs">{text}</span>
      </span>
    </MenuItem>
  )
}
