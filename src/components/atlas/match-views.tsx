import { type Cell } from "@/lib/atlas"

const num = (n: number) => n.toLocaleString("en-US")

/** Home, then office, then no address: the parts of the bar and of its legend, in this order. */
const KINDS: Cell[] = ["h", "o", "x"]

/*
 * The matching as a bar with divisions: the bar is everyone found, and it fills in three parts as
 * people are checked: home, then office, then no address. What is left of the track is who is
 * still to check. `MatchKeys` is its legend, in one line.
 */
function tally(cells: Cell[], done: number) {
  const t = { h: 0, o: 0, x: 0 }
  for (let i = 0; i < done; i++) t[cells[i]]++
  return t
}

export function MatchBar({ cells, done, label }: { cells: Cell[]; done: number; label: string }) {
  const all = cells.length
  const t = tally(cells, done)
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={all ? Math.round((100 * done) / all) : 0}
      className="flex h-2 w-full gap-0.5"
    >
      {/*
        Each part is a pill of its own with a small gap between them, as the balance bar of the plan is.
        They share the width by their counts; what is not checked yet is the muted pill at the end.
        No transition: the counts arrive on every frame, as in Progress.
      */}
      {KINDS.map((k) => (t[k] > 0 ? <i key={k} className={"match-part " + k} style={{ flex: t[k] + " 1 0" }} /> : null))}
      {done < all && <i className="bg-muted h-full rounded-full" style={{ flex: all - done + " 1 0" }} />}
    </div>
  )
}

/** The three answers with their counts, in one line; their shares are said once everyone is checked. */
export function MatchKeys({ cells, done }: { cells: Cell[]; done: number }) {
  const t = tally(cells, done)
  return (
    <ul className="text-muted-foreground flex min-w-0 flex-wrap gap-x-3 gap-y-1 text-xs whitespace-nowrap tabular-nums">
      {KINDS.map((k, i) => (
        <li key={k} className="flex items-center gap-1.5">
          <i className={"match-key " + k} />
          {["Home", "Office", "No address"][i]} <span className="text-foreground font-medium">{num(t[k])}</span>
        </li>
      ))}
    </ul>
  )
}
