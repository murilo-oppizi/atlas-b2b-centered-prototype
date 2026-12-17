import { useId } from "react"
import { IconCoins } from "@tabler/icons-react"

import { Item, Panel, PlanPanels } from "@/components/atlas/go-card"
import { Button } from "@/components/ui/button"
import { estOf, num, type State } from "@/lib/atlas"

/** What the providers are expected to cost for this many people, in dollars: the pilot's figure, in proportion. */
const spendFor = (people: number) => Math.round((23.87 * people) / 612)

/**
 * The final go, for Oppizi's own people. The audience is the client's panel, as on the client
 * side; beside it, in place of the token cost, the cost that is Oppizi's own, with the one limit
 * ops sets: the spend at which the run waits and asks. The client's tokens follow from it.
 */
export function OpsGoCard({ st, cap, onChat, onAct }: { st: State; /** The budget cap, in dollars. */ cap: number; /** An action of the conversation: the go refused. */ onChat: (action: string) => void; onAct: (action: string) => void }) {
  const c = st.c
  const id = useId()
  const people = estOf(c)
  const est = spendFor(people)
  // The cap goes no higher than the expected cost: it is set lower to spend less, and find fewer people.
  const max = est
  // A token is a person found, and each person found costs the providers about the same: a run
  // that stops at the cap has found only its share of the people, and charges that many tokens.
  const tokens = cap >= est ? people : Math.round((people * cap) / est)
  return (
    <section data-testid="ops-go-card" className="fade-rise bg-card shrink-0 rounded-xl border shadow-sm">
      <header className="flex flex-col gap-0.5 border-b px-5 py-4">
        <h3 className="text-base font-medium">Build this audience?</h3>
        <p className="text-muted-foreground text-sm">The run pauses at your budget cap, and asks you.</p>
      </header>
      <div className="flex flex-col gap-3 px-5 py-5">
        <PlanPanels
          c={c}
          own={false}
          balance={c.tokens}
          cost={
            <Panel label="Cost to Oppizi" value={"$" + est} unit="provider spend">
              <div className="flex min-w-0 flex-col gap-3 border-t pt-3">
                <div className="flex min-w-0 flex-col gap-2">
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <label htmlFor={id} className="font-medium">
                      Budget cap
                    </label>
                    <output htmlFor={id} className="font-medium tabular-nums">
                      ${cap}
                    </output>
                  </div>
                  <input
                    id={id}
                    type="range"
                    className="limit-range"
                    style={{ "--at": (100 * (cap - 5)) / (max - 5) + "%" } as React.CSSProperties}
                    min={5}
                    max={max}
                    step={1}
                    value={cap}
                    aria-valuetext={"$" + cap}
                    onChange={(event) => onAct("cap:" + event.target.value)}
                  />
                </div>
                <ul className="flex min-w-0 flex-col gap-3">
                  <Item icon={<IconCoins />} title={"~" + num(tokens) + " tokens for the client"} note={cap >= est ? "1 per person found · charged on delivery" : "At the $" + cap + " cap · ~" + num(people) + " if the run is finished"} />
                </ul>
              </div>
            </Panel>
          }
        />
      </div>
      <div className="flex flex-wrap items-center justify-end gap-2 border-t px-5 py-4">
        <Button variant="outline" onClick={() => onChat("deny")}>
          Cancel
        </Button>
        <Button data-next="allow" onClick={() => onAct("allow")}>
          Build for up to ${cap}
        </Button>
      </div>
    </section>
  )
}
