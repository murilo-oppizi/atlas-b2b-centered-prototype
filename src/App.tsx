import { useEffect, useLayoutEffect, useReducer, useRef, useState } from "react"
import { IconListCheck } from "@tabler/icons-react"

import { AudiencePage } from "@/components/atlas/audience"
import { AudiencesPage } from "@/components/atlas/audiences"
import { Composer, Thread } from "@/components/atlas/chat"
import { Dialogs } from "@/components/atlas/dialogs"
import { GoCard } from "@/components/atlas/go-card"
import { still } from "@/components/atlas/num"
import { SidePanel } from "@/components/atlas/plan"
import { Start } from "@/components/atlas/start"
import { PrototypeStrip } from "@/components/prototype-strip"
import { Header } from "@/components/shell/header"
import { Sidebar } from "@/components/shell/sidebar"
import { Button } from "@/components/ui/button"
import { Toaster, toast } from "@/components/ui/toast"
import { Atlas, HOME_ONLY, clientPlan, num, tokNow, buildTxt } from "@/lib/atlas"
import { MOTION } from "@/lib/motion"
import { cn } from "@/lib/utils"

/** How long the start screen takes to leave once the first message is sent. */
const LEAVE_MS = MOTION.base

/**
 * From the start screen to the conversation, without a cut and without a show. The first message
 * is sent: the start screen fades for a fifth of a second (`leaving`), then the conversation
 * fades in (`fresh`). Nothing travels: what is to be watched is the message in the thread.
 */
function useHandoff(talking: boolean) {
  const [state, setState] = useState({ shown: talking, fresh: false })
  const [leaving, setLeaving] = useState(false)
  useLayoutEffect(() => {
    if (!talking || !document.querySelector("[data-start-field]") || still()) {
      setLeaving(false)
      return setState({ shown: talking, fresh: false })
    }
    setLeaving(true)
    const id = window.setTimeout(() => {
      setState({ shown: true, fresh: true })
      setLeaving(false)
      // The keyboard follows to the reply field.
      requestAnimationFrame(() => document.querySelector<HTMLInputElement>('[data-field="c"]')?.focus({ preventScroll: true }))
    }, LEAVE_MS)
    return () => clearTimeout(id)
  }, [talking])
  return { ...state, leaving }
}

/** The engine of the prototype, and a way to draw the page again each time its state changes. */
function useAtlas() {
  const [, draw] = useReducer((n: number) => n + 1, 0)
  const focus = useRef<string | null>(null)
  const engine = useRef<Atlas | null>(null)
  if (!engine.current) {
    engine.current = new Atlas({
      draw,
      toast,
      focus: (field) => (focus.current = field),
    })
  }
  const atlas = engine.current

  useEffect(() => () => atlas.stop(), [atlas])

  // After a message is sent or a suggestion is picked, the keyboard goes back to the field.
  useEffect(() => {
    if (!focus.current) return
    const el = document.querySelector<HTMLInputElement | HTMLTextAreaElement>(`[data-field="${focus.current}"]`)
    if (!el) return
    focus.current = null
    el.focus({ preventScroll: true })
    el.setSelectionRange(el.value.length, el.value.length)
  })

  return atlas
}

export default function App() {
  const atlas = useAtlas()
  const st = atlas.st
  const c = st.c
  const act = (action: string) => atlas.act(action)

  const [theme, setTheme] = useState<"light" | "dark">("light")
  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  const [collapsed, setCollapsed] = useState(false)

  const page = c.page === "aud" && !st.au ? "atlas" : c.page

  // The plan: closed until it is asked for. A dot on its button says the last answer changed it.
  const rows = clientPlan(c)
  const known = rows.filter((row) => row[1] !== "…").length
  const sig = rows.map((row) => row[1]).join("|")
  const [planOpen, setPlanOpen] = useState(false)
  const [seenSig, setSeenSig] = useState(sig)
  if ((planOpen || !known) && seenSig !== sig) setSeenSig(sig)
  const planNew = !planOpen && seenSig !== sig
  const handoff = useHandoff(c.msgs.length > 0)

  return (
    <div className="flex h-dvh flex-col">
      <PrototypeStrip st={st} onAct={act} />
      <div className="flex min-h-0 flex-1">
        <Sidebar
          collapsed={collapsed}
          onToggle={() => setCollapsed((value) => !value)}
          current={page === "atlas" ? "atlas" : "audiences"}
          onNavigate={(next) => act("page:" + next)}
          onOther={() => act("out")}
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <Header
            theme={theme}
            onToggleTheme={() => setTheme((value) => (value === "light" ? "dark" : "light"))}
            tokens={num(tokNow(c))}
            account={st.acc}
            onAct={act}
          />
          <main
            className="bg-canvas flex min-h-0 flex-1"
            // The list of accounts can be dropped on the conversation.
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault()
              const file = event.dataTransfer.files[0]
              if (file) atlas.dropFile(file.name)
            }}
          >
            {page === "audiences" ? (
              <AudiencesPage st={st} onAct={act} />
            ) : page === "aud" && st.au ? (
              <AudiencePage
                a={st.au}
                history={c.msgs}
                onAct={act}
                onName={(value) => atlas.setName(value)}
                onSearch={(value) => atlas.setSearch(value)}
                onComp={(value) => atlas.setComp("d", value)}
                onAttach={(name) => atlas.dropFile(name)}
              />
            ) : !c.msgs.length || !handoff.shown ? (
              <Start
                leaving={handoff.leaving}
                value={c.comp}
                file={c.file}
                onRemoveFile={() => act("rmfile")}
                onAttach={(name) => atlas.dropFile(name)}
                onChange={(value) => atlas.setComp("c", value)}
                onSend={() => act("send:c")}
                onIdea={(text) => act("fill:" + text)}
              />
            ) : (
              <div className="relative flex min-h-0 flex-1">
                {/* Atlas: one column in the middle of the page, 720px wide. Everything it makes is a card in that column. */}
                <div className={cn("flex min-h-0 min-w-0 flex-1 flex-col", handoff.fresh && "fade-in")}>
                  <Thread
                    // When the audience is ready Atlas says so here, in the message that opens its page's thread too.
                    msgs={c.phase === "done" && st.au ? [...c.msgs, ...st.au.dock] : c.msgs}
                    think={c.phase === "building" ? buildTxt(c) : c.think}
                    // The thread scrolls at the edge of the page; its content keeps to the column.
                    className="px-[max(1.5rem,calc(50%-360px))] pt-8 max-[760px]:px-4"
                    // Once the build starts, the step it is on is a card at the end of the thread.
                    after={
                      c.phase !== "chat" && (
                        <SidePanel mode="inline" c={c} au={c.phase === "done" ? st.au : null} rows={rows} onAct={act} />
                      )
                    }
                  >
                    {c.perm && <GoCard st={st} onAct={act} />}
                  </Thread>
                  <div className="mx-auto w-full max-w-[768px] shrink-0 px-6 pb-6 max-[760px]:px-4 max-[760px]:pb-4">
                    <Composer
                      field="c"
                      value={c.comp}
                      placeholder="Reply to Atlas…"
                      file={c.file}
                      onRemoveFile={() => act("rmfile")}
                      // A file can be attached at any moment: the button never leaves the field.
                      onAttach={(name) => atlas.dropFile(name)}
                      extra={
                        // The plan is not on the page: this button opens it beside the conversation.
                        c.phase === "chat" && (
                          <Button
                            variant="outline"
                            size="xs"
                            className={cn("rounded-full", planOpen && "bg-accent")}
                            aria-expanded={planOpen}
                            onClick={() => setPlanOpen((value) => !value)}
                          >
                            <IconListCheck />
                            Plan
                            <span className="text-muted-foreground font-normal tabular-nums">
                              {known} of {rows.length}
                            </span>
                            {planNew && (
                              <span className="bg-primary size-1.5 rounded-full">
                                <span className="sr-only">Updated by your last answer</span>
                              </span>
                            )}
                          </Button>
                        )
                      }
                      suggestion={
                        // The other answer to a question, one click away: no list of companies, or homes only.
                        c.phase !== "chat" || c.think || c.perm
                          ? undefined
                          : c.q === 2
                            ? { label: "I have no list", onClick: () => act("nofile") }
                            : c.q === 4
                              ? { label: "Home only", onClick: () => act("fill:" + HOME_ONLY) }
                              : undefined
                      }
                      onChange={(value) => atlas.setComp("c", value)}
                      onSend={() => act("send:c")}
                    />
                  </div>
                </div>
                {planOpen && c.phase === "chat" && (
                  <SidePanel mode="panel" onClose={() => setPlanOpen(false)} c={c} au={null} rows={rows} onAct={act} />
                )}
              </div>
            )}
          </main>
        </div>
      </div>
      <Dialogs st={st} onAct={act} />
      <Toaster />
    </div>
  )
}
