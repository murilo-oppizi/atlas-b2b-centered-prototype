import { useEffect, useLayoutEffect, useReducer, useRef, useState } from "react"

import { AudiencePage } from "@/components/atlas/audience"
import { AudiencesPage } from "@/components/atlas/audiences"
import { UploadPage } from "@/components/atlas/upload"
import { Composer, Thread } from "@/components/atlas/chat"
import { Dialogs } from "@/components/atlas/dialogs"
import { GoCard } from "@/components/atlas/go-card"
import { still } from "@/components/atlas/num"
import { SidePanel } from "@/components/atlas/plan"
import { Start } from "@/components/atlas/start"
import { OpsAudience, OpsDialogs } from "@/components/ops/audience"
import { AddClient, AddTokens, RemoveClient } from "@/components/ops/add-client"
import { OpsGoCard } from "@/components/ops/go-card"
import { OpsList } from "@/components/ops/list"
import { Crumbs } from "@/components/ops/parts"
import { PrototypeStrip, type Side, type StripStory } from "@/components/prototype-strip"
import { CoreSidebar } from "@/components/shell/core-sidebar"
import { Header } from "@/components/shell/header"
import { Sidebar } from "@/components/shell/sidebar"
import { Toaster, toast } from "@/components/ui/toast"
import { ACC, Atlas, HOME_ONLY, IDEAS, HOME_OR_OFFICE, JUMPS, JUMP_MENUS, NONE_ASK, NO_ONE_OUT, builtOf, nextOf, nextText, num, refsOf, tokNow, buildTxt, uploadOf, whereOf, type Client } from "@/lib/atlas"
import { OPS_JUMPS, OPS_MENUS, Ops, openOf, opsNext, opsWhere } from "@/lib/ops"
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
      toast: (title, description, error, action) =>
        toast(title, description, error, action && { label: action[1], onClick: () => engine.current?.act(action[0]) }),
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

/** Ready answers to a question of the conversation, one click away: no list of companies, nobody to leave out, or where the letters go. */
function answersOf(c: Client, act: (action: string) => void) {
  if (c.phase !== "chat" || c.think || c.perm) return undefined
  if (c.q === 2) return [{ label: "I have no list", onClick: () => act("nofile") }]
  if (c.q === 4) return [{ label: NO_ONE_OUT.replace(/\.$/, ""), onClick: () => act("answer:" + NO_ONE_OUT) }]
  if (c.q === 5) return [HOME_OR_OFFICE, HOME_ONLY].map((text) => ({ label: text.replace(/\.$/, ""), onClick: () => act("answer:" + text) }))
  return undefined
}

/** A lasting key for each audience object: the same audience keeps its page, another gets a new one. */
const KEYS = new WeakMap<object, number>()
let nextKey = 0
function keyOf(a: object) {
  if (!KEYS.has(a)) KEYS.set(a, nextKey++)
  return KEYS.get(a)
}

const CLIENT_NAMES = Object.fromEntries(JUMPS) as Record<string, string>
const OPS_NAMES = Object.fromEntries(OPS_JUMPS) as Record<string, string>

export default function App() {
  const atlas = useAtlas()
  const st = atlas.st
  const c = st.c
  const act = (action: string) => atlas.act(action)

  // The ops side, in Core: its own engine, and a second engine of the client side for its conversation.
  const [side, setSide] = useState<Side>("client")
  const chat = useAtlas()
  const [, drawOps] = useReducer((n: number) => n + 1, 0)
  const opsRef = useRef<Ops | null>(null)
  // Also made again when the engine's code is replaced while the page is open, so an open page never runs an older engine.
  if (!(opsRef.current instanceof Ops)) opsRef.current = new Ops({ draw: drawOps, toast: (title, description) => toast(title, description), toClient: () => setSide("client") }, chat, atlas)
  const ops = opsRef.current
  useEffect(() => () => ops.stop(), [ops])
  const ost = ops.st
  const oc = chat.st.c
  const chatAct = (action: string) => chat.act(action)
  // An action of the ops side; one that starts with "chat:" is the conversation's own.
  // The first message is not the client's: it is the whole conversation, and ops' engine answers it.
  // That first message plays the whole conversation at once; no client is picked until delivery.
  const oact = (action: string) => (action === "chat:send:c" && !oc.msgs.length ? ops.act("ask") : action.startsWith("chat:") ? chat.act(action.slice(5)) : ops.act(action))
  const ohandoff = useHandoff(side === "ops" && ost.page === "new" && oc.msgs.length > 0)

  const story: StripStory =
    side === "client"
      ? { menus: JUMP_MENUS, names: CLIENT_NAMES, where: whereOf(st), next: nextOf(st), text: (action) => nextText(st, action) }
      : { menus: OPS_MENUS, names: OPS_NAMES, where: opsWhere(ops), next: opsNext(ops), text: (action) => (oc.msgs.length ? nextText(chat.st, action) : oc.comp || IDEAS[0].text) }

  const [theme, setTheme] = useState<"light" | "dark">("light")
  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  const [collapsed, setCollapsed] = useState(false)

  const page = c.page === "aud" && !st.au ? "atlas" : c.page
  // The conversation is about the audience Atlas built, also while its home-only segment is the one on the page.
  const built = builtOf(st)

  // The plan is shown once, in the card that asks for the go; after that it is the first step of the build card.
  const handoff = useHandoff(c.msgs.length > 0)

  return (
    <div className="flex h-dvh flex-col">
      <PrototypeStrip side={side} onSide={setSide} story={story} onAct={side === "client" ? act : oact} onType={(field, value) => (side === "client" ? atlas : chat).setComp(field, value)} />
      {side === "ops" ? (
        <div className="flex min-h-0 flex-1">
          <CoreSidebar
            collapsed={collapsed}
            onToggle={() => setCollapsed((value) => !value)}
            theme={theme}
            onToggleTheme={() => setTheme((value) => (value === "light" ? "dark" : "light"))}
            onAtlas={() => oact("list")}
            onOther={() => oact("out")}
          />
          <main
            data-testid="ops-main"
            className="bg-canvas flex min-h-0 min-w-0 flex-1"
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault()
              const file = event.dataTransfer.files[0]
              if (file && ost.page === "new") chat.dropFile(file.name)
            }}
          >
            {ost.page === "list" ? (
              <OpsList st={ost} onAct={oact} />
            ) : ost.page === "aud" && openOf(ost) ? (
              <OpsAudience st={ost} onAct={oact} onSearch={(value) => ops.setSearch(value)} />
            ) : (
              <div className="flex min-h-0 min-w-0 flex-1 flex-col">
                {/* Where the conversation is in Core. Whose audience it is is said when it is delivered. */}
                <div className="shrink-0 px-10 pt-8 max-[900px]:px-4 max-[900px]:pt-4">
                  <Crumbs items={[["Atlas B2B", () => oact("list")], ["New audience"]]} />
                </div>
                {!oc.msgs.length || !ohandoff.shown ? (
                  <Start
                    title="Which audience do you want to build?"
                    lede="Describe who to reach. You review the plan and the costs before anything runs."
                    leaving={ohandoff.leaving}
                    value={oc.comp}
                    file={oc.file}
                    onRemoveFile={() => chatAct("rmfile")}
                    onAttach={(name) => chat.dropFile(name)}
                    onChange={(value) => chat.setComp("c", value)}
                    onSend={() => oact("chat:send:c")}
                    onIdea={(text) => chatAct("fill:" + text)}
                  />
                ) : (
                  <div className={cn("flex min-h-0 min-w-0 flex-1 flex-col", ohandoff.fresh && "fade-in")}>
                    <Thread msgs={oc.msgs} think={oc.think} className="px-[max(1.5rem,calc(50%-360px))] pt-8 max-[760px]:px-4">
                      {oc.perm && <OpsGoCard st={chat.st} cap={ops.cap} onChat={chatAct} onAct={oact} />}
                    </Thread>
                    <div className="mx-auto w-full max-w-[768px] shrink-0 px-6 pb-6 max-[760px]:px-4 max-[760px]:pb-4">
                      <Composer
                        field="c"
                        value={oc.comp}
                        placeholder="Reply to Atlas…"
                        file={oc.file}
                        onRemoveFile={() => chatAct("rmfile")}
                        onAttach={(name) => chat.dropFile(name)}
                        suggestions={answersOf(oc, chatAct)}
                        onChange={(value) => chat.setComp("c", value)}
                        onSend={() => oact("chat:send:c")}
                      />
                    </div>
                  </div>
                )}
              </div>
            )}
          </main>
        </div>
      ) : (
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
            data-testid="main"
            // While the client is asked whether to stop, the search waits, and so does everything that shows it moving.
            className={cn("bg-canvas flex min-h-0 flex-1", st.modal === "stop" && "[&_*]:[animation-play-state:paused]!")}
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
            ) : page === "csv" ? (
              <UploadPage key={st.csv} u={uploadOf(st, st.csv)} onAct={act} />
            ) : page === "aud" && st.au ? (
              <AudiencePage
                // Each audience is a page of its own: one does not keep another's state. Keyed by the
                // audience itself, so making a segment from it leaves its page (and its scroll) as it is.
                key={keyOf(st.au)}
                a={st.au}
                history={st.au.seg ? undefined : c.msgs}
                segAt={st.au.seg ? -1 : st.others.findIndex((x) => x.seg)}
                balance={c.tokens}
                account={ACC[st.acc].n}
                onAct={act}
                onName={(value) => atlas.setName(value)}
                onSearch={(value) => atlas.setSearch(value)}
                onComp={(value) => atlas.setComp("d", value)}
                onAttach={(name) => atlas.dropFile(name)}
              />
            ) : !c.msgs.length || !handoff.shown ? (
              <Start
                free={c.free}
                audiences={refsOf(st)}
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
              <div className="relative flex min-h-0 min-w-0 flex-1">
                {/* Atlas: one column in the middle of the page, 720px wide. Everything it makes is a card in that column. */}
                <div className={cn("flex min-h-0 min-w-0 flex-1 flex-col", handoff.fresh && "fade-in")}>
                  <Thread
                    msgs={c.msgs}
                    // When the audience is ready Atlas says so under the card, in the message that opens its page's thread too:
                    // the result first, then its word on it and its question, right over the field.
                    closing={c.err === "empty" ? NONE_ASK : c.phase === "done" && built ? built.dock : undefined}
                    // A paused build is doing nothing: no line says it is.
                    think={c.phase === "building" ? !c.pause && buildTxt(c) : c.think}
                    // The thread scrolls at the edge of the page; its content keeps to the column.
                    className="px-[max(1.5rem,calc(50%-360px))] pt-8 max-[760px]:px-4"
                    // Once the build starts, the step it is on is a card at the end of the thread.
                    after={
                      (c.phase !== "chat" || c.err === "empty") && (
                        <SidePanel mode="inline" c={c} au={c.phase === "done" ? built : null} own={!!ACC[st.acc].own} onAct={act} />
                      )
                    }
                  >
                    {c.perm && <GoCard st={st} onAct={act} />}
                  </Thread>
                  <div className="mx-auto w-full max-w-[768px] shrink-0 px-6 pb-6 max-[760px]:px-4 max-[760px]:pb-4">
                    <Composer
                      field="c"
                      value={c.comp}
                      audiences={refsOf(st)}
                      placeholder="Reply to Atlas…"
                      file={c.file}
                      onRemoveFile={() => act("rmfile")}
                      // A file can be attached at any moment: the button never leaves the field.
                      onAttach={(name) => atlas.dropFile(name)}
                      suggestions={answersOf(c, act)}
                      onChange={(value) => atlas.setComp("c", value)}
                      onSend={() => act("send:c")}
                    />
                  </div>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
      )}
      {side === "client" ? <Dialogs st={st} onAct={act} /> : (
        <>
          <OpsDialogs st={ost} onAct={oact} />
          <AddClient st={ost} onAct={oact} />
          <AddTokens st={ost} onAct={oact} />
          <RemoveClient st={ost} onAct={oact} />
        </>
      )}
      <Toaster />
    </div>
  )
}
