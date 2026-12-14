import { IconBuilding, IconChevronDown, IconCoins, IconGift, IconHome, IconUsers, IconWallet } from "@tabler/icons-react"
import { useId, useState } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ACC, estOf, limOf, limRange, levelsOf, num, shortOf, type Client, type State } from "@/lib/atlas"
import { cn } from "@/lib/utils"

/**
 * One thing known about the audience: an icon in a muted tile, a short title, and a line under it.
 * With `more`, the item holds further conditions than its line says: the line ends with how many,
 * and the item opens on all of them, one to a line. Closed, every item is the same height, however
 * much the plan holds.
 */
export function Item({
  icon,
  title,
  note,
  more,
  warn,
}: {
  icon: React.ReactNode
  title: string
  note?: string
  /** The conditions the line does not say. */
  more?: string[]
  /** It needs the client's attention. */
  warn?: boolean
}) {
  const [open, setOpen] = useState(false)
  const tile = (
    <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-md [&_svg]:size-4", warn ? "bg-warning-subtle text-warning-solid" : "bg-muted text-muted-foreground")}>
      {icon}
    </span>
  )
  if (!more?.length)
    return (
      <li className="flex items-center gap-3">
        {tile}
        <span className="flex min-w-0 flex-col">
          <span className="truncate text-sm font-medium">{title}</span>
          {/* One line: what does not fit is cut, and read in full when pointed at. */}
          {note && (
            <span className="text-muted-foreground truncate text-xs" title={note}>
              {note}
            </span>
          )}
        </span>
      </li>
    )
  return (
    <li className="flex flex-col">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="focus-ring -m-1 flex cursor-pointer items-center gap-3 rounded-md p-1 text-left">
        {tile}
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-sm font-medium">{title}</span>
          {/* The short line is for the closed item: open, it folds away as the full lines come in under it, so nothing is said twice. */}
          <span
            className={cn(
              "grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none",
              open ? "grid-rows-[0fr] opacity-0" : "grid-rows-[1fr] opacity-100",
            )}
          >
            <span className="text-muted-foreground flex min-h-0 min-w-0 gap-1 overflow-hidden text-xs">
              <span className="truncate">{note}</span>
              <span className="shrink-0">· {more.length} more</span>
            </span>
          </span>
        </span>
        <IconChevronDown className={cn("text-muted-foreground size-4 shrink-0 transition-transform duration-200 ease-out motion-reduce:transition-none", open && "rotate-180")} />
      </button>
      {/*
        Under the title, in line with it: every condition in full, one to a line. The row grows to
        its height and back, so the items under it move with it and nothing jumps.
      */}
      <div
        inert={!open}
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none",
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        )}
      >
        <ul className="text-muted-foreground flex min-h-0 flex-col gap-1 overflow-hidden pl-11 text-xs">
          {[note, ...more].filter(Boolean).map((line, i) => (
            <li key={line} className={cn(i === 0 && "pt-1")}>
              {line}
            </li>
          ))}
        </ul>
      </div>
    </li>
  )
}

const FUNCTIONS = "Marketing, brand, communications, growth"

/**
 * One of the card's two panels, as the stages of the build and the figures of the audience are:
 * what it is, its number large with its unit, then what belongs to it.
 */
function Panel({ label, value, unit, tag, children }: { label: string; value: string; unit: React.ReactNode; /** A badge on the label's line, at the right. */ tag?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-3 rounded-lg border p-4">
      {/* The badge is on the label's line, at its right: the line keeps its height with or without it. */}
      <div className="flex h-5 items-center justify-between gap-2">
        <p className="text-muted-foreground truncate text-sm">{label}</p>
        {tag}
      </div>
      <p className="flex h-9 items-baseline gap-2">
        <span className="text-3xl leading-9 font-semibold tracking-tight tabular-nums">{value}</span>
        <span className="text-muted-foreground truncate text-sm">{unit}</span>
      </p>
      {children}
    </div>
  )
}

/**
 * The most tokens a build may take: its name and its value on one line, and a range the client
 * drags under it, from nothing to their whole balance. Without `onChange` it is only shown.
 */
export function Limit({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  onChange?: (value: number) => void
}) {
  const id = useId()
  const at = max <= min ? 100 : (100 * (Math.min(value, max) - min)) / (max - min)
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <label htmlFor={id} className="font-medium">
          {label}
        </label>
        <output htmlFor={id} className="font-medium tabular-nums">
          {num(value)} tokens
        </output>
      </div>
      <input
        id={id}
        type="range"
        className="limit-range"
        style={{ "--at": at + "%" } as React.CSSProperties}
        min={min}
        max={max}
        step={10}
        value={Math.min(value, max)}
        disabled={!onChange || max <= min}
        aria-valuetext={num(value) + " tokens"}
        onChange={(e) => onChange?.(Number(e.target.value))}
      />
    </div>
  )
}

/**
 * The plan, as two panels side by side: the estimate with three items under it (the companies,
 * the people, where the letters go), and the cost with the balance after it. It is what the
 * client agrees to on the final go, and what the Plan step shows again once the build has started:
 * one component, so the two never differ. `balance` is the balance the cost is taken from.
 */
export function PlanPanels({ c, own, balance, onAct }: { c: Client; own: boolean; balance: number; /** On the final go, where the limit can be moved. */ onAct?: (action: string) => void }) {
  const est = estOf(c)
  // Once the build has started its limit is the one of the go.
  const lim = onAct ? limOf(c) : (c.lim ?? limOf(c))
  const range = limRange(c)
  // On the final go, with fewer tokens than the estimate.
  const short = !!onAct && shortOf(c)
  return (
    <div className="grid grid-cols-2 gap-3 max-[640px]:grid-cols-1">
      {/* The same number as the cost, since a token is a person found: the two figures agree. */}
      <Panel label="Estimated audience" value={"~" + num(est)} unit="people">
        {/*
          Three items, whatever the plan: where, who, and where the letters go. A further condition
          is not a row of its own: it belongs to the item it is about, which opens on it.
        */}
        <ul className="flex min-w-0 flex-col gap-3 border-t pt-3">
          <Item icon={<IconBuilding />} title="50 companies" note={c.like ? "Similar to " + c.like : "United States"} />
          {/* An audience the client named with "@" is a rule about the people: it is one of this item's conditions, read when the item is opened. */}
          <Item icon={<IconUsers />} title={levelsOf(c)} note={FUNCTIONS} more={c.excl ? ["Without " + c.excl] : undefined} />
          {/* The client's answer to Atlas's last question. */}
          {c.mode === "home" ? (
            <Item icon={<IconHome />} title="Home address only" note="No letter when the match is not certain" />
          ) : (
            <Item icon={<IconHome />} title="Home address first" note="Office when the match is not certain" />
          )}
        </ul>
      </Panel>
      {/*
        The other panel is built as the first: a label, the number large, then what belongs to it.
        Here the number is the cost; under a line, what a token buys and the balance after, with the
        balance as a bar (filled with what is left, the pale end is what this build takes).
      */}
      {c.free ? (
        // The client's first audience: the cost is "Free", with what it would have been struck out
        // beside it. The balance is whole before and after, so its bar is full.
        <Panel label="Estimated cost" value="Free" unit={<s>{"~" + num(est) + " tokens"}</s>}>
          <div className="flex min-w-0 flex-col gap-3 border-t pt-3">
            <ul className="flex min-w-0 flex-col gap-3">
              <Item icon={<IconGift />} title="Your first audience is free" />
              <Item icon={<IconWallet />} title={num(balance) + " tokens left after"} note="Your balance is not used" />
            </ul>
            <div role="img" aria-label="Your whole balance is left after this build" className="flex h-2">
              <div className="bg-primary h-full w-full rounded-full" />
            </div>
          </div>
        </Panel>
      ) : (
      <Panel
        label="Estimated cost"
        value={"~" + num(est)}
        unit="tokens"
        // The balance does not cover the estimate: said on the line of the label.
        tag={
          short && (
            <Badge variant="warning">
              <IconWallet className="size-3" />
              {num(balance)} in your balance
            </Badge>
          )
        }
      >
        <div className="flex min-w-0 flex-col gap-3 border-t pt-3">
          <ul className="flex min-w-0 flex-col gap-3">
            <Item icon={<IconCoins />} title="1 token per person found" note={"Address matching included" + (own ? " · at cost (our own account)" : "")} />
          </ul>
          {/*
            The estimate is a guess; this is the most the build can take. The search waits when it gets there.
            With a balance under the estimate the card is the same: the range ends at the balance, as it always does.
          */}
          <Limit
            label="Spending limit"
            value={lim}
            min={onAct ? range.min : Math.min(lim, range.min)}
            max={onAct ? range.max : Math.max(lim, range.max)}
            onChange={onAct && ((v) => onAct("lim:" + v))}
          />
        </div>
      </Panel>
      )}
    </div>
  )
}

/**
 * The final go, at the end of the conversation. It is everything the client agrees to, in one
 * place, in two panels side by side: the estimate with three items under it (the companies, the
 * people, where the letters go), and the cost and the balance after, with a bar that is today's balance, filled with what
 * is left once this build is taken from it. The cost is once more on the button, where the client commits to it. The audience is here
 * although the Plan panel has it too: the go is given on this card, so what is built must be
 * read on it. The estimate and the cost are only here; the Plan panel has neither.
 *
 * With fewer tokens than the estimate the card is the same, and the build is still offered: the
 * cost panel says how far the balance goes in place of the limit, and buying tokens is the first
 * button. A build started so waits when the tokens run out, as any build does.
 */
export function GoCard({ st, onAct }: { st: State; onAct: (action: string) => void }) {
  const c = st.c
  const short = shortOf(c)
  const own = !!ACC[st.acc].own

  return (
    // The same shell as the cards of the steps: a header over a line, 20px of padding, the actions under a line.
    <section className="fade-rise bg-card shrink-0 rounded-xl border shadow-sm">
      <header className="flex flex-col gap-0.5 border-b px-5 py-4">
        <h3 className="text-base font-medium">Build this audience?</h3>
      </header>
      <div className="px-5 py-5">
        <PlanPanels c={c} own={own} balance={c.tokens} onAct={onAct} />
      </div>

      <div className="flex flex-wrap items-center gap-3 border-t px-5 py-4">
        <div className="ml-auto flex gap-2">
          <Button variant="outline" onClick={() => onAct("deny")}>
            Cancel
          </Button>
          {short ? (
            <>
              <Button data-next="allow" variant="outline" onClick={() => onAct("allow")}>
                {/* All of the balance, unless the client set less on the range. */}
                {limOf(c) < c.tokens ? "Build for up to " + num(limOf(c)) + " tokens" : "Build with " + num(c.tokens) + " tokens"}
              </Button>
              <Button data-next="tokens" onClick={() => onAct("tokens")}>Buy tokens</Button>
            </>
          ) : (
            <Button data-next="allow" disabled={!c.free && limOf(c) === 0} onClick={() => onAct("allow")}>{c.free ? "Build for free" : "Build for up to " + num(limOf(c)) + " tokens"}</Button>
          )}
        </div>
      </div>
    </section>
  )
}
