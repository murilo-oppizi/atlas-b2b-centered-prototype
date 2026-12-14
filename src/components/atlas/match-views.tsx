import { useEffect, useMemo, useRef } from "react"

import { GRID_COLS, squaresOf, type Cell } from "@/lib/atlas"

/*
 * The matching while an audience is built: a grid of squares, as in JP's prototype, with three
 * moments.
 *
 *   Before  only outlines. A square appears for each person as they are found.
 *   During  each square takes its colour when its person is checked, from the first to the last.
 *   After   the squares gather in three blocks: home, then office, then no letter. No square
 *           travels: a wave passes over the grid from the top left, and each square it reaches
 *           turns over, dipping small and coming back in the colour its place has in the blocks.
 *           (Flying each square to its block made several hundred of them cross at once.)
 *
 * The grid starts as one row and gets taller as people are found, since their number is not known
 * before. It never has more than 640 squares (40 by 16). Up to 640 people a square is a person;
 * above that it stands for a round number of them (see perSquare), so the box keeps its size and
 * the whole audience is always in view. The line under the legend says what a square stands for.
 *
 * It is drawn on a canvas: at the end several hundred squares change at once.
 */

const num = (n: number) => n.toLocaleString("en-US")
const pct = (n: number, of: number) => (of ? Math.round((100 * n) / of) : 0) + "%"

const KINDS: { k: Cell; label: string }[] = [
  // Three results of the same check, said the same way: what address was found for the person.
  { k: "h", label: "Home address found" },
  { k: "o", label: "Office address only" },
  { k: "x", label: "No address found" },
]

/** Home, then office, then no letter: the order of the blocks at the end. */
const RANK: Record<Cell, number> = { h: 0, o: 1, x: 2 }
const GAP = 0.26 // of a cell's pitch
/** How long one square takes to turn over (the scale's "slow"), and how long the wave takes to cross the grid. */
const TURN_MS = 350
const SPREAD_MS = 1100

export function Matching({
  cells,
  found,
  done,
  sorted,
  label,
}: {
  /** Every person's answer, in the order they are checked. */
  cells: Cell[]
  /** How many people are found so far: that many have a square. */
  found: number
  /** How many have their answer. */
  done: number
  /** The matching has ended: the squares gather by answer. */
  sorted: boolean
  label: string
}) {
  const { per, kinds } = useMemo(() => squaresOf(cells), [cells])
  // How many people there will be is not known while they are found: the grid has the rows its
  // squares need so far, and grows a row at a time.
  const shown = Math.min(kinds.length, Math.ceil(found / per))
  const rows = Math.max(1, Math.ceil(shown / GRID_COLS))
  const canvas = useRef<HTMLCanvasElement>(null)
  const probe = useRef<HTMLSpanElement>(null)
  const now = useRef({ shown: 0, done: 0, sorted: false })
  now.current = {
    shown,
    done: done >= cells.length ? kinds.length : Math.floor(done / per),
    sorted,
  }

  useEffect(() => {
    const cv = canvas.current
    const ctx = cv?.getContext("2d")
    if (!cv || !ctx) return
    const n = kinds.length
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches

    // What each place of the grid shows at the end: the answers in blocks, home first.
    const blocks = [...kinds].sort((a, b) => RANK[a] - RANK[b])
    const lastRow = Math.max(1, Math.ceil(n / GRID_COLS) - 1)

    const seen = new Float32Array(n) // 0 to 1: the square has appeared
    const set = new Float32Array(n) // 0 to 1: the square has settled on its answer
    let sortedAt = 0
    // Opened on a build that is already under way or over (the step is clicked again): the grid is
    // drawn as it stands. Nothing that already happened is played again, the sorting least of all.
    const first = now.current
    seen.fill(1, 0, first.shown)
    set.fill(1, 0, first.done)
    if (first.sorted) sortedAt = -1e9
    let colours = ["#000", "#888", "#888", "#ccc"]
    let coloursAt = -1e9
    let last = performance.now()
    let id = 0

    const frame = (t: number) => {
      id = requestAnimationFrame(frame)
      const dt = Math.min(0.1, (t - last) / 1000)
      last = t
      const s = now.current

      // The colours are the legend's, read from the page so that they follow the theme.
      if (t - coloursAt > 400 && probe.current) {
        coloursAt = t
        colours = [...probe.current.children].map((el) => getComputedStyle(el).backgroundColor)
      }
      const [home, office, none, line] = colours

      const dpr = window.devicePixelRatio || 1
      const w = cv.clientWidth
      const pitch = w / GRID_COLS
      const h = cv.clientHeight
      if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
        cv.width = Math.round(w * dpr)
        cv.height = Math.round(h * dpr)
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)
      const size = pitch * (1 - GAP)
      const pad = (pitch - size) / 2
      const r = Math.min(2, size / 4)

      if (s.sorted && !sortedAt) sortedAt = t
      if (!s.sorted) sortedAt = 0
      for (let i = 0; i < n; i++) {
        const shown = i < s.shown
        const settled = i < s.done
        seen[i] += ((shown ? 1 : 0) - seen[i]) * Math.min(1, dt * 12)
        set[i] += ((settled ? 1 : 0) - set[i]) * Math.min(1, dt * 9)
        if (seen[i] < 0.01) continue

        // It stays in its place. At the end the wave reaches it, sooner the nearer it is to the
        // top left, and it turns over: small at the half, where its answer becomes its block's.
        const col = i % GRID_COLS
        const row = Math.floor(i / GRID_COLS)
        let kind = kinds[i]
        let dip = 0
        if (sortedAt) {
          const wait = ((0.3 * col) / GRID_COLS + (0.7 * row) / lastRow) * SPREAD_MS
          const p = still ? 1 : Math.max(0, Math.min(1, (t - sortedAt - wait) / TURN_MS))
          if (p >= 0.5) kind = blocks[i]
          dip = (size / 2) * 0.55 * Math.sin(Math.PI * p)
        }
        const x = col * pitch + pad
        const y = row * pitch + pad

        const box = (inset: number) => {
          const d = inset + dip
          ctx.beginPath()
          ctx.roundRect(x + d, y + d, size - 2 * d, size - 2 * d, Math.max(0.5, r * (1 - dip / (size / 2))))
        }
        // The outline of a square that has no answer yet.
        if (set[i] < 0.99) {
          ctx.globalAlpha = seen[i] * (1 - set[i])
          ctx.strokeStyle = line
          ctx.lineWidth = 1
          box(0.5)
          ctx.stroke()
        }
        // Its answer.
        if (set[i] > 0.01) {
          ctx.globalAlpha = seen[i] * set[i]
          if (kind === "x") {
            ctx.strokeStyle = none
            ctx.lineWidth = 1
            box(0.5)
            ctx.stroke()
          } else {
            ctx.fillStyle = kind === "h" ? home : office
            box(0)
            ctx.fill()
          }
        }
      }
      ctx.globalAlpha = 1
    }
    id = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(id)
  }, [kinds])

  const t = { h: 0, o: 0, x: 0 }
  for (let i = 0; i < done; i++) t[cells[i]]++
  return (
    <div className="mt-3 flex flex-col gap-3 font-normal">
      <canvas
        ref={canvas}
        role="img"
        aria-label={label}
        className="block w-full transition-[aspect-ratio] duration-base ease-enter motion-reduce:transition-none"
        style={{ aspectRatio: `${GRID_COLS} / ${rows}` }}
      />
      {/* Never shown: the canvas reads its four colours from these. */}
      <span ref={probe} hidden>
        <i className="match-key h" />
        <i className="match-key o" />
        <i className="bg-muted-foreground" />
        <i className="bg-border" />
      </span>
      <dl className="flex flex-col text-sm">
        {KINDS.map(({ k, label }) => (
          <div key={k} className="flex items-center gap-2 border-b py-2">
            <i className={"match-key " + k} />
            <dt className="flex-1">{label}</dt>
            {/* Before the matching starts the legend only names the colours. */}
            {done > 0 && (
              <>
                <dd className="font-medium tabular-nums">{num(t[k])}</dd>
                <dd className="text-muted-foreground w-10 text-right tabular-nums">{pct(t[k], done)}</dd>
              </>
            )}
          </div>
        ))}
        <div className="text-muted-foreground pt-2 text-xs">
          1 square = {per === 1 ? "1 person" : num(per) + " people"}
        </div>
      </dl>
    </div>
  )
}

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
      {KINDS.map(({ k }) => (t[k] > 0 ? <i key={k} className={"match-part " + k} style={{ flex: t[k] + " 1 0" }} /> : null))}
      {done < all && <i className="bg-muted h-full rounded-full" style={{ flex: all - done + " 1 0" }} />}
    </div>
  )
}

/** The three answers with their counts, in one line; their shares are said once everyone is checked. */
export function MatchKeys({ cells, done }: { cells: Cell[]; done: number }) {
  const t = tally(cells, done)
  return (
    <ul className="text-muted-foreground flex min-w-0 flex-wrap gap-x-3 gap-y-1 text-xs whitespace-nowrap tabular-nums">
      {KINDS.map(({ k }, i) => (
        <li key={k} className="flex items-center gap-1.5">
          <i className={"match-key " + k} />
          {["Home", "Office", "No address"][i]} <span className="text-foreground font-medium">{num(t[k])}</span>
        </li>
      ))}
    </ul>
  )
}
