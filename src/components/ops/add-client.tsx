import { useEffect, useState } from "react"

import { Button } from "@/components/ui/button"
import { Combobox } from "@/components/ui/combobox"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { ACC, num } from "@/lib/atlas"
import { Select } from "@/components/ui/select"
import { ALL_TEAMS, candidates, type OpsState } from "@/lib/ops"

/**
 * Atlas B2B is enabled for one more client, in a form of three fields: the organization of Core,
 * in a select that is searched, among those that do not have it; its team, or all of them; and
 * the tokens it starts with.
 */
export function AddClient({ st, onAct }: { st: OpsState; onAct: (action: string) => void }) {
  const open = st.modal === "add"
  const list = candidates()
  const [pick, setPick] = useState<string | null>(null)
  const [team, setTeam] = useState(ALL_TEAMS)
  const [tokens, setTokens] = useState("1000")
  // Each time it opens it is as new: no organization picked.
  useEffect(() => {
    if (!open) return
    setPick(null)
    setTeam(ALL_TEAMS)
    setTokens("1000")
  }, [open])
  const org = list.find((x) => x.n === pick)
  const amount = Math.max(0, Math.floor(Number(tokens) || 0))
  return (
    <Dialog modal="trap-focus" open={open} onOpenChange={(next) => !next && onAct("close")}>
      <DialogContent className="w-[520px]">
        <div className="flex flex-col gap-1.5">
          <DialogTitle className="pr-10 text-lg leading-7 font-medium">Add a client to Atlas B2B</DialogTitle>
          <DialogDescription className="text-muted-foreground text-sm text-pretty">They can build audiences in OS, and you can build audiences for them here.</DialogDescription>
        </div>

        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium">Organization</p>
          <Combobox
            aria-label="Organization"
            placeholder="Search an organization by name or ID"
            empty={list.length ? "No organization found." : "Every organization already has Atlas B2B."}
            value={pick}
            onValueChange={(key) => (setPick(key), setTeam(ALL_TEAMS))}
            options={list.map((x) => ({ value: x.n, label: x.n, sub: x.id + " · " + x.country }))}
          />
        </div>

        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium">Team</p>
          <Select
            aria-label="Team"
            disabled={!org}
            value={team}
            onValueChange={setTeam}
            options={[{ value: ALL_TEAMS, label: ALL_TEAMS }, ...(org?.teams ?? []).map((t) => ({ value: t, label: t }))]}
          />
        </div>

        <label className="flex flex-col gap-2">
          <span className="text-sm font-medium">Starting tokens</span>
          <Input type="number" min={0} step={100} inputMode="numeric" value={tokens} onChange={(event) => setTokens(event.target.value)} className="tabular-nums" />
          <span className="text-muted-foreground text-xs">1 token is 1 person found. The client can buy more in OS.</span>
        </label>

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => onAct("close")}>
            {st.from ? "Back" : "Cancel"}
          </Button>
          <Button data-next={org ? "addClient" : undefined} disabled={!org} onClick={() => onAct("addClient:" + pick + "|" + team + "|" + amount)}>
            Add client
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

/** Tokens are added to a client's balance: how many, and what the balance becomes. */
export function AddTokens({ st, onAct }: { st: OpsState; onAct: (action: string) => void }) {
  const open = st.row?.k === "tokens"
  // The client stays drawn while the dialog closes.
  const [i, setI] = useState(0)
  const [tokens, setTokens] = useState("1000")
  useEffect(() => {
    if (!st.row || st.row.k !== "tokens") return
    setI(st.row.i)
    setTokens("1000")
  }, [st.row])
  const a = ACC[i] ?? ACC[0]
  const amount = Math.max(0, Math.floor(Number(tokens) || 0))
  return (
    <Dialog modal="trap-focus" open={open} onOpenChange={(next) => !next && onAct("rowClose")}>
      <DialogContent className="w-[440px]">
        <div className="flex flex-col gap-1.5">
          <DialogTitle className="pr-10 text-lg leading-7 font-medium">Add tokens to {a.n}</DialogTitle>
          <DialogDescription className="text-muted-foreground text-sm text-pretty">They are on the client's balance at once. 1 token is 1 person found.</DialogDescription>
        </div>
        <label className="flex flex-col gap-2">
          <span className="text-sm font-medium">Tokens to add</span>
          <Input type="number" min={1} step={100} inputMode="numeric" value={tokens} onChange={(event) => setTokens(event.target.value)} className="tabular-nums" />
        </label>
        <dl className="flex flex-col rounded-lg border text-sm tabular-nums">
          <div className="flex justify-between gap-4 px-4 py-2.5">
            <dt className="text-muted-foreground">Balance now</dt>
            <dd>{num(a.tok)} tokens</dd>
          </div>
          <div className="flex justify-between gap-4 border-t px-4 py-2.5">
            <dt className="text-muted-foreground">Balance after</dt>
            <dd className="font-medium">{num(a.tok + amount)} tokens</dd>
          </div>
        </dl>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => onAct("rowClose")}>
            Cancel
          </Button>
          <Button disabled={!amount} onClick={() => onAct("addTokens:" + i + "|" + amount)}>
            {amount ? "Add " + num(amount) + " tokens" : "Add tokens"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

/** Atlas B2B is turned off for a client: what stops, and what is kept, said before it is done. */
export function RemoveClient({ st, onAct }: { st: OpsState; onAct: (action: string) => void }) {
  const open = st.row?.k === "remove"
  const [i, setI] = useState(0)
  // The name stays as it was while the dialog closes, when the client is already off the list.
  const [name, setName] = useState("")
  useEffect(() => {
    if (!st.row || st.row.k !== "remove") return
    setI(st.row.i)
    setName(ACC[st.row.i]?.n ?? "")
  }, [st.row])
  return (
    <Dialog modal="trap-focus" open={open} onOpenChange={(next) => !next && onAct("rowClose")}>
      <DialogContent className="w-[440px]">
        <div className="flex flex-col gap-1.5">
          <DialogTitle className="pr-10 text-lg leading-7 font-medium">Turn off Atlas B2B for {name}?</DialogTitle>
          <DialogDescription className="text-muted-foreground text-sm text-pretty">
            They can no longer build audiences in OS, and you can no longer build audiences for them here. Their audiences and their tokens are kept, and you can add them again at any time.
          </DialogDescription>
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => onAct("rowClose")}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={() => onAct("removeClient:" + i)}>
            Turn off Atlas B2B
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
