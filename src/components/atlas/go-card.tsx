import { IconBuilding, IconCircleCheckFilled, IconCoins, IconHome, IconUsers, IconWallet } from "@tabler/icons-react"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { ACC, SC, num, type State } from "@/lib/atlas"
import { cn } from "@/lib/utils"

/** With too few tokens: one of the two numbers above the bar. A small label, the number, and a line about it. */
function Figure({
  label,
  value,
  note,
  right,
  dot,
}: {
  label: string
  value: string
  note?: string
  right?: boolean
  /** The colour of this number's part of the bar, as a class; none when the number is the whole bar. */
  dot?: string
}) {
  return (
    <div className={cn("flex min-w-0 flex-col", right && "items-end text-right")}>
      <dt className="text-muted-foreground flex items-center gap-1.5 text-xs">
        {dot && <i className={cn("size-2 shrink-0 rounded-full", dot)} />}
        {label}
      </dt>
      <dd className="mt-0.5 text-2xl leading-8 font-semibold tracking-tight tabular-nums">{value}</dd>
      {note && <dd className="text-muted-foreground text-xs">{note}</dd>}
    </div>
  )
}

/** One thing known about the audience: an icon in a muted tile, a short title, and a line under it. */
function Item({ icon, title, note }: { icon: React.ReactNode; title: string; note: string }) {
  return (
    <li className="flex items-center gap-3">
      <span className="bg-muted text-muted-foreground flex size-8 shrink-0 items-center justify-center rounded-md [&_svg]:size-4">
        {icon}
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="text-sm font-medium">{title}</span>
        <span className="text-muted-foreground text-xs">{note}</span>
      </span>
    </li>
  )
}

/**
 * A secondary fact of the card: a small label with a 14px icon before it, in the same grey, then
 * the value in medium weight and a line about it. The icon is part of the label's line, so the
 * fact keeps its three lines.
 */
function Fact({ icon, label, value, note }: { icon: React.ReactNode; label: string; value: string; note: string }) {
  return (
    <div className="flex min-w-0 flex-col">
      <dt className="text-muted-foreground flex items-center gap-1 text-xs [&_svg]:size-3.5 [&_svg]:shrink-0">
        {icon}
        {label}
      </dt>
      <dd className="text-sm font-medium tabular-nums">{value}</dd>
      <dd className="text-muted-foreground text-xs">{note}</dd>
    </div>
  )
}

/**
 * The final go, at the end of the conversation. It is everything the client agrees to, in one
 * place: the estimate as the one large figure, and under it three items with an icon each (the
 * companies, the people, where the letters go), then the cost and the balance after under a line,
 * and the cost once more on the button, where the client commits to it. The audience is here
 * although the Plan panel has it too: the go is given on this card, so what is built must be
 * read on it. The estimate and the cost are only here; the Plan panel has neither.
 *
 * With too few tokens the card is about the cost, since that is what stops the build: the balance
 * and the cost are the two large figures above one bar that is the cost. The balance fills it in
 * brand/border as far as it goes, and what is missing is an empty part with a dashed red outline,
 * named "Shortfall" right under it; the card offers to buy tokens.
 */
export function GoCard({ st, onAct }: { st: State; onAct: (action: string) => void }) {
  const c = st.c
  const s = SC[c.sc]
  const miss = s.tok - c.tokens
  const short = miss > 0
  const own = ACC[st.acc].own
  const cost = "~" + s.tok + " tokens"
  const perPerson = "1 token per person found" + (own ? ", at cost (our own account)" : "")
  const gap = "border-destructive bg-destructive/10 border border-dashed"
  // How far the balance goes towards the cost, when it is short.
  const filled = Math.round((100 * c.tokens) / s.tok)

  return (
    <Card className="fade-rise shrink-0 gap-4">
      {short ? (
        <>
          <div className="flex flex-col gap-1">
            <h3 className="text-base font-medium">Insufficient token balance</h3>
            <p className="text-muted-foreground text-sm">
              This audience requires {cost}. Your balance is {num(c.tokens)} tokens.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <dl className="flex items-start justify-between gap-6">
              <Figure label="Current balance" value={num(c.tokens) + " tokens"} dot="bg-brand-border" />
              <Figure label="Cost of this audience" value={cost} note={perPerson} right />
            </dl>
            <div role="img" aria-label={`Your balance covers ${filled}% of the cost`} className="flex h-2 gap-0.5">
              <div className="bg-brand-border h-full rounded-full" style={{ width: filled + "%" }} />
              <div className={cn("h-full flex-1 rounded-full", gap)} />
            </div>
            <p className="flex items-center justify-end gap-1.5 text-sm">
              <i className={cn("size-2 shrink-0 rounded-full", gap)} />
              <span className="text-muted-foreground">Shortfall</span>{" "}
              <span className="text-destructive font-medium tabular-nums">~{num(miss)} tokens</span>
            </p>
          </div>
        </>
      ) : (
        <>
          <h3 className="text-base font-medium">Build this audience?</h3>
          <div className="flex flex-col">
            <p className="text-muted-foreground text-xs">Estimated audience</p>
            {/* The same number as the cost, since a token is a person found: the two figures agree. */}
            <p className="text-2xl leading-8 font-semibold tracking-tight tabular-nums">{s.est}</p>
          </div>
          {/* Under the headline, two columns in the wide thread: what the audience is made of on the left, what it costs on the right. They stack when narrow. */}
          <div className="grid grid-cols-[minmax(0,1fr)_220px] gap-x-6 gap-y-4 max-[640px]:grid-cols-1">
          {/* Three items: where, who, and where the letters go. */}
          <ul className="flex min-w-0 flex-col gap-3">
            <Item icon={<IconBuilding />} title="50 companies" note="United States" />
            <Item icon={<IconUsers />} title={s.lvl} note="Marketing, brand, communications, growth" />
            {/* The client's answer to Atlas's last question. */}
            {c.mode === "home" ? (
              <Item icon={<IconHome />} title="Home address only" note="No letter when the match is not certain" />
            ) : (
              <Item icon={<IconHome />} title="Home address first" note="Office when the match is not certain" />
            )}
          </ul>
          <dl className="flex flex-col gap-4 border-l pl-6 max-[640px]:flex-row max-[640px]:gap-6 max-[640px]:border-t max-[640px]:border-l-0 max-[640px]:pt-4 max-[640px]:pl-0">
            <Fact icon={<IconCoins />} label="Cost" value={cost} note={perPerson} />
            <Fact icon={<IconWallet />} label="Balance after" value={"~" + num(c.tokens - s.tok) + " tokens"} note={"of " + num(c.tokens) + " today"} />
          </dl>
          </div>
        </>
      )}

      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t pt-4">
        <p className="text-muted-foreground flex min-w-0 items-center gap-1.5 text-xs">
          <IconCircleCheckFilled className="text-success-solid size-4 shrink-0" />
          <span>
            <span className="text-foreground font-medium">Address matching</span> is included in your plan at no extra cost
          </span>
        </p>
        <div className="ml-auto flex gap-2">
          <Button variant="outline" onClick={() => onAct("deny")}>
            Cancel
          </Button>
          {short ? (
            <Button onClick={() => onAct("tokens")}>Buy tokens</Button>
          ) : (
            <Button onClick={() => onAct("allow")}>Build for {cost}</Button>
          )}
        </div>
      </div>
    </Card>
  )
}
