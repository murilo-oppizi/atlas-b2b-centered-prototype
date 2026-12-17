import { IconAlertTriangle, IconArrowDown, IconArrowUp, IconCheck, IconLoader2, IconPaperclip, IconPlayerPause, IconX } from "@tabler/icons-react"
import { useEffect, useLayoutEffect, useReducer, useRef, useState } from "react"

import { MentionButton, MentionList, MentionMirror, WithRefs, namedIn, useMention, type AudienceRef } from "@/components/atlas/mention"
import { Attachment } from "@/components/ui/attachment"
import { Bubble } from "@/components/ui/bubble"
import { Button } from "@/components/ui/button"
import { Marker } from "@/components/ui/marker"
import type { Msg } from "@/lib/atlas"
import { MOTION } from "@/lib/motion"
import { cn } from "@/lib/utils"

/** "target-accounts-q1.csv · 50 rows" is a file name and what it holds. */
export function FileChip({ file, action, error, className }: { file: string; action?: React.ReactNode; error?: boolean; className?: string }) {
  const [name, meta] = file.split(" · ")
  return <Attachment name={name} meta={meta} action={action} error={error} className={className} />
}

/*
 * When each message was sent: the moment it first appeared in a thread. The engine's messages
 * carry no time, and a message keeps its object for as long as it is in the conversation.
 */
const SENT = new WeakMap<Msg, number>()
function sentAt(m: Msg) {
  let at = SENT.get(m)
  if (at === undefined) SENT.set(m, (at = Date.now()))
  return at
}

function agoText(at: number) {
  const minutes = Math.floor((Date.now() - at) / 60000)
  if (minutes < 1) return "Just now"
  if (minutes < 60) return minutes === 1 ? "1 minute ago" : `${minutes} minutes ago`
  const hours = Math.floor(minutes / 60)
  return hours === 1 ? "1 hour ago" : `${hours} hours ago`
}

/** "2 minutes ago", kept current while the thread is open. */
function Ago({ at }: { at: number }) {
  const [, tick] = useReducer((n: number) => n + 1, 0)
  useEffect(() => {
    const id = setInterval(tick, 20000)
    return () => clearInterval(id)
  }, [])
  return <time dateTime={new Date(at).toISOString()}>{agoText(at)}</time>
}

/*
 * Atlas's answers are written out word by word, as an assistant's answers are, and only when
 * they arrive: a message is "live" if it came into a thread by itself (or with its marker), and
 * "still" if it came with a whole conversation, as after a jump on the prototype strip. The
 * choice is made once, the first time a thread shows the message.
 */
const LIVE = new WeakMap<Msg, boolean>()
const WRITTEN = new WeakSet<Msg>()
const PROGRESS = new WeakMap<Msg, number>()
const IDS = new WeakMap<Msg, number>()
let lastId = 0
function idOf(m: Msg) {
  let id = IDS.get(m)
  if (id === undefined) IDS.set(m, (id = ++lastId))
  return id
}

const WORD_MS = 45
const noMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

/** The first `n` words of `text`, each fading in as it arrives. */
function Words({ text, n }: { text: string; n: number }) {
  return text
    .split(" ")
    .slice(0, n)
    .map((word, i) => (
      <span key={i} className="word-in">
        {word}{" "}
      </span>
    ))
}

type AtlasMsg = Extract<Msg, { k: "a" }>

/** Atlas's answer, with as many of its words as have been written so far. */
function AtlasText({ m, onWritten }: { m: AtlasMsg; onWritten: () => void }) {
  const parts = [...m.p, ...(m.list ?? [])]
  const sizes = parts.map((part) => part.split(" ").length)
  const total = sizes.reduce((a, b) => a + b, 0)
  // Decided when the message is first drawn, and kept: it stays a row of words to the end.
  const [live] = useState(() => LIVE.get(m) === true && !WRITTEN.has(m) && !noMotion())
  // A thread that is left and opened again goes on from the word it had reached.
  const [shown, setShown] = useState(() => (live ? (PROGRESS.get(m) ?? 0) : total))
  const done = shown >= total

  useEffect(() => {
    if (!live || done) return
    const id = setInterval(() => setShown((n) => Math.min(total, n + 1)), WORD_MS)
    return () => clearInterval(id)
  }, [live, done, total])

  useEffect(() => {
    if (!live) return
    PROGRESS.set(m, shown)
    if (done) {
      WRITTEN.add(m)
      onWritten()
    }
  }, [shown, done, live, m, onWritten])

  // How many words of each part are out: the parts fill one after the other.
  let left = shown
  const out = sizes.map((size) => {
    const n = Math.min(size, left)
    left -= n
    return n
  })
  const items = m.list ?? []
  const listOut = out.slice(m.p.length)

  return (
    <>
      {m.p.map((p, i) => out[i] > 0 && <p key={i}>{live ? <Words text={p} n={out[i]} /> : p}</p>)}
      {items.length > 0 && listOut[0] > 0 && (
        <ul className="list-disc pl-5">
          {items.map((li, i) => listOut[i] > 0 && <li key={i}>{live ? <Words text={li} n={listOut[i]} /> : li}</li>)}
        </ul>
      )}
    </>
  )
}

function MsgView({ m, onWritten }: { m: Msg; onWritten: () => void }) {
  const time = <Ago at={sentAt(m)} />
  if (m.k === "u")
    return (
      <Bubble variant="outline" align="end" className="fade-rise" time={time}>
        {/* One box for the whole text: the bubble stacks its children, and a name is part of the sentence. */}
        <span>
          <WithRefs text={m.text} refs={m.refs} />
        </span>
        {m.file && <FileChip file={m.file} error={m.bad} />}
      </Bubble>
    )
  if (m.k === "done")
    return (
      <Marker
        className="fade-rise"
        icon={m.icon === "pause" ? <IconPlayerPause /> : m.icon === "alert" ? <IconAlertTriangle /> : m.no ? <IconX /> : <IconCheck />}
      >
        {m.text}
      </Marker>
    )
  if (m.k === "n") return <p className="text-muted-foreground text-xs">{m.text}</p>
  return (
    <Bubble variant="ghost" className={LIVE.get(m) ? undefined : "fade-rise"} time={time}>
      <AtlasText m={m} onWritten={onWritten} />
    </Bubble>
  )
}

/**
 * The conversation. It follows its last message, also while one is being written, for as long as
 * the reader is at the end of it. Scrolled up to read, they are left there, and a button brings
 * them back to the latest.
 */
export function Thread({
  msgs,
  think,
  children,
  after,
  closing,
  className,
}: {
  msgs: Msg[]
  /** What Atlas says under the card that closes the thread: its last word on the result, and its question, right over the field. */
  closing?: Msg[]
  /** What closes the thread, under everything else: the card of the step the build is on. */
  after?: React.ReactNode
  /** Atlas is working: true for "Thinking…", or the step it is on, shown as a marker with a spinner. */
  think: boolean | string
  /** What follows the last message: the card that asks for the go. */
  children?: React.ReactNode
  className?: string
}) {
  const box = useRef<HTMLDivElement>(null)
  const [, redraw] = useReducer((n: number) => n + 1, 0)

  // Decide, once, how each message that is new to a thread comes in. Safe to run on every
  // render: a message that has its answer is skipped.
  const fresh = (closing ? [...msgs, ...closing] : msgs).filter((m) => !LIVE.has(m))
  for (const m of fresh) LIVE.set(m, m.k === "a" && fresh.length <= 2)

  // The card that asks for the go waits for the sentence above it to be written.
  const writing = msgs.some((m) => LIVE.get(m) && !WRITTEN.has(m)) && !noMotion()
  const tail = !!children && !writing

  const last = msgs[msgs.length - 1]
  const asking = tail && last?.k === "a" ? last : null
  const head = asking ? msgs.slice(0, -1) : msgs

  // Markers in a row are kept together; the step that is running now is the last line of that list.
  const groups: (Msg | Msg[])[] = []
  for (const m of head) {
    const prev = groups[groups.length - 1]
    if (m.k === "done" && Array.isArray(prev)) prev.push(m)
    else groups.push(m.k === "done" ? [m] : m)
  }
  const tailGroup = groups[groups.length - 1]
  const lastGroup = Array.isArray(tailGroup) && !asking ? tailGroup : null
  const running = typeof think === "string" && (
    // The same line as a finished step, with a spinner where the check will be. Its numbers change
    // many times a second, so it is not read out; the finished step is.
    <Marker
      key="running"
      icon={<IconLoader2 className="animate-spin" />}
      className={cn("tabular-nums", !lastGroup && "not-first:mt-3")}
      aria-live="off"
    >
      {think}
    </Marker>
  )

  // Once the card that asked for the go is answered it does not just vanish: it is kept for the
  // third of a second it takes to fold away, under the line that records the answer.
  const had = useRef<React.ReactNode>(null)
  const fold = useRef(0)
  const [leaving, setLeaving] = useState<React.ReactNode>(null)
  useEffect(() => () => clearTimeout(fold.current), [])
  useLayoutEffect(() => {
    if (!children && had.current && !noMotion()) {
      setLeaving(had.current)
      fold.current = window.setTimeout(() => setLeaving(null), MOTION.slow + 20)
    }
    had.current = children || null
  })

  // Whether the reader is at the end of the thread, and whether something arrived while they were not.
  const stick = useRef(true)
  const [away, setAway] = useState(false)
  const follow = () => {
    const el = box.current
    if (!el) return
    if (stick.current) el.scrollTop = el.scrollHeight
    else setAway(true)
  }
  const sent = msgs[msgs.length - 1]?.k === "u"

  useEffect(() => {
    // What the reader sends themselves is always brought into view.
    if (sent) stick.current = true
    follow()
  }, [msgs.length, !!think, tail, !!after, closing?.length])

  // While an answer is written the thread grows a word at a time: follow it.
  useEffect(() => {
    const el = box.current
    if (!el) return
    const watch = new MutationObserver(follow)
    watch.observe(el, { childList: true, subtree: true })
    return () => watch.disconnect()
  }, [])

  return (
    <div data-testid="chat-thread"
      ref={box}
      onScroll={(event) => {
        const el = event.currentTarget
        stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 48
        if (stick.current) setAway(false)
      }}
      className={cn("quiet-scrollbar flex min-h-0 w-full flex-1 flex-col gap-6 overflow-y-auto pb-8", className)}
      aria-live="polite"
    >
      {groups.map((g) =>
        Array.isArray(g) ? (
          // Markers that follow each other are one list: the history of what was done, step by step.
          // The message above shows its time in the space over the list, on the same left edge, so
          // that space is 36px, as it is over a card: the time then has 16px under it, not 4.
          <div key={"g" + idOf(g[0])} className="flex shrink-0 flex-col gap-2.5 not-first:mt-3">
            {g.map((m) => (
              <MsgView key={idOf(m)} m={m} onWritten={redraw} />
            ))}
            {g === lastGroup && running}
          </div>
        ) : (
          <MsgView key={idOf(g)} m={g} onWritten={redraw} />
        )
      )}
      {!lastGroup && running}
      {asking && (
        // Atlas's last answer and the card that comes with it are one turn. The time belongs to
        // the message, so it shows under the text; the wider gap leaves it 16px above the card.
        <div className="flex shrink-0 flex-col gap-9">
          <MsgView key={idOf(asking)} m={asking} onWritten={redraw} />
          {children}
        </div>
      )}
      {think === true && <p className="think-blink text-muted-foreground shrink-0 text-sm">Thinking…</p>}
      {tail && !asking && children}
      {after}
      {/* Atlas's last word on the result, under the card and right over the field, 24px apart as any two rows are. */}
      {closing?.map((m) => (
        <MsgView key={idOf(m)} m={m} onWritten={redraw} />
      ))}
      {leaving && (
        <div className="card-out" aria-hidden="true">
          {/* A plain box between the two: the card's own padding would keep the row from folding to nothing. */}
          <div>{leaving}</div>
        </div>
      )}
      {away && (
        // Pinned to the bottom of what is visible, and no taller than nothing: it takes no room in the thread.
        <div className="sticky bottom-0 -mt-6 flex h-0 shrink-0 justify-center">
          <Button
            variant="outline"
            size="xs"
            className="fade-rise absolute bottom-0 rounded-full shadow-sm"
            onClick={() => {
              stick.current = true
              setAway(false)
              box.current?.scrollTo({ top: box.current.scrollHeight, behavior: "smooth" })
            }}
          >
            <IconArrowDown />
            Latest
          </Button>
        </div>
      )}
    </div>
  )
}

/**
 * Attaches a file to the message: a Ghost icon button beside Send, the same size. It is in the
 * field for the whole conversation, since a client may send their list with any message, not
 * only when Atlas asks for it. It opens the system's file picker.
 */
export function AttachButton({ size, onPick }: { size: "icon-sm" | "icon-xs"; onPick: (name: string) => void }) {
  const input = useRef<HTMLInputElement>(null)
  return (
    <>
      <input
        ref={input}
        type="file"
        accept=".csv,.xlsx,.xls,.txt"
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0]
          if (file) onPick(file.name)
          // The same file can be picked again after it was removed.
          event.target.value = ""
        }}
      />
      <Button
        variant="ghost"
        size={size}
        className="text-muted-foreground hover:text-foreground"
        aria-label="Attach a file"
        title="Attach a file"
        onClick={() => input.current?.click()}
      >
        <IconPaperclip />
      </Button>
    </>
  )
}

/** Send: filled with the primary colour once there is something to send, muted before. */
export function SendButton({ size, ready, onClick }: { size: "icon-sm" | "icon-xs"; ready: boolean; onClick: () => void }) {
  return (
    <Button
      size={size}
      aria-label="Send"
      onClick={onClick}
      className={ready ? undefined : "bg-muted text-muted-foreground hover:bg-muted"}
    >
      <IconArrowUp />
    </Button>
  )
}

/** The field the client answers in. Enter sends. */
export function Composer({
  field,
  value,
  placeholder,
  file,
  onRemoveFile,
  suggestions,
  extra,
  audiences,
  onAttach,
  onChange,
  onSend,
}: {
  /** The audiences that can be named with "@". */
  audiences?: AudienceRef[]
  /** A small control above the field, before the suggestion: the button that opens the plan. */
  extra?: React.ReactNode
  field: "c" | "d"
  value: string
  placeholder: string
  file?: string | null
  /** Takes the attached file off the message. */
  onRemoveFile?: () => void
  /** Ready-made answers, offered as small buttons above the field. */
  suggestions?: { label: string; onClick: () => void }[]
  /** Attaches a file to the message. The button is there whenever a file can be taken. */
  onAttach?: (name: string) => void
  onChange: (value: string) => void
  onSend: () => void
}) {
  const mention = useMention(value, onChange, audiences)
  const input = useRef<HTMLInputElement>(null)
  const named = namedIn(value, audiences)
  return (
    <div data-testid="composer" className="flex w-full shrink-0 flex-col items-start gap-3">
      {(extra || suggestions?.length) && (
        // The room for the last message's time is the thread's own: 32px under it, whatever comes next.
        <div className="flex w-full flex-wrap items-center gap-2">
          {extra}
          {suggestions?.map((s) => (
            <Button key={s.label} variant="outline" size="xs" className="fade-rise rounded-full" onClick={s.onClick}>
              {s.label}
            </Button>
          ))}
        </div>
      )}
    <div
      className={cn(
        "bg-outline-bg border-input relative flex w-full shrink-0 flex-col gap-2 rounded-md border py-1.5 pr-1.5 pl-3 shadow-xs",
        "transition-[border-color,box-shadow] duration-fast focus-within:border-ring focus-within:shadow-[var(--ds-shadow-xs),var(--ds-focus-default)]"
      )}
    >
      <MentionList m={mention} side="top" />
      {file && (
        <FileChip
          className="mt-0.5"
          file={file}
          action={
            onRemoveFile && (
              <Button variant="ghost" size="icon-2xs" aria-label="Remove file" onClick={onRemoveFile}>
                <IconX />
              </Button>
            )
          }
        />
      )}
      <div className="flex items-center gap-1">
      <div className="relative flex min-w-0 flex-1">
      {named.length > 0 && <MentionMirror value={value} names={named} field={input} className="flex items-center text-sm whitespace-pre" />}
      <input
        ref={input}
        type="text"
        data-field={field}
        aria-label="Message to Atlas"
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (mention.onKeyDown(event)) return
          if (event.key === "Enter" && !event.nativeEvent.isComposing) {
            event.preventDefault()
            onSend()
          }
        }}
        className={cn("placeholder:text-muted-foreground relative h-7 min-w-0 flex-1 bg-transparent text-sm outline-none", named.length > 0 && "caret-foreground text-transparent")}
      />
      </div>
        {audiences && <MentionButton size="icon-xs" field={field} onClick={mention.start} />}
        {/* On the field's own line: attach a file, in Ghost, then send, both 28px. */}
        {onAttach && <AttachButton size="icon-xs" onPick={onAttach} />}
        <SendButton size="icon-xs" ready={!!value.trim() || !!file} onClick={onSend} />
      </div>
    </div>
    </div>
  )
}

/** Label and value, one pair per line: the lines of the go card and of the dialogs. */
export function DetailRows({ rows }: { rows: [string, React.ReactNode][] }) {
  return (
    <dl className="flex flex-col">
      {rows.map(([label, value]) => (
        <div key={label} className="grid grid-cols-[120px_minmax(0,1fr)] gap-4 border-t py-2 text-sm">
          <dt className="text-muted-foreground">{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}
