import { DetailRows } from "@/components/atlas/chat"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { Progress } from "@/components/ui/progress"
import { ACC, counts, letters, num, type State } from "@/lib/atlas"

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
  const open = (st.modal === "camp" || st.modal === "camp2") && !!a
  if (!a) return null
  const q = counts(a)
  const rows: [string, React.ReactNode][] = [
    ["Audience", a.name],
    ["Recipients", num(letters(a)) + (a.mode === "home" ? ", all at home" : ": " + q.home + " at home, " + q.off + " at the office")],
    ["Addresses", "hidden; the printer receives them directly"],
  ]
  if (ACC[st.acc].own)
    rows.push([
      "Invoice",
      <>
        <span className="font-medium">none: our own account</span> (to build in the Campaign Builder)
      </>,
    ])
  return (
    <Dialog modal="trap-focus" open={open} onOpenChange={(next) => !next && onAct("close")}>
      <DialogContent className="w-[540px]">
        <DialogTitle className="pr-10 text-lg leading-7 font-medium">Create a campaign with this audience</DialogTitle>
        <DetailRows rows={rows} />
        {st.modal === "camp" ? (
          <>
            <DialogDescription className="text-muted-foreground text-sm">
              Opening the Campaign Builder with this audience selected…
            </DialogDescription>
            <Progress value={70} aria-label="Opening the Campaign Builder" />
          </>
        ) : (
          <>
            <Placeholder title="Prototype: the Campaign Builder opens here.">
              It is the existing page, with this audience already selected.
            </Placeholder>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => onAct("close")}>
                Back to the audience
              </Button>
            </div>
          </>
        )}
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
            Your balance: {num(st.c.tokens)} tokens. The same tokens pay for Atlas B2B searches and for the AI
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
          <Button onClick={() => onAct("bought")}>Add 5,000 tokens (example)</Button>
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
    </>
  )
}
