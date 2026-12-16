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

/** The columns the table can be sorted by: name, title, company, city, and where the letter goes. */
export type SortKey = "n" | "t" | "c" | "l" | "d"
/** Where the letter goes, in the order it is sorted: home, office, none. */
const DEST_ORDER = "hox"

export type Person = {
  n: string
  t: string
  c: string
  l: string
  d: Dest
  vp: boolean
  /** One of the many people at a single office: only in the audience that has them. */
  x?: boolean
  /** Found by a second search, asked of Atlas on the audience page: in the audience once it is added to. */
  plus?: boolean
}

/**
 * What the client adds to an audience that is built, through Atlas: more people at the same
 * companies. It is a search like the first, so it has a plan, an estimate and a most it can cost.
 */
export const ADD = { who: "Sales directors and above", ask: "Also add the sales directors at these companies.", n: 38, est: 40, lim: 50 }
const TITLES_ADD = ["Sales Director", "VP Sales", "Director of Business Development", "Director of Sales Operations"]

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

/** The companies whose office gets very many letters, in the audience that shows it, with how many each. */
const CROWDS: [string, number][] = [
  ["Harborview Media", 150],
  ["Blue Harbor Bank", 110],
  ["Meridian Foods", 104],
]
const FIRSTX = ["Maya", "Leo", "Ines", "Caleb", "Yuki", "Noah", "Tessa", "Ravi", "Greta", "Emil", "Carmen", "Idris", "Holly", "Felix", "Naomi"]
const LASTX = ["Abbott", "Brennan", "Castillo", "Draper", "Eklund", "Farrow", "Gallagher", "Hoffman", "Iverson", "Joshi", "Keller", "Lombardi", "Marsh", "Nakamura", "Osei", "Pratt", "Quigley", "Rossi", "Sandoval", "Tanaka", "Underwood", "Vasquez", "Whitaker", "Yoon"]
const TITLESX = ["Marketing Director", "Director of Brand", "VP Marketing", "Senior Director, Marketing", "Director of Demand Generation"]

export const PEOPLE: Person[] = (() => {
  const list: Person[] = NAMED.map(([n, t, c, l, d]) => ({ n, t, c, l, d, vp: false }))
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
  // The many people of a few offices, for the audience where single addresses get very many letters:
  // each company is filled up to its number, on top of the people it has above.
  let k = 0
  for (const [c, n] of CROWDS) {
    const l = COSN.find((co) => co[0] === c)![1]
    for (let i = list.filter((p) => p.c === c && p.d === "o").length; i < n; i++, k++) {
      list.push({ n: FIRSTX[k % 15] + " " + LASTX[Math.floor(k / 15)], t: TITLESX[(k * 3) % 5], c, l, d: "o", vp: false, x: true })
    }
  }
  // The people a second search adds: none has the name of someone already there.
  const names = new Set(list.map((p) => p.n))
  for (let i = 0, j = 0; i < ADD.n; j++) {
    const n = FIRSTN[(j * 3) % 20] + " " + LASTX[(j * 5 + 2) % LASTX.length]
    if (names.has(n)) continue
    names.add(n)
    const co = COSN[(i * 3) % 10]
    list.push({ n, t: TITLES_ADD[i % 4], c: co[0], l: co[1], d: i % 3 === 1 ? "h" : "o", vp: false, plus: true })
    i++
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
  | { k: "u"; text: string; file?: string | null; /** The file could not be read. */ bad?: boolean; /** The audiences the message names with "@". */ refs?: string[] }
  | { k: "a"; p: string[]; list?: string[] }
  | { k: "done"; text: string; no?: boolean; /** The mark of the line, when it is not a check: the build waits, or broke off. */ icon?: "pause" | "alert" }
  | { k: "n"; text: string }

const A = (p: string | string[], list?: string[]): Msg => ({ k: "a", p: ([] as string[]).concat(p), list })
/** The audiences a text names: each is written "@" and then its name. */
export const refsIn = (text: string, names: string[]) => names.filter((n) => text.includes("@" + n))
const U = (text: string, file?: string | null, names: string[] = [...OLD.map((o) => o[0]), NAME0]): Msg => ({ k: "u", text, file, refs: refsIn(text, names) })

/** The audience the example conversation leaves out: one the client uploaded before. */
const KNOWN = "Active clients · follow-up"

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
  {
    pre: "Acme Holdings, yes. Blue Harbor Bank.",
    // A question of its own: who the client already has. They name an audience with "@", or nobody.
    say: A("All 50 companies are recognized. Is there anyone I should leave out? Name an audience you already have with @ and I skip its people."),
    got: 4,
  },
  // What Atlas says next depends on the answer: see `settled`.
  { pre: "Leave out anyone already in @" + KNOWN + ".", say: A(ASK_LETTERS), got: 4 },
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
  { icon: "target", text: "Marketing directors at a list of 50 target accounts" },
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
  page: "atlas" | "audiences" | "aud" | "csv"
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
  /** The client has built no audience with Atlas yet: this one is free, whatever its size. No token is taken for it. */
  free: boolean
  /** The build was stopped while people were being found, with this many found: the audience is those, and no more. */
  /**
   * The estimate of this conversation when it is not the scenario's: lower than what the search
   * will find, for the build that runs out of tokens.
   */
  est: number | null
  /** The most tokens this build may take, set on the final go; null until the client moves it. */
  lim: number | null
  /** The search is paused with companies still to search: the tokens ran out, or the limit is reached. */
  pause: false | "tokens" | "limit" | "error"
  /**
   * What went wrong, for the states of the strip that show it: the list could not be read, the
   * build could not start, the search found nobody, or few of the people have a home address.
   */
  err: null | "file" | "start" | "empty" | "low"
  /** After a search that found nobody, the client let senior managers in: the plan says so. */
  wider: boolean
  /** An audience whose people are left out of this one: the client named it with "@". */
  excl: string | null
  /** The audience this one is modelled on: "find more people like this". */
  like: string | null
  /** Tokens already taken when the search paused: the whole balance of that moment. */
  paid: number
  cut: number | null
  /** How many of the 50 companies were searched by then. */
  cutCo: number
  /** The start screen has played its opening for the free audience: it plays once. */
  freeSeen: boolean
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
  /** The column the table is sorted by, and which way. Without it, people are in the order Atlas found them. */
  sort?: { by: SortKey; desc: boolean }
  /** More people, asked of Atlas: its plan is on the table, the search runs, or they are in. */
  add?: { state: "ask" | "run" | "done" }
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
  /**
   * A home-only segment: an audience made from one that was built, with only the people matched
   * to a home address. It is a copy taken at that moment and costs no tokens. Once made it is an
   * audience like any other: it keeps no tie to the one it came from.
   */
  seg?: boolean
  /**
   * The audience of a build that was stopped: only the people found by then, at the companies
   * searched by then. Its counts are these, in place of the scenario's.
   */
  part?: { n: number; home: number; out: number; co: number }
  /** Some offices of this audience have very many of its people. `kept`: the client saw it and keeps them all, so the page no longer says it. */
  dense?: { kept?: boolean }
  /** Few of its people were matched to a home: most rows are offices, and many have no address. */
  low?: boolean
  /** Oppizi's own people built it for the client, in Core, and delivered it. */
  by?: "ops"
}

export type Modal = null | "camp2" | "tokens" | "segment" | "free" | "stop" | "limit" | "dense"

/**
 * `au` is the audience on the page. `others` are the client's other audiences from Atlas, not on
 * the page: once a home-only segment is made there are two or more, and each is an audience of
 * its own, with nothing that ties one to another.
 */
export type State = {
  acc: number
  modal: Modal
  au: Audience | null
  others: Audience[]
  c: Client
  /** The uploaded audience on the page, as its place in OLD. */
  csv: number
  /** Where each uploaded audience is with its address verification. */
  ver: Verify[]
}

/** The audience Atlas built, whether or not it is the one on the page: the conversation is about that one. */
export const builtOf = (st: State) => (st.au && !st.au.seg ? st.au : (st.others.find((a) => !a.seg) ?? null))

export function freshClient(): Client {
  return { page: "atlas", q: 0, got: 0, msgs: [], think: false, comp: "", file: null, sc: "full", perm: false, phase: "chat", tokens: 4820, tok0: 4820, free: false, freeSeen: false, est: null, lim: null, pause: false, err: null, wider: false, excl: null, like: null, paid: 0, cut: null, cutCo: 0, prog: 0, sort: false, none: false, list: false, mode: "both" }
}

export function fresh(): State {
  return { acc: 0, modal: null, au: null, others: [], c: freshClient(), csv: 0, ver: [...VER0] }
}

/* ---------- the plan beside the conversation ---------- */

/** Three moments for the client: agree the plan, wait while it builds, get the audience. Finding the
 *  people and matching their homes are two phases of the one wait, shown in the Build card. */
export const STEPS = ["Plan", "Build", "Your audience"]

/** A row of the plan: its label, its value ("…" while not known), and a quieter note after the value. */
export type PlanRow = [label: string, value: string, note?: string]

/** The levels the plan searches for. */
export const levelsOf = (c: Client) => (c.wider ? "Senior manager, " : "") + SC[c.sc].lvl

export function clientPlan(c: Client): PlanRow[] {
  const g = c.got
  const wait = (known: boolean, value: string, note?: string): [string, string?] => (known ? [value, note] : ["…"])
  return [
    // With the list just read, two of its names are still to be confirmed: the row says so, since
    // that is what Atlas is asking about, and becomes "50 companies" with the answer.
    g === 3
      ? ["Companies", "48 of 50 recognized", "2 names to confirm"]
      : ["Companies", ...wait(g > 2, c.none ? "50 found" : "50 companies", c.none ? "Software, 200 to 2,000 people" : "target-accounts-q1.csv")],
    ["People", ...wait(g > 0, "Marketing, brand, communications, growth")],
    ["Level", ...wait(g > 1, levelsOf(c))],
    ["Country", ...wait(g > 0, "United States")],
    ...(c.excl ? [["Left out", "People in " + c.excl] as PlanRow] : []),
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
/** The build that matched few people to a home: how many at home, and how many with no address at all. */
export const LOW = { home: 43, out: 96 }

/** Its people in the order they are matched: the few homes and the many without an address are spread through the offices. */
export function lowOrder(sc: ScenarioKey): Cell[] {
  const n = SC[sc].n
  const a: Cell[] = new Array(n).fill("o")
  for (let i = 0; i < LOW.home; i++) a[Math.floor(((i + 0.5) * n) / LOW.home)] = "h"
  for (let i = 0, left = LOW.out; left > 0 && i < n; i++) {
    const at = (i * 13 + 5) % n
    if (a[at] !== "o" || i % 2) continue
    a[at] = "x"
    left--
  }
  return a
}

export function progOf(sc: ScenarioKey, p: number) {
  const s = SC[sc]
  const f = Math.min(1, p / 0.3)
  const m = Math.max(0, (p - 0.3) / 0.7)
  const done = Math.floor(s.n * m)
  const k = order(sc)
  let home = 0
  for (let i = 0; i < done; i++) if (k[i] === "h") home++
  const found = Math.floor(s.n * f)
  // Someone found means a company searched.
  return { co: Math.max(found ? 1 : 0, Math.floor(50 * f)), found, done, home, find: f < 1 }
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

/** The balance does not cover the build. A free audience is never short. */
/** What the go card says the build will find, and cost. */
export const estOf = (c: Client) => c.est ?? SC[c.sc].tok

const up10 = (x: number) => Math.ceil(x / 10) * 10

/** How far the limit of a build can be set: from nothing to the whole balance. */
export function limRange(c: Client) {
  // From nothing to all the client has. It starts a fifth over the estimate, which is a guess, or
  // at the balance when that is less.
  const max = c.tokens
  return { min: 0, max, def: Math.min(max, up10(estOf(c) * 1.2)) }
}

/** The limit of the build: the client's, or a fifth over the estimate. */
export function limOf(c: Client) {
  const r = limRange(c)
  return c.lim === null ? r.def : Math.max(r.min, Math.min(r.max, c.lim))
}

/** How far the limit of a paused build can be raised: over what is spent, up to the balance. */
export function raiseRange(c: Client) {
  const spent = progOf(c.sc, c.prog).found
  const max = Math.max(spent, c.tok0)
  return { min: Math.min(max, spent + 10), max, def: Math.min(max, up10(spent * 1.3)) }
}

export const shortOf = (c: Client) => !c.free && c.tokens < estOf(c)

export function tokNow(c: Client) {
  if (c.free) return c.tokens
  // A token is a person found: the balance goes down as the search finds them, from what it was at the go.
  return c.phase === "building" ? c.tok0 - (c.cut ?? progOf(c.sc, c.prog).found) : c.tokens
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

/** Under this share of people matched to a home, the match is low and the client is told. */
export const LOW_MATCH = 0.15

/** The people a stopped build keeps: the first `cut` found, with the addresses their matching gives. */
export function partOf(sc: ScenarioKey, cut: number, co: number) {
  const cells = order(sc).slice(0, cut)
  return { n: cut, home: cells.filter((k) => k === "h").length, out: cells.filter((k) => k === "x").length, co }
}

function newAud(sc: ScenarioKey, mode: Mode = "both", free = false, part?: Audience["part"]): Audience {
  const s = part ?? SC[sc]
  const office = s.n - s.home - s.out
  return {
    sc, view: sc, comm: false, rm: {}, pick: {}, mode, q: "", lvl: "all", page: 1, name: NAME0, tok: s.n, part,
    think: false, sent: false, tried: false, err: false, undo: null, saved: true, boot: false, file: null, chat: false, comp: "Remove the communications people.",
    dock: [
      A([
        // Short, and after the card: the card has the figures, so this says only where the letters go, then asks.
        "Your audience is ready. " +
          // A low match is said first, since it changes what the letters are. Only this audience's own figure: what is usual is not the client's to know.
          (s.home / s.n < LOW_MATCH ? "Only " + Math.round((100 * s.home) / s.n) + "% of the people matched a home address. " : "") +
          s.home + " letters go to homes" + (mode === "home" ? "; the other " + (office + s.out) + " people get no letter." : s.out ? ", " + office + " to offices, and " + (s.out === 1 ? "1 person gets no letter." : s.out + " people get no letter.") : " and " + office + " to offices.") +
          // After the free one, what the next will cost: said once, here.
          (free ? " This one was free; the next costs 1 token per person found." : "") +
          // One paragraph, as Atlas's other answers are: two would be set apart by a wider gap than the lines of one.
          " Want to change anything? Edit it on the audience page, or tell me.",
      ]),
    ],
  }
}

const added = (a: Audience) => a.add?.state === "done"
const ADD_HOME = PEOPLE.filter((p) => p.plus && p.d === "h").length
const AT = new Map(PEOPLE.map((p, i) => [p, i]))
/** Where a person's letter goes in this audience. In the one with a low home match, few of them are at home. */
export const destOf = (a: Audience, p: Person): Dest => {
  if (!a.low) return p.d
  const i = AT.get(p) ?? 0
  return i % 14 === 3 ? "h" : i % 6 === 1 ? "x" : "o"
}
const inAud = (a: Audience, p: Person) => (!p.x || !!a.dense) && (!p.plus || added(a)) && !a.rm[p.n] && !(a.comm && isComm(p)) && (a.view === "full" || p.vp || !!p.plus) && (!a.seg || destOf(a, p) === "h")

/** From this many letters to one address, the audience page says so. */
export const DENSE_MIN = 100

export type DenseAddress = { c: string; l: string; n: number; people: Person[] }

/**
 * The addresses that each get very many of this audience's letters, the largest first: none when
 * the client keeps them, or when the letters go to homes only. The people of a company matched at
 * the office share its address.
 */
export function denseOf(a: Audience): DenseAddress[] {
  if (!a.dense || a.dense.kept || a.seg || a.mode === "home") return []
  const by = new Map<string, DenseAddress>()
  for (const p of PEOPLE) {
    if (destOf(a, p) !== "o" || !inAud(a, p)) continue
    const at = by.get(p.c) ?? { c: p.c, l: p.l, n: 0, people: [] }
    at.n++
    at.people.push(p)
    by.set(p.c, at)
  }
  return [...by.values()].filter((at) => at.n >= DENSE_MIN).sort((x, y) => y.n - x.n)
}

/**
 * With at most `cap` letters to an address, who of its people stays and who leaves: the most
 * senior stay, and among equals the first found.
 */
export function denseSplit(at: DenseAddress, cap: number) {
  const ranked = [...at.people].sort((x, y) => Number(y.vp) - Number(x.vp))
  return { stay: ranked.slice(0, cap), leave: ranked.slice(cap) }
}

/** What the page and the dialog say of them, in one line and the line under it. */
export function denseTitle(list: DenseAddress[]) {
  const n = num(list.reduce((sum, at) => sum + at.n, 0))
  return list.length === 1 ? n + " letters go to one address" : n + " letters go to " + num(list.length) + " addresses"
}
export function denseNote(list: DenseAddress[]) {
  if (list.length === 1) return "The office of " + list[0].c + " in " + list[0].l + "."
  if (list.length === 2) return "The offices of " + list[0].c + " and " + list[1].c + "."
  return "The offices of " + list[0].c + ", " + list[1].c + " and " + num(list.length - 2) + " more."
}

export function counts(a: Audience) {
  const s = a.part ?? SC[a.view]
  let n = s.n
  let home = s.home
  let out = s.out
  if (a.comm && a.view === "full") {
    n -= COMM.n
    home -= COMM.home
  }
  if (added(a)) {
    n += ADD.n
    home += ADD_HOME
  }
  for (const p of PEOPLE) {
    if (a.rm[p.n] && (!p.plus || added(a)) && !(a.comm && isComm(p)) && (a.view === "full" || p.vp || p.plus)) {
      n--
      if (destOf(a, p) === "h") home--
      if (destOf(a, p) === "x") out--
    }
  }
  // A home-only segment is the people matched to a home, and nobody else.
  if (a.seg) return { n: home, home, out: 0, off: 0 }
  return { n, home, out, off: n - home - out }
}

/** The name a new home-only segment of the audience on the page would take: not one that is already used. */
export function segName(st: State) {
  const base = (st.au?.name ?? NAME0) + " · Home only"
  const used = new Set([st.au, ...st.others].map((a) => a?.name))
  let name = base
  for (let i = 2; used.has(name); i++) name = base + " " + i
  return name
}

export function letters(a: Audience) {
  const k = counts(a)
  return a.seg || a.mode === "home" ? k.home : k.n - k.out
}

/** How many people a page of the table holds. */
export const PAGE_SIZE = 12

export function listOf(a: Audience) {
  const q = a.q.trim().toLowerCase()
  const list = PEOPLE.filter(
    // A stopped build whose people all got an address shows nobody without one.
    (p) => inAud(a, p) && !(a.part && !a.part.out && destOf(a, p) === "x") && (a.lvl === "all" || destOf(a, p) === a.lvl) && (!q || (p.n + " " + p.t + " " + p.c + " " + p.l).toLowerCase().indexOf(q) >= 0)
  )
  const sort = a.sort
  // The people just added come first, where the client sees them.
  if (!sort) return added(a) ? [...list.filter((p) => p.plus), ...list.filter((p) => !p.plus)] : list
  const by = sort.by
  const way = sort.desc ? -1 : 1
  // Equal values keep the order Atlas found them in.
  return list.sort((x, y) => way * (by === "d" ? DEST_ORDER.indexOf(destOf(a, x)) - DEST_ORDER.indexOf(destOf(a, y)) : x[by].localeCompare(y[by])))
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
  if (/\badd\b|\balso\b|\binclude\b/i.test(t)) {
    if (u.add) return void u.dock.push(A("In this prototype I can add people to an audience once."))
    // Removing costs nothing. Adding is a search: it has a plan and a cost, and waits for the go.
    u.add = { state: "ask" }
    return void u.dock.push(A("That takes a new search. Here is the plan. Check it, then add them or tell me what to change."))
  }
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

/* ---------- an audience from a file upload ---------- */

/** Address verification of an uploaded audience: not done, running, done. */
export type Verify = "no" | "run" | "yes"
/** The third upload was never verified. */
const VER0: Verify[] = ["yes", "yes", "no", "yes"]
/** For each upload: its file, the day its addresses were verified, and the campaigns it is used in. */
const UPLOADS: { file: string; verified: string; camps: [string, string][] }[] = [
  { file: "q4-prospects-bay-area.csv", verified: "Dec 2, 2026", camps: [["Q4 prospects · letter", "Draft"], ["Fall open house", "Mailed Oct 20, 2026"]] },
  { file: "active-clients.xlsx", verified: "Nov 18, 2026", camps: [["Client follow-up · November", "Mailed Nov 24, 2026"]] },
  { file: "trade-shows-2026.csv", verified: "", camps: [] },
  { file: "newsletter-us.csv", verified: "Nov 4, 2026", camps: [["Holiday offer", "Draft"], ["Summer catalog", "Mailed Aug 31, 2026"], ["Back to school", "Mailed Sep 9, 2026"]] },
]
export const VERIFIED_TODAY = new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })

export type Upload = {
  i: number
  name: string
  file: string
  created: string
  ver: Verify
  verified: string
  /** The rows of the file that were imported. */
  rows: number
  /** Removed by the verification, and corrected by it. Zero until it has run. */
  bad: number
  moved: number
  /** The people a campaign would mail: the rows, less the undeliverable ones once verified. */
  recipients: number
  camps: [string, string][]
}

/** An uploaded audience with its figures as they are now. */
export function uploadOf(st: State, i: number): Upload {
  const [name, n, created] = OLD[i]
  const u = UPLOADS[i]
  const ver = st.ver[i]
  // The list had the count after verification for those verified from the start: their file had more rows.
  const rows = VER0[i] === "yes" ? Math.round(n / 0.971) : n
  const bad = ver === "yes" ? (VER0[i] === "yes" ? rows - n : Math.round(rows * 0.029)) : 0
  const moved = ver === "yes" ? Math.round(rows * 0.043) : 0
  return { i, name, file: u.file, created, ver, verified: ver === "yes" ? u.verified || VERIFIED_TODAY : "", rows, bad, moved, recipients: rows - bad, camps: u.camps }
}

export type Recipient = { first: string; last: string; a1: string; a2: string; city: string; state: string; zip: string }
const FIRST = ["Dana", "Marcus", "Irene", "Theo", "Priya", "Caleb", "Nora", "Luis", "Hannah", "Omar", "Grace", "Ethan", "Maya", "Victor", "Elena", "Jonah", "Ruth", "Andre", "Chloe", "Samir", "Lydia", "Owen", "Tessa", "Diego"]
const LAST = ["Whitfield", "Oyelaran", "Castellano", "Brandt", "Raman", "Hollis", "Lindqvist", "Moreno", "Abbott", "Haddad", "Nakamura", "Price", "Okafor", "Delgado", "Sorensen", "Vance", "Kowalski", "Bishop", "Tran", "Mercer", "Ferreira", "Douglas", "Ibarra", "Stone", "Pruitt", "Yilmaz", "Greer"]
const STREET = ["Alder St", "Lakeview Dr", "Juniper Ct", "N Halsted St", "Maple Ave", "Mission St", "Birchwood Ln", "Cedar Rd", "W 14th St", "Prospect Ave", "Harbor Blvd", "Elm St", "Sycamore Way", "Ridgecrest Dr", "Canal St", "Orchard Rd", "S Grand Ave"]
const PLACE: [string, string, number][] = [["Portland", "OR", 97201], ["Austin", "TX", 78701], ["Denver", "CO", 80202], ["Chicago", "IL", 60601], ["Oakland", "CA", 94601], ["San Jose", "CA", 95110], ["Seattle", "WA", 98101], ["Phoenix", "AZ", 85003], ["Atlanta", "GA", 30303], ["Columbus", "OH", 43201], ["Raleigh", "NC", 27601], ["Tampa", "FL", 33602], ["Boston", "MA", 2108], ["Madison", "WI", 53703]]
const UNIT = ["", "", "", "", "Apt 3", "", "", "Unit 12", "", "Ste 200", "", "", "Apt 5B", ""]

/** The rows of an upload's file, made up and always the same. */
export function recipientsOf(u: Upload): Recipient[] {
  const out: Recipient[] = []
  let x = 7 + u.i * 101
  const next = (n: number) => ((x = (x * 1103515245 + 12345) & 0x7fffffff), (x >> 8) % n)
  for (let k = 0; k < u.rows; k++) {
    const [city, state, zip] = PLACE[next(PLACE.length)]
    out.push({ first: FIRST[next(FIRST.length)], last: LAST[next(LAST.length)], a1: 100 + next(8900) + " " + STREET[next(STREET.length)], a2: UNIT[next(UNIT.length)], city, state, zip: String(zip + next(40)).padStart(5, "0") })
  }
  return out
}

/** Which rows the verification removed, and which it corrected: spread through the file, never the same row. */
export function sharesOf(u: Upload) {
  const every = (count: number, shift: number) => {
    const set = new Set<number>()
    for (let k = 0; k < count; k++) set.add((Math.floor((k * u.rows) / Math.max(1, count)) + shift) % u.rows)
    return set
  }
  return { bad: every(u.bad, 3), moved: every(u.moved, 11) }
}

/* ---------- the strip above the page: where we are, where a jump lands, what comes next ---------- */

export type Jump = "start" | "talk" | "go" | "build" | "away" | "prep" | "ready" | "aud" | "csv" | "csvnew" | "list" | "low" | "free" | "freego" | "freeready" | "freelist" | "stopped" | "paused" | "limit" | "badfile" | "nostart" | "failed" | "empty" | "lowmatch" | "dense" | "edit" | "add"

export const JUMPS: [Jump, string][] = [
  ["start", "Start"],
  ["talk", "Conversation"],
  ["go", "Final go"],
  ["build", "Loading"],
  ["away", "Left during the build"],
  ["prep", "Preparing"],
  ["ready", "Ready"],
  ["aud", "Audience"],
  ["edit", "Edit with Atlas"],
  ["add", "Adding to an audience"],
  ["dense", "Many letters to one address"],
  ["list", "Audiences list"],
  ["csv", "Verified"],
  ["csvnew", "Not verified"],
  ["low", "Not enough tokens"],
  ["stopped", "Build stopped"],
  ["paused", "Out of tokens mid-build"],
  ["limit", "Spending limit reached"],
  ["badfile", "File not readable"],
  ["nostart", "Build could not start"],
  ["failed", "Build failed midway"],
  ["empty", "Nobody found"],
  ["lowmatch", "Low home match"],
  ["free", "Start"],
  ["freego", "Final go"],
  ["freeready", "Ready"],
  ["freelist", "Audiences list"],
]

/**
 * The states in the strip, in the menus they are picked from: one menu for building an audience,
 * one for what is done with it afterwards. In a menu the states are in groups, each under its
 * label: the story in order, then the cases off it. A new page goes in the menu it belongs to.
 */
export const JUMP_MENUS: { name: string; groups: { label: string; items: Jump[] }[] }[] = [
  {
    name: "Build flow",
    groups: [
      { label: "Steps", items: ["start", "talk", "go", "build", "prep", "ready"] },
      // Off the story, with nothing wrong: the go with too few tokens, and the client elsewhere while it builds.
      { label: "Side paths", items: ["low", "away"] },
      { label: "Interruptions", items: ["stopped", "paused", "limit"] },
    ],
  },
  {
    name: "Audience",
    groups: [
      { label: "Steps", items: ["aud", "edit", "add", "list"] },
      // The audience is built and can be used, and something about it is worth a look.
      { label: "Alerts", items: ["lowmatch", "dense"] },
    ],
  },
  { name: "First audience free", groups: [{ label: "Steps", items: ["freelist", "free", "freego", "freeready"] }] },
  {
    name: "Errors",
    groups: [
      { label: "Before the build", items: ["badfile", "nostart"] },
      { label: "During the build", items: ["failed"] },
      { label: "Result", items: ["empty"] },
    ],
  },
  // An audience the client uploaded as a file: the page it has, before and after its addresses are verified.
  { name: "File upload", groups: [{ label: "Audience page", items: ["csvnew", "csv"] }] },
]

export function whereOf(st: State): Jump {
  const c = st.c
  // The free first audience has its own states in the strip, where it differs from the paid flow.
  // Where the free flow starts: the client's audiences, with none from Atlas yet.
  if (c.free && c.page === "audiences" && !st.au) return "freelist"
  if (c.free && c.page === "atlas") {
    if (c.phase === "done" && st.au) return "freeready"
    if (c.phase === "chat") return c.perm ? "freego" : c.msgs.length ? "talk" : "free"
  }
  // The client left the build for their audiences: its row there says how far it is.
  if (c.page === "csv") return st.ver[st.csv] === "yes" ? "csv" : "csvnew"
  if (c.page === "audiences" && c.phase === "building") return "away"
  if (c.page === "audiences") return "list"
  if (c.cut !== null && c.phase === "done" && c.page === "atlas") return "stopped"
  if (c.pause) return c.pause === "limit" ? "limit" : c.pause === "error" ? "failed" : "paused"
  if (c.err === "low" && c.phase === "done" && c.page === "atlas") return "lowmatch"
  if (c.err === "file") return "badfile"
  if (c.err === "start") return "nostart"
  if (c.err === "empty") return "empty"
  if (c.phase === "building" && c.sort) return "prep"
  if (c.page === "aud") return st.au?.add && st.au.add.state !== "done" ? "add" : st.au?.dense ? "dense" : st.au?.chat ? "edit" : "aud"
  if (c.phase === "done" && st.au) return "ready"
  if (c.phase === "building") return "build"
  if (c.perm) return shortOf(c) ? "low" : "go"
  return c.msgs.length ? "talk" : "start"
}

/** The step of the conversation where the client says who to leave out. */
const WHO_OUT = 4
/** The ready answer to it when there is nobody. */
export const NO_ONE_OUT = "Nobody to leave out."
/** Atlas's answer to it: whose people it leaves out, then its last question. */
const settled = (excl: string | null): Msg => A((excl ? "I will leave out anyone already in " + excl + ". " : "Nobody is left out. ") + ASK_LETTERS)

/** The audiences that can be named with "@": the ones Atlas built, then the client's uploads. */
export function refsOf(st: State): { name: string; note: string }[] {
  const built = [st.au, ...st.others].filter((a): a is Audience => !!a)
  return [
    ...built.map((a) => ({ name: a.name, note: num(counts(a).n) + " people · Atlas B2B" })),
    ...OLD.map(([name, n]) => ({ name, note: num(n) + " recipients · File upload" })),
  ]
}

function talkTo(st: State, n: number) {
  const c = st.c
  for (let i = 0; i < n; i++) {
    c.msgs.push(U(TALK[i].pre, TALK[i].file))
    c.got = TALK[i].got
    const say = TALK[i].say
    if (i === WHO_OUT) c.excl = KNOWN
    c.msgs.push(i === WHO_OUT ? settled(c.excl) : say ? { ...say } : recap("full"))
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
  // The limit of the go is the one the build keeps.
  c.lim = limOf(c)
  c.msgs.push(
    { k: "done", text: c.free ? "Confirmed · free" : "Confirmed · up to " + num(c.lim!) + " tokens" },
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
  // A stopped build keeps and costs only what it had found.
  const part =
    c.err === "low"
      ? // Everyone is found, and few of them at home: most letters go to offices.
        { n: SC[c.sc].n, home: LOW.home, out: LOW.out, co: 50 }
      : c.cut === null
        ? undefined
        : partOf(c.sc, c.cut, c.cutCo)
  c.prog = 1
  c.tokens = c.free ? c.tok0 : c.tok0 - (part ? part.n : SC[c.sc].n)
  st.au = newAud(c.sc, c.mode, c.free, part)
  if (c.err === "low") st.au.low = true
  if (c.free) st.au.tok = 0
  st.others = []
  c.sort = true
  if (open && c.page !== "audiences") c.page = "aud"
}

/**
 * The build is stopped while it is finding people. It looks for no more: the people found so far
 * are kept and paid for, their addresses are matched, and they are the audience. Stopped before
 * anyone was found, nothing is built or paid: the go is asked again.
 */
function stopBuild(st: State, said = "Stopped · keeping") {
  const c = st.c
  const q = progOf(c.sc, c.prog)
  if (c.phase !== "building" || !q.find) return false
  if (!q.found) {
    c.phase = "chat"
    c.perm = true
    c.prog = 0
    // The two lines the go added: "Confirmed" and "Started".
    c.msgs.splice(-2, 2)
    return true
  }
  // The search ends here. The build goes on to its second stage with the people found: their
  // addresses are not matched yet, and an audience without them could not be mailed.
  c.cut = q.found
  c.cutCo = q.co
  c.prog = 0.3
  c.pause = false
  c.msgs.push({ k: "done", text: said + " the " + num(q.found) + (q.found === 1 ? " person found" : " people found") })
  return true
}

/**
 * Where the search has to wait, as progress: when the limit of the go is reached, or the balance
 * is all spent. Null when both cover everyone.
 */
function capOf(c: Client) {
  const n = SC[c.sc].n
  const cap = Math.min(c.tok0, c.lim ?? c.tok0)
  return !c.free && c.cut === null && cap < n ? (0.3 * (cap + 0.5)) / n : null
}

/**
 * The tokens ran out while people were being found: a token is a person found, and the search
 * found more than the estimate said. The search waits there. The client buys tokens and it goes
 * on, or keeps the people found, as when a build is stopped.
 */
function pauseBuild(st: State) {
  const c = st.c
  const cap = capOf(c)
  if (cap === null) return
  c.prog = cap
  c.pause = c.lim !== null && c.lim < c.tok0 ? "limit" : "tokens"
  const q = progOf(c.sc, c.prog)
  // A change of the card's state is a line of the history: the card has the figures and what can be done.
  c.msgs.push({
    k: "done",
    icon: "pause",
    text: c.pause === "limit" ? "Paused · spending limit of " + num(c.lim!) + " tokens reached" : "Paused · out of tokens after " + num(q.found) + " people",
  })
}

/**
 * The search broke off on our side while people were being found. What it found is kept, and the
 * client is charged for those people only. It can be tried again from there, or ended with them.
 */
function failBuild(st: State) {
  const c = st.c
  c.pause = "error"
  const q = progOf(c.sc, c.prog)
  c.msgs.push({ k: "done", icon: "alert", text: "Interrupted after " + num(q.found) + " people" })
}

/**
 * After a search that found nobody: Atlas's question, under the card that shows the empty result
 * and right over the field it is answered in. One object, so the thread knows it from draw to draw.
 */
export const NONE_ASK: Msg[] = [A("Nobody in marketing at director level or above works at these 50 companies. Should I include senior managers, or add more companies?")]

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
  if (key === "away") {
    // The build runs, and the client is in Audiences: the row of the build is the way back to it.
    talkTo(st, END)
    started(st)
    c.prog = 0.4
    c.page = "audiences"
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
  if (key === "aud" || key === "list" || key === "dense" || key === "edit" || key === "add") {
    talkTo(st, END)
    started(st)
    ready(st)
    // A few of the 50 companies have a large marketing team at one office.
    if (key === "dense" && st.au) st.au.dense = {}
    if (key === "list" && st.au) st.au.saved = true
    // Atlas is open beside the audience; for "add", the client has asked for more people and the plan waits.
    if ((key === "edit" || key === "add") && st.au) st.au.chat = true
    if (key === "add" && st.au) {
      st.au.tried = true
      st.au.comp = ""
      audSay(st.au, ADD.ask)
      st.au.dock.splice(-1, 0, U(ADD.ask))
    }
  }
  if (key === "list") c.page = "audiences"
  if (key === "csv" || key === "csvnew") {
    c.page = "csv"
    st.csv = key === "csv" ? 0 : 2
  }
  if (key === "paused") {
    // The estimate was under what the search finds, and the balance just over the estimate.
    c.est = 380
    c.tokens = 400
    talkTo(st, END)
    started(st)
    pauseBuild(st)
  }
  if (key === "limit") {
    // The estimate was under what the search finds, and the limit a fifth over the estimate.
    c.est = 400
    talkTo(st, END)
    started(st)
    pauseBuild(st)
  }
  if (key === "badfile") {
    // The list is a spreadsheet with a password: Atlas cannot open it, and says what to send in its place.
    talkTo(st, 2)
    c.err = "file"
    c.msgs.push({ k: "u", text: "Here it is.", file: "target-accounts-q1.xlsx · Could not be read", bad: true })
    c.msgs.push(A("I could not open target-accounts-q1.xlsx: the file is protected by a password. Send it without the password or as a CSV, or paste the company names here."))
  }
  if (key === "nostart") {
    talkTo(st, END)
    c.err = "start"
  }
  if (key === "failed") {
    talkTo(st, END)
    started(st)
    c.prog = 0.17
    failBuild(st)
  }
  if (key === "empty") {
    // All 50 companies searched, and nobody with these titles: nothing is built or charged.
    talkTo(st, END)
    started(st)
    c.phase = "chat"
    c.perm = false
    c.err = "empty"
    c.msgs.push({ k: "done", no: true, text: "Search finished · nobody found · no tokens used" })
    c.comp = "Include senior managers."
    c.q = END
  }
  if (key === "lowmatch") {
    talkTo(st, END)
    started(st)
    c.err = "low"
    ready(st, false)
  }
  if (key === "stopped") {
    talkTo(st, END)
    started(st)
    c.prog = 0.13
    stopBuild(st)
    ready(st, false)
  }
  if (key === "free" || key === "freego" || key === "freeready" || key === "freelist") {
    c.free = true
    // A client new to Atlas B2B has bought no tokens yet: the free audience is built on an empty balance.
    c.tokens = c.tok0 = 0
    // From the list, "Build with Atlas B2B" opens the start screen, and its opening plays there.
    if (key === "freelist") c.page = "audiences"
    if (key === "freego" || key === "freeready") c.freeSeen = true
    if (key === "freego" || key === "freeready") talkTo(st, END)
    if (key === "freeready") {
      started(st)
      ready(st, false)
    }
  }
  return st
}

/** What the "Next" button of the strip does: the next natural click, named. */
export function nextOf(st: State): [string, string] | null {
  const c = st.c
  if (st.modal === "camp2") return ["close", "Back to the audience"]
  if (st.modal === "tokens") return ["bought", "Add tokens"]
  if (st.modal === "free") return ["freeGo", "Build my first audience"]
  if (st.modal === "stop") return ["stop2", "Stop the build"]
  if (st.modal) return null
  if (c.page === "aud" && st.au?.add && st.au.add.state !== "done") return st.au.add.state === "ask" ? ["add:go", "Add the people"] : null
  if (c.page === "aud" && st.au) return st.au.think ? null : !st.au.tried ? (st.au.chat ? ["send:d", "Change it by chat"] : ["chat", "Edit it with Atlas"]) : !st.au.saved ? ["save", "Save the changes"] : st.au.sent ? ["page:audiences", "See it in Audiences"] : ["camp", "Create the campaign"]
  if (c.page === "csv") return st.ver[st.csv] === "no" ? ["verify", "Verify the addresses"] : st.ver[st.csv] === "run" ? null : ["page:audiences", "Back to audiences"]
  if (c.page === "audiences" && c.phase === "building") return ["page:atlas", "Return to the build"]
  if (c.page === "audiences") return !st.au ? ["page:atlas", "Open Atlas B2B"] : ["restart", "Start again"]
  if (c.think) return null
  if (c.pause === "error") return ["retry", "Try again"]
  if (c.pause) return c.pause === "limit" ? ["raise", "Add to the limit"] : ["tokens", "Buy tokens"]
  if (c.phase === "building") return ["skip", c.sort ? "Finish preparing" : "Skip the wait"]
  if (c.phase === "done" && c.page === "atlas" && st.au) return ["open", "Go to the audience"]
  if (c.perm) return shortOf(c) ? ["tokens", "Buy tokens"] : ["allow", "Build"]
  if (c.phase === "chat" && c.q === END - 1 && !c.comp) return ["answer:" + HOME_OR_OFFICE, "Pick “Home, otherwise office”"]
  return ["send:c", "Send the message"]
}

/**
 * What the client types before the next step of the story, when that step sends a message: what
 * is in the field, or what the step sends when the field is empty.
 */
export function nextText(st: State, action: string) {
  const c = st.c
  if (action === "send:d") return st.au?.comp ?? ""
  if (action !== "send:c") return ""
  return c.comp || (c.file ? TALK[2].pre : !c.msgs.length && c.phase === "chat" ? TALK[0].pre : "")
}

/* ---------- the running prototype ---------- */

export type Host = {
  /** The state changed: draw it. */
  draw: () => void
  toast: (title: string, description?: string, error?: boolean, /** A button on the toast: its label and the action it does. */ action?: [string, string]) => void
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
      // Paused: nothing moves until the client answers.
      if (c.pause) {
        this.iv = null
        return
      }
      // While the client is asked whether to stop, the search waits: the figures of the question hold.
      if (this.st.modal === "stop") {
        this.iv = window.requestAnimationFrame(frame)
        return
      }
      c.prog = Math.min(1, c.prog + dt / 38)
      const cap = capOf(c)
      if (cap !== null && c.prog >= cap) {
        pauseBuild(this.st)
        // The client is elsewhere in the app: the card that says so is not in front of them.
        if (c.page !== "atlas")
          this.host.toast(
            (c.pause as Client["pause"]) === "limit" ? "Build paused: spending limit reached" : "Build paused: out of tokens",
            num(progOf(c.sc, c.prog).found) + " people found so far.",
            false,
            ["page:atlas", "View build"]
          )
      }
      if (c.prog >= 1 && !c.sort) {
        // Everyone is checked: the squares sort themselves by answer, and then the audience shows.
        c.sort = true
        const st = this.st
        this.later(SORT_MS, () => {
          if (this.st !== st || c.phase !== "building") return
          ready(st, false)
          // The client is elsewhere in the app: they are told, and taken to the audience if they ask.
          if (c.page !== "atlas") this.host.toast("Your audience is ready", num(counts(st.au!).n) + " people found.", false, ["page:aud", "Open audience"])
          this.host.draw()
        })
      }
      this.host.draw()
      this.iv = window.requestAnimationFrame(frame)
    }
    this.iv = window.requestAnimationFrame(frame)
  }

  /** The state last picked in the strip: "Restart" goes back to it. */
  private picked: Jump | null = null

  private renew() {
    const old = this.st.c
    const t = old.phase === "building" ? old.tok0 : old.tokens
    this.st.c = freshClient()
    this.st.c.tokens = t
    // Still free if nothing was built with it: a conversation left before the go does not use it up.
    this.st.c.free = old.free && old.phase === "chat"
    this.st.c.freeSeen = old.freeSeen
  }

  /**
   * An audience built by Oppizi's own people, in Core, is delivered to a team: it is in that
   * team's audiences, as one they built themselves would be, and its search is paid with their tokens.
   */
  receive(team: number, sc: ScenarioKey, mode: Mode, name: string = NAME0) {
    const st = this.st
    this.stop()
    if (st.acc !== team || st.c.phase === "building") {
      st.acc = team
      st.c = freshClient()
      st.c.tokens = ACC[team].tok
    }
    st.c.tokens = st.c.tok0 = Math.max(0, st.c.tokens - SC[sc].n)
    st.au = { ...newAud(sc, mode), name, by: "ops" }
    st.others = []
    st.modal = null
    st.c.page = "audiences"
    this.picked = null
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
      // Back to the state last picked in the strip, as it was when picked: whoever is showing
      // "Build stopped" starts that again, not the whole prototype. With none picked, the start.
      this.stop()
      this.st = this.picked ? at(this.picked, st) : fresh()
      draw()
      if (this.st.c.phase === "building") this.run()
      return
    }
    if (a === "jump") {
      this.stop()
      this.picked = v as Jump
      this.st = at(v as Jump, st)
      draw()
      if (this.st.c.phase === "building") this.run()
      return
    }
    // The first time a client with a free audience goes to Atlas, the welcome opens where they
    // are, and only its button takes them on: the page behind it does not change under it.
    if ((a === "newAtlas" || (a === "page" && v === "atlas")) && c.free && !c.freeSeen && c.page !== "atlas" && c.phase === "chat") {
      st.modal = "free"
      return draw()
    }
    if (a === "csv") {
      st.csv = +v
      c.page = "csv"
      return draw()
    }
    if (a === "verify") {
      const i = st.csv
      if (st.ver[i] !== "no") return
      st.ver[i] = "run"
      // The real check takes longer and ends with an email; here it is a few seconds.
      this.later(4200, () => {
        if (this.st.ver[i] !== "run") return
        this.st.ver[i] = "yes"
        const u = uploadOf(this.st, i)
        this.host.toast("Addresses verified", num(u.recipients) + " deliverable recipients in " + u.name + ".")
        draw()
      })
      return draw()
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
      st.others = []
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
      // "chat:on" opens it and leaves it open: the audience was opened for Atlas, from the list.
      if (st.au) st.au.chat = v === "on" ? true : !st.au.chat
      return draw()
    }
    if (a === "swap") {
      // Another of the client's audiences takes the page, opened from the list.
      const next = st.others[+v]
      if (!st.au || !next) return
      st.others[+v] = st.au
      st.au = next
      next.q = ""
      next.lvl = "all"
      next.page = 1
      c.page = "aud"
      return draw()
    }
    if (a === "segment") {
      // Asked first: it makes a second audience, and the client should mean to.
      if (!st.au || st.au.seg) return
      st.modal = "segment"
      return draw()
    }
    if (a === "segment2") {
      // A second audience with only the people matched to a home. The one it is made from is not
      // touched and stays on the page; nothing is paid, since the addresses are already bought.
      // From here on the two are separate audiences: neither knows the other.
      const from = st.au
      st.modal = null
      if (!from || from.seg) return draw()
      const seg = newAud(from.sc, from.mode)
      seg.view = from.view
      seg.comm = from.comm
      seg.rm = { ...from.rm }
      seg.seg = true
      seg.name = segName(st)
      seg.tok = 0
      seg.dock = [A(["Want to change anything in this audience? Tell me."])]
      st.others.unshift(seg)
      draw()
      return this.host.toast("Home-only segment created", "“" + seg.name + "” is in Audiences")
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
    if (a === "lim") {
      // The limit, moved on the final go; or added to on a paused build, which then goes on.
      const n = Number(v)
      if (c.phase === "chat") {
        c.lim = n
        return draw()
      }
      if (c.pause !== "limit" || n <= progOf(c.sc, c.prog).found) return
      c.lim = Math.min(n, c.tok0)
      c.pause = false
      st.modal = null
      c.msgs.push({ k: "done", text: num(c.lim - progOf(c.sc, c.prog).found) + " tokens added to the limit · search resumed" })
      draw()
      return this.run()
    }
    if (a === "raise") {
      if (c.pause !== "limit") return
      st.modal = "limit"
      return draw()
    }
    if (a === "retry") {
      // After a failure on our side: the search goes on from where it broke off.
      if (c.pause !== "error") return
      c.pause = false
      c.msgs.push({ k: "done", text: "Search resumed" })
      draw()
      return this.run()
    }
    if (a === "keep") {
      // Out of tokens, and the client keeps what was found: the search ends as a stopped one does.
      if (!c.pause) return
      stopBuild(st, "Keeping")
      draw()
      return this.run()
    }
    if (a === "stop") {
      // Asked first, and the search waits for the answer: what is found so far is kept and paid for.
      if (c.phase !== "building" || c.pause || c.cut !== null || !progOf(c.sc, c.prog).find) return
      st.modal = "stop"
      return draw()
    }
    if (a === "stop2") {
      st.modal = null
      const none = !progOf(c.sc, c.prog).found
      const done = stopBuild(st)
      draw()
      if (done) this.host.toast("Search stopped", none ? "Nobody was found yet · no tokens used" : "Matching addresses for the people found")
      return
    }
    if (a === "freeSeen" || a === "freeGo") {
      // "freeGo" is the welcome's button: on to Atlas, with the field ready. "freeSeen" closes a welcome that opened over Atlas itself.
      c.freeSeen = true
      st.modal = null
      c.page = "atlas"
      this.host.focus("c")
      return draw()
    }
    if (a === "allow") {
      // The state of the strip where the build cannot start: the first go fails, and says so in a
      // toast. The card is as it was, so the same button is the way to try again; the next go works.
      if (c.err === "start") {
        c.err = null
        return this.host.toast("The build could not start", "No tokens were used. Try again in a moment.", true)
      }
      c.err = null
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
      // The card is about the audience that was built: if its segment has the page, give it back.
      const at = st.others.findIndex((x) => !x.seg)
      if (st.au.seg && at >= 0) [st.au, st.others[at]] = [st.others[at], st.au]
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
      // During a build the balance is the one of the go, less what the build has taken.
      if (c.phase === "building") c.tok0 += 5000
      else c.tokens += 5000
      const resumed = c.pause === "tokens"
      if (resumed) {
        c.pause = false
        c.lim = c.tok0
        c.msgs.push({ k: "done", text: "Tokens added · search resumed" })
      }
      draw()
      if (resumed) this.run()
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
    // A column's title: first A to Z, then Z to A, then back to the order Atlas found.
    if (a === "sort") {
      const by = v as SortKey
      u.sort = u.sort?.by !== by ? { by, desc: false } : u.sort.desc ? undefined : { by, desc: true }
      u.page = 1
      return draw()
    }
    // The plan to add people, on the table in the chat beside the audience: the go, or not.
    if (a === "add" && u.add?.state === "ask") {
      if (v !== "go") {
        u.add = undefined
        u.dock.push({ k: "done", no: true, text: "Cancelled · no tokens charged" })
        return this.think(u, () => void u.dock.push(A("Nothing added. What should I change?")))
      }
      u.add = { state: "run" }
      u.dock.push({ k: "done", text: "Confirmed · up to " + num(ADD.lim) + " tokens" })
      draw()
      return this.later(2600, () => {
        u.add = { state: "done" }
        u.tok += ADD.n
        u.saved = false
        u.page = 1
        c.tokens -= ADD.n
        u.dock.push({ k: "done", text: num(ADD.n) + " people found · " + num(ADD.n) + " tokens" })
        u.dock.push(A("Done: " + ADD.n + " people added, " + ADD_HOME + " at home and " + (ADD.n - ADD_HOME) + " at the office. They are first in the list."))
        u.comp = "Remove the communications people."
        draw()
      })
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
    if (a === "dense") {
      // From the line about these addresses: which they are, and what can be done, asked in a dialog.
      if (!denseOf(u).length) return
      st.modal = "dense"
      return draw()
    }
    if (a === "dense2") {
      // The people the client ticked at these addresses leave the audience, as a removal from the
      // table does: it can be undone. They come by name, one per line.
      const names = new Set(v.split("\n"))
      const out = denseOf(u).flatMap((at) => at.people).filter((p) => names.has(p.n))
      st.modal = null
      if (!out.length) return draw()
      snap(u)
      for (const p of out) u.rm[p.n] = true
      u.pick = {}
      draw()
      return this.host.toast(num(out.length) + (out.length > 1 ? " people" : " person") + " removed from the audience")
    }
    if (a === "dense3") {
      // The client has seen it and does not want it said again: the page stops saying it.
      st.modal = null
      if (u.dense) u.dense.kept = true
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
      // The Campaign Builder opens at once: no step in between.
      st.modal = "camp2"
      return draw()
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
      if (!t || u.think || (u.add && u.add.state !== "done")) return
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
    if (c.err === "empty") {
      // The client answers Atlas's question: it joins the conversation, and the empty result gives way to the new plan.
      c.msgs.push({ ...NONE_ASK[0] })
      c.err = null
      c.wider = /senior|manager/i.test(t)
    }
    // A new file was sent after one that could not be read.
    if (c.err === "file") c.err = null
    const known = refsOf(st)
    const refs = refsIn(t, known.map((r) => r.name))
    // "Find more people like @…", as the first message: the audience named is the model.
    const like = !c.msgs.length && refs.length > 0 && /like|similar/i.test(t) ? known.find((r) => r.name === refs[0]) : undefined
    c.msgs.push(U(t, c.file, known.map((r) => r.name)))
    c.comp = ""
    c.file = null
    this.host.focus("c")
    this.think(c, () => {
      if (like) {
        // Atlas reads who is in the audience, finds companies like theirs, and leaves out the people the client has.
        c.like = c.excl = like.name
        c.none = true
        c.got = 4
        c.q = END - 1
        c.msgs.push(
          A("Got it: more people like the " + like.note.split(" ")[0] + " in " + like.name + ". They are marketing directors and above at US software companies, so I found 50 similar companies, and I will leave out the people you already have. " + ASK_LETTERS)
        )
        c.comp = ""
        return
      }
      if (c.q >= END) {
        c.sc = /vp|c-level|ceo|cmo/i.test(t) ? "vp" : "full"
        c.msgs.push(c.wider ? A("Changed: senior managers are in. Here is the new plan.") : recap(c.sc, c.mode))
        c.perm = true
        return
      }
      if (nolist) {
        // Atlas finds the companies itself, and goes on to its last question.
        c.none = true
        c.got = 4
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
      // With the companies settled, an audience named with "@" is left out of this one.
      if (c.q === WHO_OUT) c.excl = refs[0] ?? null
      // A copy each time: the thread tells its messages apart by their object.
      const say: Msg = c.q === WHO_OUT ? settled(c.excl) : s.say ? { ...s.say } : recap("full", c.mode)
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
