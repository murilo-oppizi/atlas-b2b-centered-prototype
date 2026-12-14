/*
 * Atlas B2B, the client side. Data and rules ported one for one from JP's playable prototype of
 * 3 Dec 2026 ("Atlas B2B · playable"): same people, same figures, same sentences. Everything is
 * invented; nothing here talks to a server.
 */

/* ---------- the two audiences the conversation can end on ---------- */

export type ScenarioKey = "full" | "vp"

export const SC: Record<
  ScenarioKey,
  {
    n: number
    home: number
    out: number
    est: string
    tok: number
    lvl: string
    words: string
    /** Where the audience is: how many cities it is spread over, and the one with the most people. */
    cities: number
    top: string
    topN: number
  }
> = {
  full: {
    n: 612,
    home: 210,
    out: 4,
    est: "~620 people",
    tok: 620,
    lvl: "Director, VP, C-level",
    words: "from director to C-level",
    cities: 38,
    top: "New York",
    topN: 86,
  },
  vp: {
    n: 258,
    home: 88,
    out: 2,
    est: "~260 people",
    tok: 260,
    lvl: "VP, C-level",
    words: "VPs and C-level",
    cities: 31,
    top: "New York",
    topN: 39,
  },
}

export const NAME0 = "Marketing directors · Q1 2027"

/* ---------- the people shown in the audience (60 of them, as an example) ---------- */

/** Where a person's letter goes: home, office, or no letter at all. */
export type Dest = "h" | "o" | "x"

export type Person = {
  n: string
  t: string
  c: string
  l: string
  d: Dest
  vp: boolean
}

const NAMED: [string, string, string, string, Dest][] = [
  ["Dana Whitfield", "VP Brand & Creative", "Alderpoint Software", "San Jose, CA", "h"],
  ["Marcus Oyelaran", "Marketing Director", "Bluefin Logistics", "Seattle, WA", "o"],
  ["Priya Raman", "Director of Demand Generation", "Cobalt Shield", "Austin, TX", "o"],
  ["Jordan Ellis", "CMO", "Driftwood Health", "Denver, CO", "o"],
  ["Sofia Marquez", "Director, Communications", "Ember Analytics", "Boston, MA", "o"],
  ["Ethan Brooks", "VP Marketing", "Fernway Insurance", "Chicago, IL", "h"],
  ["Rachel Novak", "Director of Field Marketing", "Kestrel Payments", "Charlotte, NC", "x"],
  ["Hannah Kim", "Head of Growth Marketing", "Granite Peak Bank", "Atlanta, GA", "h"],
  ["Luis Ortega", "Senior Director, Marketing", "Harborview Media", "New York, NY", "o"],
]

const FIRSTN = ["Grace", "Omar", "Claire", "Nate", "Aisha", "Ben", "Mei", "Tom", "Elena", "Kofi", "Laura", "Victor", "Nina", "Sam", "Julia", "Andre", "Paul", "Rosa", "Derek", "Anya"]
const LASTN = ["Thompson", "Haddad", "Dubois", "Robinson", "Bello", "Carter", "Chen", "Hughes", "Petrov", "Mensah", "Fischer", "Alvarez", "Sato", "Reyes", "Lindqvist", "Okafor", "Park", "Moreau", "Silva", "Grant"]
const TITLESN = ["VP Marketing", "Director of Brand", "Marketing Director", "CMO", "Director, Communications", "VP Growth", "Senior Director, Marketing"]
const COSN: [string, string][] = [
  ["Acme Holdings", "Denver, CO"],
  ["Blue Harbor Bank", "Boston, MA"],
  ["Ironleaf Foods", "Minneapolis, MN"],
  ["Juniper Mobility", "Portland, OR"],
  ["Lumen Health", "Phoenix, AZ"],
  ["Meridian Foods", "Columbus, OH"],
  ["Northstar Grid", "Nashville, TN"],
  ["Oakridge Labs", "San Diego, CA"],
  ["Granite Peak Bank", "Atlanta, GA"],
  ["Harborview Media", "New York, NY"],
]

export const PEOPLE: Person[] = (() => {
  const list = NAMED.map(([n, t, c, l, d]) => ({ n, t, c, l, d, vp: false }))
  for (let i = 0; i < 51; i++) {
    const co = COSN[(i * 3) % 10]
    list.push({
      n: FIRSTN[i % 20] + " " + LASTN[(i * 7 + Math.floor(i / 20) * 3) % 20],
      t: TITLESN[(i * 4) % 7],
      c: co[0],
      l: co[1],
      d: i % 3 === 1 ? "h" : "o",
      vp: false,
    })
  }
  for (const p of list) p.vp = /^(VP|CMO)/.test(p.t)
  return list
})()

/* ---------- accounts ---------- */

export const ACC: { n: string; tok: number; own?: boolean }[] = [
  { n: "Northwind Audio", tok: 4820 },
  { n: "Tallgrass Security", tok: 12400 },
  { n: "Plainfield Tools", tok: 2150 },
  { n: "Oppizi", tok: 9000, own: true },
]

export function accountLabel(i: number) {
  return ACC[i].n + (ACC[i].own ? " · our own account" : " - USA")
}

/* ---------- messages ---------- */

export type Msg =
  | { k: "u"; text: string; file?: string | null }
  | { k: "a"; p: string[]; list?: string[] }
  | { k: "done"; text: string; no?: boolean }
  | { k: "n"; text: string }

const A = (p: string | string[], list?: string[]): Msg => ({ k: "a", p: ([] as string[]).concat(p), list })
const U = (text: string, file?: string | null): Msg => ({ k: "u", text, file })

const ASK_LETTERS =
  "One more thing: I match each person to a home address. When I am not certain of someone’s home, should the letter go to their office, or should I leave that person out?"

/** The client's conversation: the answer typed in advance, what Atlas says next, and what the plan then knows. */
const TALK: { pre: string; file?: string; say: Msg | null; got: number }[] = [
  {
    pre: "We want to reach the marketing decision makers at our target accounts in the US.",
    say: A("Got it: marketing decision makers, in the United States. Which level: directors and above, or the whole marketing team?"),
    got: 1,
  },
  {
    pre: "Directors and above.",
    say: A("Noted. Do you have a list of target accounts? Drop it here, as a CSV or as names. No list? Tell me the kind of companies and I find them."),
    got: 2,
  },
  {
    pre: "Here it is.",
    file: "target-accounts-q1.csv · 50 rows",
    say: A("I recognized 48 of the 50 companies. Two need you:", [
      "“Acme Hldgs”: is it Acme Holdings Inc., in Denver?",
      "“Blue Harbor”: the bank in Boston, or the studio in Austin?",
    ]),
    got: 3,
  },
  { pre: "Acme Holdings, yes. Blue Harbor Bank.", say: A("All 50 companies are recognized. " + ASK_LETTERS), got: 4 },
  // The last question is where the letters go: the client decides it here, before anything is
  // built. JP's conversation does not ask; it states "home, otherwise office" in the plan and
  // leaves the choice to the audience page.
  { pre: "Home, otherwise office.", say: null, got: 5 },
]
/** The conversation is over, and the plan complete, after this many answers. */
const END = TALK.length
/** The two answers to the last question, offered as buttons above the field: the field stays empty. */
export const HOME_OR_OFFICE = TALK[END - 1].pre
export const HOME_ONLY = "Home only."
/** What waits in the field before answer n. The last question is answered with a button, so nothing. */
const pre = (n: number) => (n < END - 1 ? TALK[n].pre : "")
const isHomeOnly = (t: string) => /home only|only (at |to )?(their )?homes?|leave (them|that|those)|no letter|skip/i.test(t)

export const IDEAS: { icon: "target" | "chart" | "building"; text: string }[] = [
  { icon: "target", text: "Marketing directors at our 50 target accounts" },
  { icon: "chart", text: "Marketing leaders at US software companies" },
  { icon: "building", text: "Brand teams at retailers opening new stores" },
]

/** The plan itself is in the card that follows: Atlas only introduces it, and does not say it a second time. */
function recap(sc: ScenarioKey, _mode: Mode = "both"): Msg {
  return A(
    sc === "full"
      ? "Here is the plan. Check it, then build it or tell me what to change."
      : "Changed. Here is the new plan."
  )
}

/** Where the letters go: to the home, and to the office when the home is not certain; or to homes only. */
export type Mode = "home" | "both"

/* ---------- state ---------- */

export type Client = {
  page: "atlas" | "audiences" | "aud"
  q: number
  got: number
  msgs: Msg[]
  think: boolean
  comp: string
  file: string | null
  sc: ScenarioKey
  perm: boolean
  phase: "chat" | "building" | "done"
  tokens: number
  tok0: number
  prog: number
  /** The matching has ended and the squares are sorting themselves, just before the audience shows. */
  sort: boolean
  none: boolean
  /** A list of companies was sent before Atlas asked for one: it does not ask. */
  list: boolean
  /** The client's answer to where the letters go. The audience is built with it. */
  mode: Mode
}

/** The filter above the people: everyone, or those whose letter goes home, to the office, or nowhere. */
export type Level = "all" | Dest

export type Audience = {
  sc: ScenarioKey
  view: ScenarioKey
  comm: boolean
  rm: Record<string, boolean>
  pick: Record<string, boolean>
  mode: Mode
  q: string
  lvl: Level
  /** The page of the table, from 1. */
  page: number
  name: string
  tok: number
  think: boolean
  sent: boolean
  tried: boolean
  err: boolean
  undo: string | null
  comp: string
  dock: Msg[]
  /** An audience is saved as soon as it is built. False after a change, until the client saves it. */
  saved: boolean
  /** True for a few seconds after the build ends: the page is being prepared, and shows its loading state. */
  boot: boolean
  /** A file attached to the next message of the chat beside the audience. */
  file: string | null
  /** Atlas is open beside the audience. It is closed when the page opens, and opened from "Edit audience with Atlas". */
  chat: boolean
}

export type Modal = null | "camp" | "camp2" | "tokens"

export type State = { acc: number; modal: Modal; au: Audience | null; c: Client }

export function freshClient(): Client {
  return { page: "atlas", q: 0, got: 0, msgs: [], think: false, comp: "", file: null, sc: "full", perm: false, phase: "chat", tokens: 4820, tok0: 4820, prog: 0, sort: false, none: false, list: false, mode: "both" }
}

export function fresh(): State {
  return { acc: 0, modal: null, au: null, c: freshClient() }
}

/* ---------- the plan beside the conversation ---------- */

/** Three moments for the client: agree the plan, wait while it builds, get the audience. Finding the
 *  people and matching their homes are two phases of the one wait, shown in the Build card. */
export const STEPS = ["Plan", "Build", "Your audience"]

/** A row of the plan: its label, its value ("…" while not known), and a quieter note after the value. */
export type PlanRow = [label: string, value: string, note?: string]

export function clientPlan(c: Client): PlanRow[] {
  const s = SC[c.sc]
  const g = c.got
  const wait = (known: boolean, value: string, note?: string): [string, string?] => (known ? [value, note] : ["…"])
  return [
    // With the list just read, two of its names are still to be confirmed: the row says so, since
    // that is what Atlas is asking about, and becomes "50 companies" with the answer.
    g === 3
      ? ["Companies", "48 of 50 recognized", "2 names to confirm"]
      : ["Companies", ...wait(g > 2, c.none ? "50 found" : "50 companies", c.none ? "Software, 200 to 2,000 people" : "target-accounts-q1.csv")],
    ["People", ...wait(g > 0, "Marketing, brand, communications, growth")],
    ["Level", ...wait(g > 1, s.lvl)],
    ["Country", ...wait(g > 0, "United States")],
    // The plan is what Atlas searches for: who, where, and where their letters go. How many people
    // that is expected to give, and what it costs, are on the card that asks for the go.
    // The last thing Atlas asks, so the last row to be filled.
    ["Letters", ...wait(g > 4, c.mode === "home" ? "Home address only" : "Home address first", c.mode === "home" ? "Otherwise no letter" : "Otherwise the office")],
  ]
}

/* ---------- building: progress of the search and of the matching ---------- */

export type Cell = "h" | "o" | "x"

const ORD: Record<number, Cell[]> = {}

/** One square per person, in a fixed shuffled order, so the grid fills the same way every time. */
export function order(sc: ScenarioKey): Cell[] {
  const s = SC[sc]
  if (ORD[s.n]) return ORD[s.n]
  const a: Cell[] = []
  for (let i = 0; i < s.n; i++) a.push(i < s.home ? "h" : i < s.home + s.out ? "x" : "o")
  let x = 7
  for (let i = a.length - 1; i > 0; i--) {
    x = (x + 0x6d2b79f5) | 0
    let t = Math.imul(x ^ (x >>> 15), 1 | x)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    const j = ((t ^ (t >>> 14)) >>> 0) % (i + 1)
    const tmp = a[i]
    a[i] = a[j]
    a[j] = tmp
  }
  return (ORD[s.n] = a)
}

/* ---------- the matching grid: how many people a square stands for ---------- */

/** The grid never has more squares than this: 40 columns by 16 rows. */
export const GRID = 640
export const GRID_COLS = 40
/** How long the squares take to sort themselves when the matching ends, before the audience shows. */
export const SORT_MS = 3400

/**
 * People per square: 1 while everyone fits in the grid, then the next round number that makes
 * them fit (2, 5, 10, 20, 50, 100, ...). 612 people: 1. 2,000: 5. 5,000: 10. 20,000: 50. 50,000: 100.
 */
export function perSquare(n: number) {
  for (let m = 1; ; m *= 10) for (const s of [1, 2, 5]) if (n <= GRID * s * m) return s * m
}

/**
 * The squares of the grid, in the order they are checked. With one person per square they are the
 * people themselves. When a square stands for several, each answer gets its share of the squares
 * (rounded so that they add up, and never zero for an answer that someone has), mixed in a fixed
 * order.
 */
export function squaresOf(cells: Cell[]): { per: number; kinds: Cell[] } {
  const per = perSquare(cells.length)
  if (per === 1) return { per, kinds: cells }
  const total = Math.ceil(cells.length / per)
  const keys: Cell[] = ["h", "o", "x"]
  const exact = keys.map((k) => cells.filter((c) => c === k).length / per)
  const got = exact.map((e) => (e > 0 ? Math.max(1, Math.floor(e)) : 0))
  // Hand out what rounding left over to the largest remainders; take back from the largest group if the minimums overshot.
  const byRest = keys.map((_, i) => i).sort((a, b) => (exact[b] % 1) - (exact[a] % 1))
  for (let i = 0; got.reduce((a, b) => a + b, 0) < total; i++) got[byRest[i % 3]]++
  while (got.reduce((a, b) => a + b, 0) > total) got[got.indexOf(Math.max(...got))]--
  const kinds: Cell[] = keys.flatMap((k, i) => Array<Cell>(got[i]).fill(k))
  let x = 11
  for (let i = kinds.length - 1; i > 0; i--) {
    x = (Math.imul(x, 1664525) + 1013904223) | 0
    const j = (x >>> 0) % (i + 1)
    ;[kinds[i], kinds[j]] = [kinds[j], kinds[i]]
  }
  return { per, kinds }
}

/** p from 0 to 1: the first 30% finds the people, the rest matches them. */
export function progOf(sc: ScenarioKey, p: number) {
  const s = SC[sc]
  const f = Math.min(1, p / 0.3)
  const m = Math.max(0, (p - 0.3) / 0.7)
  const done = Math.floor(s.n * m)
  const k = order(sc)
  let home = 0
  for (let i = 0; i < done; i++) if (k[i] === "h") home++
  return { co: Math.floor(50 * f), found: Math.floor(s.n * f), done, home, find: f < 1 }
}

/** The 50 companies of the list, in the order they are searched: those of the people shown, then the rest. */
export const COMPANIES: string[] = [
  ...new Set([...NAMED.map((p) => p[2]), ...COSN.map((c) => c[0])]),
  "Pinecrest Software", "Quarry Lane Capital", "Redwood Freight", "Saltmarsh Energy", "Tidewater Insurance", "Umber Robotics",
  "Vantage Rail", "Westbrook Dental", "Yarrow Biotech", "Zenith Parcel", "Amberline Hotels", "Brightwater Utilities",
  "Cinder Peak Outdoor", "Dovetail Furniture", "Eastgate Realty", "Foxglove Pharma", "Glasswing Optics", "Hollow Oak Brewing",
  "Indigo Freightways", "Jasper Ridge Mining", "Keystone Telecom", "Larkspur Education", "Mosswood Paper", "Nimbus Cloudworks",
  "Orchard Lane Grocers", "Paragon Steel", "Quillon Publishing", "Riverbend Credit Union", "Silverpine Aerospace", "Thistle & Co.",
  "Upland Security", "Verdant Farms", "Wexford Motors",
].slice(0, 50)

/** How many people the first `i` companies gave. Uneven from one company to the next; all of them at 50. */
function foundBy(sc: ScenarioKey, i: number) {
  const n = SC[sc].n
  return i <= 0 ? 0 : i >= 50 ? n : Math.round((n * i) / 50 + (n / 150) * Math.sin(i * 2.1))
}

/** The people found at company `i` (from 0). */
export function foundAt(sc: ScenarioKey, i: number) {
  return foundBy(sc, i + 1) - foundBy(sc, i)
}

export function findTxt(sc: ScenarioKey, p: number) {
  const q = progOf(sc, p)
  return q.co + " of 50 companies · " + q.found + " people found" + (q.find ? "" : " · " + SC[sc].n + " tokens used")
}

export function matchTxt(sc: ScenarioKey, p: number) {
  const q = progOf(sc, p)
  return q.find
    ? "starts when everyone is found"
    : q.done + " of " + SC[sc].n + " people checked · " + q.home + " matched at home so far" + (q.done > 40 ? " (" + Math.round((100 * q.home) / q.done) + "%)" : "")
}

export function tokNow(c: Client) {
  return c.phase === "building" ? c.tok0 - progOf(c.sc, c.prog).found : c.tokens
}

export function num(n: number) {
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",")
}

/* ---------- the audience ---------- */

const COMM = { n: 74, home: 25 }

export function lvlOf(t: string): "c" | "v" | "d" {
  return /^(CMO)/.test(t) ? "c" : /^VP/.test(t) ? "v" : "d"
}
const isComm = (p: Person) => /Communications/.test(p.t)

function newAud(sc: ScenarioKey, mode: Mode = "both"): Audience {
  const s = SC[sc]
  const office = s.n - s.home - s.out
  return {
    sc, view: sc, comm: false, rm: {}, pick: {}, mode, q: "", lvl: "all", page: 1, name: NAME0, tok: s.n,
    think: false, sent: false, tried: false, err: false, undo: null, saved: true, boot: false, file: null, chat: false, comp: "Remove the communications people.",
    dock: [
      A([
        "Your audience is ready: " + s.n + " people at 50 companies. " + s.home + " get the letter at home" + (mode === "home" ? "; the other " + (office + s.out) + " get no letter, as you asked." : ", " + office + " at the office, and " + s.out + " get no letter.") +
          (s.home / s.n >= 0.3 ? " A " + Math.round((100 * s.home) / s.n) + "% home match is a good result: anything from 30% is." : ""),
        "It is saved in Audiences. Want to change it? Do it in the list, or tell me.",
      ]),
    ],
  }
}

const inAud = (a: Audience, p: Person) => !a.rm[p.n] && !(a.comm && isComm(p)) && (a.view === "full" || p.vp)

export function counts(a: Audience) {
  const s = SC[a.view]
  let n = s.n
  let home = s.home
  let out = s.out
  if (a.comm && a.view === "full") {
    n -= COMM.n
    home -= COMM.home
  }
  for (const p of PEOPLE) {
    if (a.rm[p.n] && !(a.comm && isComm(p)) && (a.view === "full" || p.vp)) {
      n--
      if (p.d === "h") home--
      if (p.d === "x") out--
    }
  }
  return { n, home, out, off: n - home - out }
}

export function letters(a: Audience) {
  const k = counts(a)
  return a.mode === "home" ? k.home : k.n - k.out
}

/** How many people a page of the table holds. */
export const PAGE_SIZE = 12

export function listOf(a: Audience) {
  const q = a.q.trim().toLowerCase()
  return PEOPLE.filter(
    (p) => inAud(a, p) && (a.lvl === "all" || p.d === a.lvl) && (!q || (p.n + " " + p.t + " " + p.c + " " + p.l).toLowerCase().indexOf(q) >= 0)
  )
}

function snap(a: Audience) {
  a.saved = false
  a.undo = JSON.stringify({ view: a.view, comm: a.comm, rm: a.rm })
}

/** Atlas's answer to a change asked in the chat beside the audience. */
function audSay(u: Audience, t: string) {
  const back = /back|undo|everyone/i.test(t)
  const comm = /communication/i.test(t)
  const vp = /\bvps?\b|c-level|cmo/i.test(t)
  const only = /home only|only home/i.test(t)
  let m: string
  if (back) {
    snap(u)
    u.view = u.sc
    u.comm = false
    u.rm = {}
    m = "Everyone is back. "
    u.comp = "Only VPs and C-level."
  } else if (comm) {
    snap(u)
    u.comm = true
    m = "Done: the communications people are out. "
    u.comp = "Only VPs and C-level."
  } else if (vp) {
    snap(u)
    u.view = "vp"
    m = "Done: VPs and C-level only. "
    u.comp = "Put everyone back."
  } else if (only) {
    u.mode = "home"
    u.saved = false
    m = "Done: letters at home only. "
  } else {
    u.dock.push(A("In this prototype I can remove a function or keep a level: try “Remove the communications people”."))
    u.comp = "Remove the communications people."
    return
  }
  u.page = 1
  const q = counts(u)
  // With homes only, the people matched at their office get no letter either.
  const split = u.mode === "home" ? q.home + " get the letter at home, " + (q.off + q.out) + " get none" : q.home + " at home, " + q.off + " at the office, " + q.out + " without a letter"
  u.dock.push(A(m + q.n + " people: " + split + ". No token used."))
}

export const OLD: [string, number, string][] = [
  ["Q4 prospects · Bay Area", 18240, "Oct 6, 2026"],
  ["Active clients · follow-up", 4512, "Oct 2, 2026"],
  ["Trade shows 2026 · contacts", 2108, "Sep 18, 2026"],
  ["Newsletter subscribers · US", 26930, "Aug 25, 2026"],
]

/* ---------- the strip above the page: where we are, where a jump lands, what comes next ---------- */

export type Jump = "start" | "talk" | "go" | "build" | "prep" | "ready" | "aud" | "camp" | "list" | "low" | "self"

export const JUMPS: [Jump, string][] = [
  ["start", "Start"],
  ["talk", "Conversation"],
  ["go", "Final go"],
  ["build", "Loading"],
  ["prep", "Preparing"],
  ["ready", "Ready"],
  ["aud", "Audience"],
  ["camp", "Campaign"],
  ["list", "Audiences list"],
  ["low", "Not enough tokens"],
  ["self", "Our own account"],
]

export function whereOf(st: State): Jump {
  const c = st.c
  const camp = st.modal === "camp" || st.modal === "camp2"
  if (camp) return ACC[st.acc].own ? "self" : "camp"
  if (c.page === "audiences") return "list"
  if (c.phase === "building" && c.sort) return "prep"
  if (c.page === "aud") return "aud"
  if (c.phase === "done" && st.au) return "ready"
  if (c.phase === "building") return "build"
  if (c.perm) return c.tokens < SC[c.sc].tok ? "low" : "go"
  return c.msgs.length ? "talk" : "start"
}

function talkTo(st: State, n: number) {
  const c = st.c
  for (let i = 0; i < n; i++) {
    c.msgs.push(U(TALK[i].pre, TALK[i].file))
    c.got = TALK[i].got
    const say = TALK[i].say
    c.msgs.push(say ? { ...say } : recap("full"))
  }
  c.q = n
  c.comp = pre(n)
  c.file = n < END ? TALK[n].file || null : null
  c.perm = n >= END
}

function started(st: State) {
  const c = st.c
  c.perm = false
  c.phase = "building"
  c.tok0 = c.tokens
  c.msgs.push(
    { k: "done", text: "Confirmed · ~" + SC[c.sc].tok + " tokens" },
    A("Started. I am finding the people at your 50 companies, then matching each one to a home address. You can leave this page: you will get an email when your audience is ready.")
  )
}

/** What Atlas is doing right now, for the line under the conversation while it builds. */
export function buildTxt(c: Client) {
  const q = progOf(c.sc, c.prog)
  if (c.sort) return "Preparing your audience"
  // The counts are in the Build card right under this line: here only which phase it is.
  return q.find ? "Finding people" : "Matching homes"
}

/**
 * The audience is built. After a real build the client stays where they are: the Progress panel
 * says it is ready and offers to open it (`open` false). A jump of the strip opens it at once.
 */
function ready(st: State, open = true) {
  const c = st.c
  c.phase = "done"
  c.prog = 1
  c.tokens = c.tok0 - SC[c.sc].n
  st.au = newAud(c.sc, c.mode)
  c.sort = true
  if (open && c.page !== "audiences") c.page = "aud"
}

/** The state a jump lands on. */
export function at(key: Jump, old: State): State {
  const st = fresh()
  const c = st.c
  st.acc = ACC[old.acc].own ? 0 : old.acc
  if (key === "talk") talkTo(st, 3)
  if (key === "go") talkTo(st, END)
  if (key === "low") {
    c.tokens = 380
    talkTo(st, END)
  }
  if (key === "build") {
    talkTo(st, END)
    started(st)
    c.prog = 0.66
  }
  if (key === "prep") {
    // The end of the build, held so it can be looked at: the "Next" button of the strip shows the audience.
    talkTo(st, END)
    started(st)
    c.prog = 1
    c.sort = true
  }
  if (key === "ready") {
    talkTo(st, END)
    started(st)
    ready(st, false)
  }
  if (key === "aud" || key === "camp" || key === "list") {
    talkTo(st, END)
    started(st)
    ready(st)
    if (key === "list" && st.au) st.au.saved = true
  }
  if (key === "self") {
    st.acc = ACC.length - 1
    talkTo(st, END)
    started(st)
    ready(st)
  }
  if ((key === "camp" || key === "self") && st.au) {
    st.au.tried = st.au.sent = st.au.saved = true
    st.modal = "camp2"
  }
  if (key === "list") c.page = "audiences"
  return st
}

/** What the "Next" button of the strip does: the next natural click, named. */
export function nextOf(st: State): [string, string] | null {
  const c = st.c
  if (st.modal === "camp2") return ["close", "Back to the audience"]
  if (st.modal === "tokens") return ["bought", "Add tokens"]
  if (st.modal) return null
  if (c.page === "aud" && st.au) return st.au.think ? null : !st.au.tried ? (st.au.chat ? ["send:d", "Change it by chat"] : ["chat", "Edit it with Atlas"]) : !st.au.saved ? ["save", "Save the changes"] : st.au.sent ? ["page:audiences", "See it in Audiences"] : ["camp", "Create the campaign"]
  if (c.page === "audiences") return !st.au ? ["page:atlas", "Open Atlas B2B"] : ["restart", "Start again"]
  if (c.think) return null
  if (c.phase === "building") return ["skip", c.sort ? "Finish preparing" : "Skip the wait"]
  if (c.phase === "done" && c.page === "atlas" && st.au) return ["open", "Go to the audience"]
  if (c.perm) return c.tokens < SC[c.sc].tok ? ["tokens", "Buy tokens"] : ["allow", "Build"]
  if (c.phase === "chat" && c.q === END - 1 && !c.comp) return ["answer:" + HOME_OR_OFFICE, "Pick “Home, otherwise office”"]
  return ["send:c", "Send the message"]
}

/* ---------- the running prototype ---------- */

export type Host = {
  /** The state changed: draw it. */
  draw: () => void
  toast: (title: string, description?: string) => void
  /** Put the keyboard in a field once the page is drawn: "c" the conversation, "d" the chat beside the audience, "name" the audience's name. */
  focus: (field: "c" | "d" | "name") => void
}

/**
 * The prototype's engine. As in JP's file, the state is one object changed in place and the page
 * is drawn again from it after every action.
 */
export class Atlas {
  st: State = fresh()
  private timers: number[] = []
  private iv: number | null = null
  private host: Host

  constructor(host: Host) {
    this.host = host
  }

  stop() {
    this.timers.forEach((t) => window.clearTimeout(t))
    this.timers = []
    if (this.iv !== null) window.cancelAnimationFrame(this.iv)
    this.iv = null
  }

  private later(ms: number, f: () => void) {
    this.timers.push(window.setTimeout(f, ms))
  }

  private think(x: { think: boolean }, f: () => void) {
    x.think = true
    this.host.draw()
    this.later(850, () => {
      x.think = false
      f()
      this.host.draw()
    })
  }

  /** The build has just ended: the audience page assembles itself as it opens, this once. */
  private arrive() {
    const au = this.st.au
    if (!au) return
    au.boot = true
    this.later(4000, () => {
      au.boot = false
      this.host.draw()
    })
  }

  /** The loading advances here, on every frame: 38 seconds from the go to the audience. */
  private run() {
    if (this.iv !== null) return
    let last = performance.now()
    const frame = (now: number) => {
      let dt = (now - last) / 1000
      last = now
      if (dt > 1) dt = 1
      const c = this.st.c
      if (c.phase !== "building") {
        this.iv = null
        return
      }
      c.prog = Math.min(1, c.prog + dt / 38)
      if (c.prog >= 1 && !c.sort) {
        // Everyone is checked: the squares sort themselves by answer, and then the audience shows.
        c.sort = true
        const st = this.st
        this.later(SORT_MS, () => {
          if (this.st !== st || c.phase !== "building") return
          ready(st, false)
          this.host.draw()
        })
      }
      this.host.draw()
      this.iv = window.requestAnimationFrame(frame)
    }
    this.iv = window.requestAnimationFrame(frame)
  }

  private renew() {
    const t = this.st.c.phase === "building" ? this.st.c.tok0 : this.st.c.tokens
    this.st.c = freshClient()
    this.st.c.tokens = t
  }

  setComp(k: "c" | "d", v: string) {
    if (k === "c") this.st.c.comp = v
    else if (this.st.au) this.st.au.comp = v
    this.host.draw()
  }

  setSearch(v: string) {
    if (!this.st.au) return
    this.st.au.q = v
    this.st.au.page = 1
    this.host.draw()
  }

  setName(v: string) {
    if (!this.st.au) return
    this.st.au.name = v
    this.st.au.saved = false
    this.host.draw()
  }

  /** A file dropped on the conversation while Atlas waits for the list of accounts. */
  dropFile(name: string) {
    const c = this.st.c
    // A file can be attached to any message, from the first one to the chat beside the audience.
    const u = this.st.au
    if (c.page === "aud" && u) {
      if (u.think) return
      u.file = name
      return this.host.draw()
    }
    if (c.page === "atlas" && !c.think) {
      c.file = name
      if (!c.comp && c.phase === "chat" && !c.perm) c.comp = TALK[2].pre
      this.host.draw()
    }
  }

  act(action: string): void {
    const st = this.st
    const c = st.c
    const i = action.indexOf(":")
    const v = i < 0 ? "" : action.slice(i + 1)
    const a = i > 0 ? action.slice(0, i) : action
    const draw = () => this.host.draw()

    if (a === "out") return this.host.toast("Not part of this prototype", "This is an existing Oppizi page.")
    if (a === "restart") {
      this.stop()
      this.st = fresh()
      return draw()
    }
    if (a === "jump") {
      this.stop()
      this.st = at(v as Jump, st)
      draw()
      if (this.st.c.phase === "building") this.run()
      return
    }
    if (a === "page") {
      if (v === "atlas" && c.phase === "done") {
        this.renew()
        return draw()
      }
      c.page = v as Client["page"]
      return draw()
    }
    if (a === "acc") {
      if (+v === st.acc) return
      if (c.phase === "building") return this.host.toast("Wait for the current audience first")
      st.acc = +v
      st.au = null
      st.modal = null
      this.renew()
      return draw()
    }
    if (a === "rmfile" && v === "d") {
      if (st.au) st.au.file = null
      return draw()
    }
    if (a === "rmfile") {
      // The X on the attached file: the file goes, and so does the line that announced it.
      c.file = null
      if (c.comp === TALK[2].pre) c.comp = ""
      this.host.focus("c")
      return draw()
    }
    if (a === "nofile") {
      c.file = null
      c.comp = "No list. Software companies, 200 to 2,000 people, in the US."
      this.host.focus("c")
      return draw()
    }
    if (a === "close") {
      st.modal = null
      return draw()
    }
    if (a === "answer") {
      // A ready answer, picked from the buttons above the field: it is sent as it is.
      c.comp = v
      return this.act("send:c")
    }
    if (a === "fill") {
      c.comp = v
      this.host.focus("c")
      return draw()
    }
    if (a === "chat") {
      if (st.au) st.au.chat = !st.au.chat
      return draw()
    }
    if (a === "send") return this.send(v as "c" | "d")
    if (a === "deny") {
      c.perm = false
      c.msgs.push({ k: "done", no: true, text: "Cancelled · no tokens charged" })
      return this.think(c, () => {
        c.msgs.push(A("Nothing started. What should I change?"))
        c.comp = c.sc === "full" ? "Only VPs and C-level." : "Directors and above, as before."
        c.q = END
      })
    }
    if (a === "allow") {
      started(st)
      c.prog = 0
      draw()
      return this.run()
    }
    if (a === "show") {
      if (st.au) st.au.boot = false
      return draw()
    }
    if (a === "skip") {
      c.prog = 1
      ready(st, false)
      return draw()
    }
    if (a === "open") {
      // From the Progress panel to the audience, which assembles itself as it opens.
      if (!st.au) return
      c.page = "aud"
      this.arrive()
      return draw()
    }
    if (a === "tokens") {
      st.modal = "tokens"
      return draw()
    }
    if (a === "bought") {
      st.modal = null
      c.tokens += 5000
      draw()
      return this.host.toast("5,000 tokens added", "An example: packs and prices are not decided yet.")
    }
    if (a === "newAtlas") {
      this.renew()
      return draw()
    }

    const u = st.au
    if (!u) return
    if (a === "mode") {
      u.mode = v as Audience["mode"]
      u.saved = false
      return draw()
    }
    if (a === "goto") {
      u.page = Math.max(1, Number(v) || 1)
      return draw()
    }
    if (a === "lvl") {
      u.lvl = v as Level
      u.page = 1
      return draw()
    }
    if (a === "pick") {
      u.pick[v] = !u.pick[v]
      return draw()
    }
    if (a === "pickall") {
      // The checkbox of the table's header: everyone in the list as it is filtered, shown or not.
      // With all of them selected already, it clears them.
      const names = listOf(u).map((p) => p.n)
      const all = names.length > 0 && names.every((n) => u.pick[n])
      for (const n of names) u.pick[n] = !all
      return draw()
    }
    if (a === "unpick") {
      u.pick = {}
      return draw()
    }
    if (a === "drop") {
      snap(u)
      let nb = 0
      for (const n of Object.keys(u.pick)) {
        if (u.pick[n]) {
          u.rm[n] = true
          nb++
        }
      }
      u.pick = {}
      draw()
      return this.host.toast(nb + (nb > 1 ? " people" : " person") + " removed from the audience")
    }
    if (a === "undo") {
      if (!u.undo) return
      const z = JSON.parse(u.undo)
      u.view = z.view
      u.comm = z.comm
      u.rm = z.rm
      u.undo = null
      return draw()
    }
    if (a === "save") {
      if (!u.name.trim()) {
        u.err = true
        this.host.focus("name")
        return draw()
      }
      u.err = false
      u.saved = u.tried = true
      draw()
      return this.host.toast("Changes saved", "You can find the audience in Audiences.")
    }
    if (a === "camp") {
      if (!u.name.trim()) {
        u.err = true
        c.page = "aud"
        this.host.focus("name")
        return draw()
      }
      u.err = false
      // A campaign needs a saved audience: creating one saves it.
      u.sent = u.tried = u.saved = true
      c.page = "aud"
      st.modal = "camp"
      draw()
      return this.later(1500, () => {
        if (st.modal === "camp") {
          st.modal = "camp2"
          draw()
        }
      })
    }
  }

  private send(k: "c" | "d") {
    const st = this.st
    const c = st.c
    if (k === "d") {
      const u = st.au
      if (!u) return
      const file = u.file
      const t = u.comp.trim() || (file ? "Here is a list." : "")
      if (!t || u.think) return
      u.dock.push(U(t, file))
      u.comp = ""
      u.file = null
      u.tried = true
      this.host.focus("d")
      return this.think(u, () => {
        if (file) return void u.dock.push(A("I have the file. In this prototype I cannot add a list to an audience that is built: try “Remove the communications people”."))
        audSay(u, t)
      })
    }
    let t = c.comp.trim()
    if (c.think || c.perm || c.phase !== "chat") {
      const file = c.file
      if (c.think || (!t && !file)) return
      // With the plan on the table or the build running, a message or a file is taken note of.
      if (c.perm && !file) return
      c.msgs.push(U(t || "Here is another list.", file))
      c.comp = ""
      c.file = null
      return this.think(c, () => {
        if (c.perm) {
          c.msgs.push(A("I have the file. In this prototype the plan stays as it is:"), recap(c.sc, c.mode))
        } else if (c.phase === "building") {
          c.msgs.push(A("Noted. I am still building; you can change the audience when it is ready."))
        } else {
          c.msgs.push(A("Noted. Your audience is built: open it to change it."))
        }
      })
    }
    if (!t && c.file) t = TALK[2].pre
    if (!t && !c.msgs.length) t = TALK[0].pre
    if (!t) return
    const nolist = c.q === 2 && !c.file
    if (c.file && c.q < 2) c.list = true
    c.msgs.push(U(t, c.file))
    c.comp = ""
    c.file = null
    this.host.focus("c")
    this.think(c, () => {
      if (c.q >= END) {
        c.sc = /vp|c-level|ceo|cmo/i.test(t) ? "vp" : "full"
        c.msgs.push(recap(c.sc, c.mode))
        c.perm = true
        return
      }
      if (nolist) {
        // Atlas finds the companies itself, and goes on to its last question.
        c.none = true
        c.got = END - 1
        c.q = END - 1
        c.msgs.push(A("I found 50 software companies of that size in the United States; they are in the plan. " + ASK_LETTERS))
        c.comp = ""
        return
      }
      const s = TALK[c.q]
      // The answer to the last question: where the letters go.
      if (c.q === END - 1) c.mode = isHomeOnly(t) ? "home" : "both"
      if (c.list && c.q === 1) {
        // The list came earlier in the conversation: Atlas has read it, and goes on to what it found in it.
        const read = TALK[2].say
        if (read && read.k === "a") c.msgs.push({ ...read, p: ["Noted. In the list you sent, " + read.p[0]] })
        c.got = TALK[2].got
        c.q = 3
        c.comp = TALK[3].pre
        c.file = null
        return
      }
      c.got = s.got
      // A copy each time: the thread tells its messages apart by their object.
      const say: Msg = s.say ? { ...s.say } : recap("full", c.mode)
      // With a list on the first message, Atlas says it has it.
      if (c.list && c.q === 0 && say.k === "a") say.p = say.p.map((x) => x.replace("Which level", "I have your list. Which level"))
      c.msgs.push(say)
      c.q++
      if (c.q < END) {
        c.comp = pre(c.q)
        c.file = TALK[c.q].file || null
      } else c.perm = true
    })
  }
}

// The page keeps one engine for as long as it is open. After an edit to this file a hot update
// would leave that engine running its old code under the new screens, so the page reloads instead.
if (import.meta.hot) import.meta.hot.accept(() => window.location.reload())
