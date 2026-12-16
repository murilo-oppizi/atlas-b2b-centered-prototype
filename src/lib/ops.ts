/*
 * Atlas B2B, the ops side, in Core. Oppizi's own people build an audience for a team, and see
 * what a client never does: every call to every source, what it answered, and what it cost.
 * Data and rules ported from JP's playable prototype of 3 Dec 2026 ("ops in OS"): the same
 * people, traces and costs. Everything is invented: phones are 555-01xx, emails example.com,
 * streets Sample, Example and Test.
 *
 * The conversation is one message: ops says who the team wants, with the team's file, and Atlas
 * answers with the plan. A second engine of the client side (`chat`) holds it, so the thread, the
 * plan and its limit are the client's own.
 */

import { ACC, Atlas, IDEAS, NAME0, PEOPLE, SC, estOf, nextOf as chatNextOf, num, progOf, type Dest, type Msg, type Person, type ScenarioKey } from "@/lib/atlas"

/* ---------- what each source answered, for each person ---------- */

/** What the sources hold on a person. `age` 0: no home record is proven, so there is none to show. */
type Vals = { age: number; born?: string; addr?: string; past?: string; phone?: string; mail?: string; dead?: boolean }

export type Call = {
  /** When it was read. */
  t: string
  src: string
  txt: string
  step: Step
  cost: string
}

export type Step = "Find" | "Profile" | "Record" | "Proof 1" | "Proof 2" | "Keys" | "Epsilon" | "Address" | "Errors"

export type Detail = {
  proof: string
  link: string
  cost: string
  /** Why the letter goes where it goes. */
  why: string
  /** What Epsilon gave back for the row, when it found one. */
  row: string
  tl: Call[]
  v: Vals
}

type Trace = { proof: string; link: string; cost: string; why: string; row: string; tl: [string, string, string][] }

const ROW = "1 row (the row stays on the Epsilon machine)"

const TRACE: Record<string, Trace> = {
  "Dana Whitfield": {
    proof: "Two sources",
    link: "Exact",
    cost: "$0.04 + 1 Clay credit",
    why: "Two sources prove the home record. An email and a phone from it lead to one row of the postal file, and that address is the one verified most recently.",
    row: ROW,
    tl: [
      ["18:42:09", "LinkedIn via Apify", "VP Brand & Creative at Alderpoint Software, San Jose."],
      ["18:42:11", "TruePeopleSearch via Apify", "One record: age 45, born 04/1981, 1428 Sample Ln, San Jose, CA 95125 (current)."],
      ["18:42:12", "TruePeopleSearch", "The record names Alderpoint Software: first proof."],
      ["18:42:14", "Clay", "Mobile (408) 555-0142, also on the record: second proof, from another source."],
      ["18:42:31", "Epsilon match service", "Keys sent: 1 email, 1 phone, born 04/1981, 2 addresses. The email and the phone lead to one row."],
    ],
  },
  "Marcus Oyelaran": {
    proof: "Two sources",
    link: "Exact, by birth only",
    cost: "$0.04",
    why: "Only the name with the birth month and year leads to a row; none of the addresses is on it. In the study of 2 Dec, a link found by birth alone was confirmed by another fact of the row 93.6 times in 100: not sure enough for a letter at home.",
    row: ROW,
    tl: [
      ["18:42:33", "LinkedIn via Apify", "Marketing Director at Bluefin Logistics, Seattle."],
      ["18:42:36", "FastPeopleSearch via Apify", "One record: age 47, born 09/1979, 77 Example Rd, Seattle, WA 98103 (current), 12 Test Ct, Tacoma (past)."],
      ["18:42:37", "FastPeopleSearch", "The record names Bluefin Logistics: first proof."],
      ["18:42:38", "WA company register", "Lists the same name at 77 Example Rd: second proof, from another source."],
      ["18:42:52", "Epsilon match service", "Keys sent: born 09/1979, 2 addresses. Name and birth lead to one row in Washington; the addresses are not on it."],
    ],
  },
  "Priya Raman": {
    proof: "One source",
    link: "Probable",
    cost: "$0.04",
    why: "One source only proves the home record, so a key from it is not enough to send a letter home.",
    row: ROW,
    tl: [
      ["18:43:02", "LinkedIn via Apify", "Director of Demand Generation at Cobalt Shield, Austin."],
      ["18:43:04", "TruePeopleSearch via Apify", "Two records with this name in Texas; one fits the age, at 9 Example Trl, Austin, TX 78704."],
      ["18:43:05", "TruePeopleSearch", "That record names Cobalt Shield: first proof."],
      ["18:43:07", "FastPeopleSearch via Apify", "The same database: it does not count as a second source."],
      ["18:43:21", "Epsilon match service", "A phone from the record leads to one row."],
    ],
  },
  "Jordan Ellis": {
    proof: "Two sources",
    link: "Not found",
    cost: "$0.04 + 1 Clay credit",
    why: "The home record is proven by two sources, but none of its keys is in the postal file, and several rows hold this name.",
    row: "",
    tl: [
      ["18:43:24", "LinkedIn via Apify", "CMO at Driftwood Health, Denver."],
      ["18:43:26", "TruePeopleSearch via Apify", "One record: age 51, 310 Sample Ct, Denver, CO 80211 (current)."],
      ["18:43:27", "TruePeopleSearch", "The record names Driftwood Health: first proof."],
      ["18:43:29", "Clay", "Mobile (720) 555-0118, also on the record: second proof."],
      ["18:43:44", "Epsilon match service", "Keys sent: 2 emails, 3 phones, 2 addresses. No row holds one of them; the two automatic checks do not settle between the rows with this name."],
    ],
  },
  "Sofia Marquez": {
    proof: "No proven record",
    link: "Strong (bought key)",
    cost: "$0.05 + 1 b2bsearch lookup",
    why: "No home record is proven, but a phone bought from b2bsearch leads to one row that fits the name, the age and the state. This kind of link goes home only once it is measured at 99%.",
    row: ROW,
    tl: [
      ["18:43:47", "LinkedIn via Apify", "Director, Communications at Ember Analytics, Boston."],
      ["18:43:49", "TruePeopleSearch via Apify", "Six records with this name in Massachusetts; none proven."],
      ["18:43:53", "b2bsearch via Apify", "Mobile (617) 555-0164."],
      ["18:44:06", "Epsilon match service", "The phone leads to one row that fits the name, the age and the state."],
    ],
  },
  "Ethan Brooks": {
    proof: "Two sources",
    link: "Exact",
    cost: "$0.04 + 1 Clay credit",
    why: "Two sources prove the home record, and its current address leads to one row of the postal file.",
    row: ROW,
    tl: [
      ["18:44:09", "LinkedIn via Apify", "VP Marketing at Fernway Insurance, Chicago."],
      ["18:44:11", "TruePeopleSearch via Apify", "One record: age 43, 58 Test Ave, Chicago, IL 60614 (current)."],
      ["18:44:12", "TruePeopleSearch", "The record names Fernway Insurance: first proof."],
      ["18:44:14", "Clay", "Mobile (312) 555-0187, also on the record: second proof."],
      ["18:44:29", "Epsilon match service", "The address and the phone lead to one row."],
    ],
  },
  "Rachel Novak": {
    proof: "Two sources · marked deceased",
    link: "Exact",
    cost: "$0.04 + 1 Clay credit",
    why: "The home record is marked deceased. No letter goes to the home or to the office.",
    row: ROW,
    tl: [
      ["18:44:32", "LinkedIn via Apify", "Director of Field Marketing at Kestrel Payments, Charlotte."],
      ["18:44:34", "TruePeopleSearch via Apify", "One record, marked deceased."],
      ["18:44:35", "TruePeopleSearch", "The record names Kestrel Payments: first proof."],
      ["18:44:37", "Clay", "Mobile (704) 555-0133, also on the record: second proof."],
      ["18:44:52", "Epsilon match service", "The phone leads to one row. Letter stopped by the deceased mark."],
    ],
  },
}

const VALS: Record<string, Vals> = {
  "Dana Whitfield": { age: 45, born: "04/1981", addr: "1428 Sample Ln, San Jose, CA 95125", past: "200 Example Dr, Fremont, CA", phone: "(408) 555-0142", mail: "dana.w@example.com" },
  "Marcus Oyelaran": { age: 47, born: "09/1979", addr: "77 Example Rd, Seattle, WA 98103", past: "12 Test Ct, Tacoma, WA", phone: "none", mail: "none" },
  "Priya Raman": { age: 39, born: "02/1987", addr: "9 Example Trl, Austin, TX 78704", past: "none", phone: "(512) 555-0109", mail: "none" },
  "Jordan Ellis": { age: 51, born: "06/1975", addr: "310 Sample Ct, Denver, CO 80211", past: "88 Test Ave, Boulder, CO", phone: "(720) 555-0118", mail: "j.ellis@example.com" },
  "Sofia Marquez": { age: 0, phone: "(617) 555-0164" },
  "Ethan Brooks": { age: 43, born: "08/1983", addr: "58 Test Ave, Chicago, IL 60614", past: "none", phone: "(312) 555-0187", mail: "e.brooks@example.com" },
  "Rachel Novak": { age: 58, born: "03/1968", addr: "41 Sample Way, Charlotte, NC 28205", past: "none", phone: "(704) 555-0133", mail: "none", dead: true },
}

const AREA: Record<string, string> = {
  "San Jose, CA": "408", "Seattle, WA": "206", "Austin, TX": "512", "Denver, CO": "720", "Boston, MA": "617", "Chicago, IL": "312", "Charlotte, NC": "704", "Atlanta, GA": "404",
  "Houston, TX": "713", "Dallas, TX": "214", "San Antonio, TX": "210", "Fort Worth, TX": "817", "Plano, TX": "972", "El Paso, TX": "915",
  "Milwaukee, WI": "414", "Indianapolis, IN": "317", "Detroit, MI": "313", "Cleveland, OH": "216", "Des Moines, IA": "515", "St. Louis, MO": "314", "Grand Rapids, MI": "616", "Omaha, NE": "402",
  "Philadelphia, PA": "215", "Hartford, CT": "860", "Providence, RI": "401", "Manchester, NH": "603",
  "New York, NY": "646", "Minneapolis, MN": "612", "Portland, OR": "503", "Phoenix, AZ": "602", "Columbus, OH": "614", "Nashville, TN": "615", "San Diego, CA": "619",
}

const two = (n: number) => (n < 10 ? "0" : "") + n
function clock(s: number, base = 18 * 3600 + 41 * 60) {
  s += base
  return two(Math.floor(s / 3600)) + ":" + two(Math.floor(s / 60) % 60) + ":" + two(s % 60)
}
function stepOf(src: string, txt: string): Step {
  return /^LinkedIn/.test(src) ? "Profile" : /Epsilon/.test(src) ? "Epsilon" : /first proof/.test(txt) ? "Proof 1" : /second proof/.test(txt) ? "Proof 2" : /PeopleSearch via/.test(src) ? "Record" : "Keys"
}
function costOf(src: string, step: Step) {
  return step === "Profile" ? "$0.004" : step === "Record" ? "$0.012" : /^Clay/.test(src) ? "1 credit" : /^b2bsearch/.test(src) ? "$0.005" : ""
}

/** The people whose calls are shown: 60 of the audience, as an example. They are the first 60 of the client side. */
export const SAMPLE: Person[] = PEOPLE.filter((p) => !p.x && !p.plus).slice(0, 60)

export type Log = Call & {
  /** The company searched, or the person the call is about. */
  who: string
  /** The call went wrong and was made again. */
  bad?: boolean
  /** Which of the person's calls it is: it can be opened. */
  k?: number
}

export const DET: Record<string, Detail> = {}

/** The calls made for these people, one after the other from a time of day: each one's evidence is kept in DET, and the log of them all is given back. */
function trace(people: Person[], base?: number): Log[] {
  const LOGS: Log[] = []
  const at = (s: number) => clock(s, base)
  let sec = 240
  people.forEach((p, i) => {
    const t = TRACE[p.n]
    let v = VALS[p.n]
    let d: Omit<Detail, "v">
    if (t) {
      d = { proof: t.proof, link: t.link, cost: t.cost, why: t.why, row: t.row, tl: t.tl.map(([at, src, txt]) => ({ t: at, src, txt, step: stepOf(src, txt), cost: costOf(src, stepOf(src, txt)) })) }
    } else {
      const ac = AREA[p.l] || "212"
      const state = p.l.split(", ")[1]
      const k = i % 10
      const age = 34 + ((i * 7) % 25)
      const m = 1 + ((i * 5) % 11)
      const f = p.n.split(" ")
      v = {
        age,
        born: two(m) + "/" + (2026 - age),
        addr: 11 + ((i * 37) % 880) + " " + ["Sample Ln", "Example Rd", "Test Ave", "Sample Ct", "Example Trl"][i % 5] + ", " + p.l,
        past: i % 3 ? "none" : 20 + i + " Test St, " + p.l,
        phone: "(" + ac + ") 555-01" + two((i * 13) % 100),
        mail: (f[0][0] + "." + f[1]).toLowerCase() + "@example.com",
      }
      const ty = p.d === "h" ? "home" : k < 6 ? "none" : k < 8 ? "nf" : k === 8 ? "once" : "birth"
      const tl: Call[] = []
      const clay = ty === "home" || ty === "nf"
      const add = (src: string, txt: string) => {
        const step = stepOf(src, txt)
        sec += 2 + ((tl.length * 3) % 9)
        tl.push({ t: at(sec), src, txt, step, cost: costOf(src, step) })
      }
      add("LinkedIn via Apify", p.t + " at " + p.c + ", " + p.l.split(",")[0] + ".")
      if (ty === "none") {
        add("TruePeopleSearch via Apify", 3 + (i % 6) + " records with this name in " + state + "; none names " + p.c + ".")
        add("b2bsearch via Apify", "No personal phone or email found.")
        add("Epsilon match service", "Name and age only: " + (2 + (i % 5)) + " rows fit; the two automatic checks do not settle.")
        v = { age: 0 }
      } else {
        add("TruePeopleSearch via Apify", "One record: age " + age + ", born " + v.born + ", " + v.addr + " (current).")
        add("TruePeopleSearch", "The record names " + p.c + ": first proof.")
        if (ty === "once") add("FastPeopleSearch via Apify", "The same database: it does not count as a second source.")
        else if (clay) add("Clay", "Mobile " + v.phone + ", also on the record: second proof.")
        else add(state + " company register", "Lists the same name at " + v.addr!.split(",")[0] + ": second proof, from another source.")
        add(
          "Epsilon match service",
          ty === "home"
            ? ["The email leads to one row.", "The phone leads to one row.", "The address and the phone lead to one row."][i % 3]
            : ty === "nf"
              ? "Keys sent: 1 email, 2 phones, 1 address. No row holds one of them."
              : ty === "once"
                ? "A phone from the record leads to one row."
                : "Name and birth lead to one row; the address is not on it."
        )
      }
      d = {
        tl,
        row: ty === "nf" || ty === "none" ? "" : ROW,
        cost: clay ? "$0.03 + 1 Clay credit" : "$0.04",
        proof: ty === "none" ? "No proven record" : ty === "once" ? "One source" : "Two sources",
        link: { home: "Exact", none: "Not found", nf: "Not found", once: "Probable", birth: "Exact, by birth only" }[ty],
        why: {
          home: "Two sources prove the home record, and a key from it leads to one row of the postal file.",
          none: "No home record is proven for this person, so no letter goes home.",
          nf: "The home record is proven by two sources, but none of its keys is in the postal file.",
          once: "One source only proves the home record: not enough for a letter at home.",
          birth: "Only the name with the birth month and year leads to a row: not sure enough for a letter at home.",
        }[ty],
      }
    }
    DET[p.n] = { ...d, v }
  })
  const companies = [...new Set(people.map((p) => p.c))]
  companies.forEach((c, i) => LOGS.push({ t: at(2 + i * 4), step: "Find", src: "Sales AI people search", who: c, txt: 9 + ((i * 5) % 9) + " people", cost: "$0.000" }))
  people.forEach((p, i) => {
    const d = DET[p.n]
    d.tl.forEach((x, k) => {
      if ((i === 13 || i === 37) && x.step === "Record") LOGS.push({ ...x, step: "Errors", who: p.n, txt: "The page did not load; read again, found.", cost: "", bad: true })
      LOGS.push({ ...x, who: p.n, k })
    })
    LOGS.push({ t: d.tl[d.tl.length - 1].t, step: "Address", src: "Address rule", who: p.n, txt: p.d === "h" ? "Letter at home" : p.d === "o" ? "Letter at the office" : "No letter", cost: "" })
  })
  return LOGS
}

export const LOGS: Log[] = trace(SAMPLE)

/* ---------- the audiences built before: their own people, and the calls made for them ---------- */

const OLD_FIRST = ["Carlos", "Megan", "Trevor", "Imani", "Wes", "Hollis", "Renee", "Dmitri", "Tasha", "Gabe", "Lorena", "Curtis", "Yusuf", "Brooke", "Mateo", "Shelby", "Raj", "Colleen", "Darius", "Ingrid"]

/** 60 people of an earlier audience, as an example of it: none has the name of another. */
function crowd(lasts: string[], titles: string[], cos: [string, string][], home: (i: number) => boolean, out: number): Person[] {
  return Array.from({ length: 60 }, (_, i) => {
    const [c, l] = cos[(i * 5) % cos.length]
    return { n: OLD_FIRST[i % 20] + " " + lasts[(i * 7 + Math.floor(i / 20)) % lasts.length], t: titles[(i * 3) % titles.length], c, l, d: i === out ? "x" : home(i) ? "h" : "o", vp: false }
  })
}

const SEC_PEOPLE = crowd(
  ["Whitaker", "Delgado", "Nakamura", "Abernathy", "Castillo", "Ferrell", "Guidry", "Holloway", "Ibarra", "Jennings", "Kowalski"],
  ["CISO", "VP Information Security", "Director of IT Security", "Head of Security Operations", "Director, Security Engineering", "VP IT Infrastructure", "Director of Cyber Risk"],
  [["Lone Mesa Energy", "Houston, TX"], ["Brazos Health", "Dallas, TX"], ["Alamo Federal Credit", "San Antonio, TX"], ["Pecan Street Software", "Austin, TX"], ["Trinity Freight", "Fort Worth, TX"], ["Redbud Insurance", "Plano, TX"], ["Gulfline Petrochem", "Houston, TX"], ["Caprock Telecom", "Dallas, TX"], ["Sun City Logistics", "El Paso, TX"], ["Hill Country Bank", "Austin, TX"], ["Bluebonnet Retail", "San Antonio, TX"]],
  (i) => i % 3 === 0,
  31
)
const PLANT_PEOPLE = crowd(
  ["Vandermeer", "Schroeder", "Oberlin", "Pruitt", "Kaczmarek", "Lindgren", "Brandt", "Novotny", "Eastman", "Halvorsen", "Zeller"],
  ["Plant Manager", "Director of Manufacturing", "VP Operations", "Operations Manager", "Director of Plant Operations", "General Manager, Manufacturing"],
  [["Lakeshore Castings", "Milwaukee, WI"], ["Hoosier Stamping", "Indianapolis, IN"], ["Great Lakes Forge", "Detroit, MI"], ["Cuyahoga Plastics", "Cleveland, OH"], ["Prairie Agri Equipment", "Des Moines, IA"], ["Gateway Fasteners", "St. Louis, MO"], ["Windy City Packaging", "Chicago, IL"], ["Furniture Row Works", "Grand Rapids, MI"], ["Twin Rivers Tooling", "Minneapolis, MN"], ["Buckeye Hydraulics", "Columbus, OH"], ["Heartland Conveyor", "Omaha, NE"]],
  (i) => i % 3 === 0 || i === 4 || i === 25,
  47
)

const HR_PEOPLE = crowd(
  ["Ashworth", "Bianchi", "Calloway", "Donnelly", "Esposito", "Fairbanks", "Gallagher", "Hartwell", "Iverson", "Jablonski", "Keane"],
  ["CHRO", "VP People", "Director of Talent Acquisition", "Head of People Operations", "Director, Total Rewards", "VP Human Resources"],
  [["Beacon Hill Biotech", "Boston, MA"], ["Hudson Yard Capital", "New York, NY"], ["Keystone Rail", "Philadelphia, PA"], ["Nutmeg Insurance", "Hartford, CT"], ["Ocean State Marine", "Providence, RI"], ["Empire Cable", "New York, NY"], ["Charles River Robotics", "Boston, MA"], ["Liberty Bell Foods", "Philadelphia, PA"], ["Granite State Optics", "Manchester, NH"]],
  (i) => i % 3 === 0 || i === 7,
  22
)
const FAC_PEOPLE = crowd(
  ["Lockridge", "Mendiola", "Northcutt", "Ochoa", "Pemberton", "Quintanilla", "Rutledge", "Salinas", "Thibodeaux", "Underhill", "Villanueva"],
  ["Director of Facilities", "VP Real Estate & Facilities", "Facilities Manager", "Head of Workplace", "Director, Corporate Security", "Director of Building Operations"],
  [["Lone Mesa Energy", "Houston, TX"], ["Brazos Health", "Dallas, TX"], ["Alamo Federal Credit", "San Antonio, TX"], ["Trinity Freight", "Fort Worth, TX"], ["Redbud Insurance", "Plano, TX"], ["Caprock Telecom", "Dallas, TX"], ["Hill Country Bank", "Austin, TX"]],
  (i) => i % 3 === 0 && i !== 30,
  14
)

/** What an earlier audience is: built for good, with its own figures, people and log. */
const OLD: { name: string; client: string; date: string; by: string; hour: string; /** Built by the client, not by Oppizi. */ self?: boolean; cap: number; fix: Fix }[] = [
  { name: "IT security leaders · Texas", client: "Tallgrass Security", date: "Nov 28, 2026", by: "Maya Lindholm", hour: "2:05 PM", cap: 50, fix: { n: 1240, home: 409, out: 9, cos: 120, people: SEC_PEOPLE, logs: trace(SEC_PEOPLE, 14 * 3600 + 5 * 60) } },
  { name: "Plant managers · Midwest", client: "Plainfield Tools", date: "Nov 24, 2026", by: "Theo Barros", hour: "10:12 AM", cap: 20, fix: { n: 420, home: 151, out: 3, cos: 40, people: PLANT_PEOPLE, logs: trace(PLANT_PEOPLE, 10 * 3600 + 12 * 60) } },
  // Built by clients themselves, in Atlas B2B: listed with Oppizi's own, and never delivered.
  { name: "HR leaders · Northeast", client: "Northwind Audio", date: "Dec 9, 2026", by: "Jamie Rivera", hour: "11:20 AM", self: true, cap: 0, fix: { n: 540, home: 189, out: 9, cos: 45, people: HR_PEOPLE, logs: trace(HR_PEOPLE, 11 * 3600 + 20 * 60) } },
  { name: "Facilities directors · Texas", client: "Tallgrass Security", date: "Dec 2, 2026", by: "Priya Nair", hour: "4:48 PM", self: true, cap: 0, fix: { n: 310, home: 98, out: 5, cos: 30, people: FAC_PEOPLE, logs: trace(FAC_PEOPLE, 16 * 3600 + 48 * 60) } },
]

/** Everyone whose calls can be opened, of whichever audience. */
const EVERY: Person[] = [...SAMPLE, ...SEC_PEOPLE, ...PLANT_PEOPLE, ...HR_PEOPLE, ...FAC_PEOPLE]

/** One answer of one source, as it was read: the fields it gave, in rows. */
export function sourceOf(name: string, k: number) {
  const d = DET[name]
  const t = d.tl[k]
  const v = d.v
  const p = EVERY.find((x) => x.n === name)!
  let rows: [string, string][]
  if (t.step === "Profile") rows = [["Name", name], ["Position", p.t], ["Company", p.c], ["Location", p.l]]
  else if (t.step === "Epsilon")
    rows = [
      ["We sent", v.age ? "Name, birth " + v.born + ", address" + (v.phone && v.phone !== "none" ? ", phone" : "") + (v.mail && v.mail !== "none" ? ", email" : "") : v.phone ? "Name, age range, phone" : "Name, age range"],
      ["We received", "Link level: " + d.link + (d.row ? "; a code for the row" : "")],
      ["Stays on the Epsilon machine", "Name, address, phones and emails of the row"],
    ]
  else if (/PeopleSearch/.test(t.src) && v.age)
    rows = [["Name", name], ["Age", v.age + ", born " + v.born], ["Current address", v.addr!], ["Past address", v.past!], ["Phone", v.phone!], ["Email", v.mail!], ["Works at", p.c], ...(v.dead ? ([["Status", "Marked deceased"]] as [string, string][]) : [])]
  else if (/^Clay|^b2bsearch/.test(t.src)) rows = [["Mobile", v.phone || "None found"], ...(v.age ? ([["Also on the home record", "Yes"]] as [string, string][]) : [])]
  else if (/register/.test(t.src)) rows = [["Name on the filing", name], ["Address", v.addr!]]
  else rows = [["Result", t.txt]]
  return { call: t, rows, person: p }
}

/* ---------- a run: one audience being built for a team, then delivered ---------- */

export type OpsTab = "people" | "log"
export type DestFilter = "all" | Dest | "f"

/** An audience that is not the pilot's: its own counts, the companies searched for it, and the 60 people and calls shown as an example of it. */
export type Fix = { n: number; home: number; out: number; cos: number; people: Person[]; logs: Log[] }

export type Run = {
  name: string
  /** The day it was built, for one built before today. */
  date?: string
  /** Who of Oppizi created it, and at what time of day: for one built before, by someone else. */
  by?: string
  hour?: string
  /** The client built it themself, in Atlas B2B: it was never Oppizi's to deliver, and is theirs from the start. */
  self?: boolean
  /** Its own figures and people, for one built before: without them it is the audience of the conversation. */
  fix?: Fix
  /** The client it is delivered to, as its place in ACC: none until it is delivered. An audience is built before whose it is is said. */
  team: number | null
  /** Every client it was delivered to, in the order they got it: the same audience can go to several. */
  sent: number[]
  sc: ScenarioKey
  /** Where the letters go, as answered in the conversation. */
  mode: "home" | "both"
  /** Provider spend, in dollars, at which the run waits and asks. */
  cap: number
  /** Ops let the run go past the cap. */
  capOk: boolean
  /** The cap is reached and the question is on the page. */
  ask: boolean
  paused: boolean
  prog: number
  tab: OpsTab
  /** The step the log is filtered by. */
  filt: string
  logPg: number
  dest: DestFilter
  q: string
  pg: number
  /** The person whose evidence is open. */
  sel: string | null
  flags: Record<string, boolean>
  delivered: boolean
}

/** The audiences built before today, as they are in the list: each opens on its own page. */
function oldRuns(): Run[] {
  // The newest first, whoever built them.
  return [OLD[2], OLD[3], OLD[0], OLD[1]].map((o) => {
    const who = ACC.findIndex((a) => a.n === o.client)
    return { name: o.name, date: o.date, by: o.by, hour: o.hour, self: o.self, fix: o.fix, team: who < 0 ? null : who, sent: who < 0 ? [] : [who], sc: "full", mode: "both", cap: o.cap, capOk: true, ask: false, paused: false, prog: 1, tab: "people", filt: "All", logPg: 1, dest: "all", q: "", pg: 1, sel: null, flags: {}, delivered: who >= 0 && !o.self }
  })
}

export type OpsModal = null | "deliver" | "add" | "rename" | "delete" | { src: [string, number] }

export type OpsState = {
  page: "list" | "new" | "aud"
  /** The tab of the Atlas B2B page that is open: the clients Atlas is enabled for, or the audiences built for them. */
  ltab: "clients" | "audiences"
  /** The audience of the conversation: being built, or just built. */
  run: Run | null
  /** Those built before it, the newest first. */
  past: Run[]
  /** Which of those built before is open, as its place among them: none when it is the one of the conversation. */
  at: number | null
  modal: OpsModal
  /** The client picked in the "Deliver" dialog, before it is delivered: none at first, so that the choice is always made. */
  pre: number | null
  /** Or, picked in its place, an organization Atlas B2B is not enabled for, by its name: it can be delivered to all the same. */
  preOrg: string | null
  /** What is being done to a client of the Clients tab, in its dialog: tokens added to its balance, or Atlas B2B turned off for it. */
  row: { k: "tokens" | "remove"; i: number } | null
  /** The "Add client" dialog was opened from the "Deliver" one, and goes back to it. */
  from: boolean
}

export function freshOps(): OpsState {
  return { page: "list", ltab: "audiences", run: null, past: oldRuns(), at: null, modal: null, pre: null, preOrg: null, row: null, from: false }
}

/** The audience that is open: one built before, or the one of the conversation. */
export const openOf = (st: OpsState) => (st.at !== null ? (st.past[st.at] ?? null) : st.run)

/** A run's counts at the end, and how far it has got: its own when it was built before. */
const scOf = (r: Run) => r.fix ?? SC[r.sc]
const progR = (r: Run) => (r.fix ? { co: r.fix.cos, found: r.fix.n, done: r.fix.n, home: r.fix.home, find: false } : progOf(r.sc, r.prog))
/** How many companies were searched for it. */
export const cosOf = (r: Run) => r.fix?.cos ?? 50

/** The whole provider spend of a run, in dollars: the pilot's figure for 612 people, in proportion. */
export const totalSpend = (r: Run) => (23.87 * scOf(r).n) / 612
export const spend = (r: Run) => (totalSpend(r) * progR(r).done) / scOf(r).n
export const money = (n: number) => "$" + n.toFixed(2)

export type RunStatus = "Building" | "Paused" | "Ready" | "Delivered" | "Built by client"
// One a client built is theirs already: it is built, with nothing for Oppizi to deliver.
export const statusOf = (r: Run): RunStatus => (r.self ? "Built by client" : r.delivered ? "Delivered" : r.prog >= 1 ? "Ready" : r.paused ? "Paused" : "Building")

/** The people of the sample that are in this run's audience. */
export const sampleOf = (r: Run) => (r.fix ? r.fix.people : r.sc === "vp" ? SAMPLE.filter((p) => p.vp) : SAMPLE)

/** The rows listed are a sample of the audience: a count of them times this is the count for the whole of it, as the summary gives it. */
export const scaleOf = (r: Run) => scOf(r).n / sampleOf(r).length

/** How far the log has got: the calls made so far. */
export function logsOf(r: Run) {
  const names = new Set(sampleOf(r).map((p) => p.n))
  // As the build goes: the companies are searched first, and only then is each person checked.
  const all = r.fix?.logs ?? LOGS
  const finds = all.filter((l) => l.step === "Find")
  const calls = all.filter((l) => l.step !== "Find" && names.has(l.who))
  return [...finds.slice(0, Math.ceil(finds.length * Math.min(1, r.prog / 0.3))), ...calls.slice(0, Math.ceil(calls.length * Math.max(0, (r.prog - 0.3) / 0.7)))]
}

/** The people checked so far: those the address rule has answered for. */
export function checkedOf(r: Run) {
  const done = new Set(logsOf(r).filter((l) => l.step === "Address").map((l) => l.who))
  return sampleOf(r).filter((p) => done.has(p.n))
}

export function peopleOf(r: Run) {
  const q = r.q.trim().toLowerCase()
  // The last one checked is first: a new person comes in at the top of the list.
  return [...checkedOf(r)].reverse().filter((p) => (r.dest === "all" || (r.dest === "f" ? r.flags[p.n] : p.d === r.dest)) && (!q || (p.n + " " + p.c + " " + p.t).toLowerCase().includes(q)))
}

export const STEPS = ["All", "Find", "Profile", "Record", "Proof", "Keys", "Epsilon", "Address", "Errors"]

/** The run's figures at this moment: what is found, checked and matched, and at the end the audience's own. */
export function figures(r: Run) {
  const s = scOf(r)
  const q = progR(r)
  const done = r.prog >= 1
  // While it builds, the people checked so far are split as the whole audience will be: the three add up to them.
  const out = done ? s.out : Math.min(q.done - q.home, Math.round((q.done * s.out) / s.n))
  const office = done ? s.n - s.home - s.out : q.done - q.home - out
  const sp = spend(r)
  return {
    found: q.found,
    co: q.co,
    checked: q.done,
    home: done ? s.home : q.home,
    office,
    out,
    /** How many people the three are a share of: those checked so far. */
    of: done ? s.n : q.done,
    n: s.n,
    rate: q.done > 40 ? Math.round((100 * (done ? s.home : q.home)) / q.done) : null,
    spend: sp,
    perHome: done ? (100 * totalSpend(r)) / s.home : q.home > 0 ? (100 * sp) / q.home : null,
    letters: r.mode === "home" ? s.home : s.n - s.out,
  }
}

/* ---------- the strip ---------- */

export type OpsJump = "olist" | "oadd" | "oauds" | "ostart" | "ogo" | "olog" | "ocap" | "opeople" | "operson" | "osrc" | "odeliver" | "odel"

export const OPS_JUMPS: [OpsJump, string][] = [
  ["olist", "Clients"],
  ["oadd", "Add a client"],
  ["oauds", "Audiences"],
  ["ostart", "Start"],
  ["ogo", "Final go"],
  ["olog", "Live log"],
  ["ocap", "Budget cap reached"],
  ["opeople", "People"],
  ["operson", "A person's evidence"],
  ["osrc", "A source"],
  ["odeliver", "Deliver"],
  ["odel", "Delivered"],
]

export const OPS_MENUS: { name: string; groups: { label: string; items: OpsJump[] }[] }[] = [
  { name: "Build flow", groups: [{ label: "Steps", items: ["oauds", "olist", "oadd", "ostart", "ogo", "olog"] }, { label: "Interruptions", items: ["ocap"] }] },
  { name: "Audience", groups: [{ label: "Evidence", items: ["opeople", "operson", "osrc"] }, { label: "Delivery", items: ["odeliver", "odel"] }] },
]

const FIRST = "Dana Whitfield"

/**
 * What Core holds on each client, shown when an audience is delivered: enough to tell two
 * clients with like names apart before anything is charged.
 */
export const CLIENTS: { id: string; /** The team of the client the audience is built for. */ team: string; country: string; owner: string; last: string }[] = [
  { id: "ORG-10482", team: "Brand marketing", country: "United States", owner: "Priya Nair", last: "None yet" },
  { id: "ORG-10217", team: "Demand generation", country: "United States", owner: "Marco Bellini", last: "Nov 28, 2026" },
  { id: "ORG-09876", team: "Trade marketing", country: "United States", owner: "Hannah Weiss", last: "Nov 24, 2026" },
  { id: "ORG-00001", team: "Growth", country: "United States", owner: "Alec Admin", last: "None yet" },
]

/** Organizations of Core that Atlas B2B is not enabled for yet: one is added from the Clients tab. */
export const CANDIDATES: { n: string; id: string; /** Its teams in Core: Atlas B2B is enabled for one of them, or for all. */ teams: string[]; country: string; owner: string }[] = [
  { n: "Harborline Freight", id: "ORG-10533", teams: ["Field marketing", "Sales operations", "Partnerships"], country: "United States", owner: "Priya Nair" },
  { n: "Copperfield Dental", id: "ORG-10391", teams: ["Patient growth", "Practice marketing"], country: "United States", owner: "Marco Bellini" },
  { n: "Meridian Outdoor", id: "ORG-10108", teams: ["Retail marketing", "E-commerce", "Wholesale"], country: "United States", owner: "Hannah Weiss" },
  { n: "Alderbrook Insurance", id: "ORG-10560", teams: ["Agency marketing", "Direct sales"], country: "United States", owner: "Priya Nair" },
  { n: "Bright Mesa Solar", id: "ORG-10547", teams: ["Residential", "Commercial"], country: "United States", owner: "Marco Bellini" },
  { n: "Cedar & Finch Realty", id: "ORG-10498", teams: ["Listings", "Brand"], country: "United States", owner: "Hannah Weiss" },
  { n: "Dunmore Logistics", id: "ORG-10466", teams: ["Growth"], country: "Canada", owner: "Priya Nair" },
  { n: "Evergreen Pet Supply", id: "ORG-10420", teams: ["Loyalty", "Store marketing", "Acquisition"], country: "United States", owner: "Marco Bellini" },
  { n: "Fairwater Credit Union", id: "ORG-10377", teams: ["Member growth", "Lending"], country: "United States", owner: "Hannah Weiss" },
  { n: "Granite Peak Fitness", id: "ORG-10342", teams: ["Club marketing"], country: "United States", owner: "Priya Nair" },
  { n: "Harlow Home Services", id: "ORG-10301", teams: ["Demand generation", "Franchise"], country: "United Kingdom", owner: "Marco Bellini" },
  { n: "Ironwood Auto Group", id: "ORG-10266", teams: ["Dealer marketing", "Service"], country: "United States", owner: "Hannah Weiss" },
  { n: "Juniper Health", id: "ORG-10231", teams: ["Outreach", "Provider relations"], country: "United States", owner: "Priya Nair" },
  { n: "Kestrel Software", id: "ORG-10190", teams: ["ABM", "Field marketing", "Events"], country: "Australia", owner: "Marco Bellini" },
]

/** Atlas B2B enabled for the whole organization, and not for one of its teams. */
export const ALL_TEAMS = "All teams"

/** Those of them still to add. */
export const candidates = () => CANDIDATES.filter((x) => !ACC.some((a) => a.n === x.n))

/** The file of target companies that goes with the message. */
export const FILE = "target-companies.csv · 50 rows"

const ANSWER = "48 of 50 companies recognized at once. I read “Acme Hldgs” as Acme Holdings Inc. (Denver) and “Blue Harbor” as Blue Harbor Bank (Boston); change either if needed. Here is the plan."

export type OpsHost = { draw: () => void; toast: (title: string, description?: string) => void; /** Show the client side, where the delivered audience is. */ toClient: () => void }

/**
 * The ops side's engine. Like the client's, its state is one object changed in place, and the
 * page is drawn again after every action. `chat` runs the conversation; `client` is the client
 * side itself, which a delivery writes to.
 */
export class Ops {
  st: OpsState = freshOps()
  private host: OpsHost
  private iv: number | null = null
  private picked: OpsJump | null = null
  chat: Atlas
  client: Atlas

  constructor(host: OpsHost, chat: Atlas, client: Atlas) {
    this.host = host
    this.chat = chat
    this.client = client
    this.renew()
  }

  stop() {
    if (this.iv !== null) window.cancelAnimationFrame(this.iv)
    this.iv = null
    if (this.wait !== null) window.clearTimeout(this.wait)
    this.wait = null
  }

  /**
   * A conversation from its start. It is for no client yet: the tokens are charged to the one
   * the audience is delivered to, so the plan's limit has no balance of a client to end at.
   */
  private renew() {
    this.chat.act("jump:start")
    this.plain()
  }

  private plain() {
    const c = this.chat.st.c
    this.chat.st.acc = 0
    c.tokens = c.tok0 = 5000
  }

  private wait: number | null = null

  /**
   * Something Atlas says after some work: each step of the work is marked in the thread as it is
   * done, one after the other, and then Atlas speaks. All at once when the strip jumps there.
   */
  private say(now: boolean, steps: Msg[], f: () => void) {
    const c = this.chat.st.c
    if (now) {
      c.msgs.push(...steps)
      return f()
    }
    c.think = true
    let i = 0
    const next = () => {
      this.wait = null
      if (i < steps.length) {
        c.msgs.push(steps[i++])
        this.wait = window.setTimeout(next, 800)
      } else {
        c.think = false
        f()
      }
      this.host.draw()
    }
    this.wait = window.setTimeout(next, 900)
  }

  /**
   * The message of the conversation: who the audience is for. No client is picked yet (that comes
   * at delivery), so Atlas goes straight to work: each step is marked, then comes the plan.
   */
  private ask(text: string, file: string | null, now = false) {
    // The plan and its limit are the client's own, as they stand at the end of the client's conversation.
    this.chat.act("jump:go")
    this.plain()
    const c = this.chat.st.c
    c.msgs = [{ k: "u", text, file }]
    c.comp = ""
    c.file = null
    c.perm = false
    const steps: Msg[] = [
      ...(file ? [{ k: "done", text: "File read · " + file.split(" · ")[0] } as Msg] : []),
      { k: "done", text: "Companies matched · 48 of 50 at once" },
      { k: "done", text: "People estimated · about " + num(estOf(c)) },
      { k: "done", text: "Plan built" },
    ]
    this.say(now, steps, () => {
      c.msgs.push({ k: "a", p: [ANSWER] })
      c.perm = true
    })
  }

  private newRun(): Run {
    const c = this.chat.st.c
    return { name: NAME0, team: null, sent: [], sc: c.sc, mode: c.mode, cap: this.cap, capOk: false, ask: false, paused: false, prog: 0, tab: "log", filt: "All", logPg: 1, dest: "all", q: "", pg: 1, sel: null, flags: {}, delivered: false }
  }

  /** The budget cap set on the final go, in dollars. */
  // It starts at what the plan is expected to cost, which is also the most it can be set to.
  cap = 24

  /** The run advances here, on every frame: 26 seconds from the go to the audience. */
  private go() {
    if (this.iv !== null) return
    let last = performance.now()
    const frame = (now: number) => {
      let dt = (now - last) / 1000
      last = now
      if (dt > 1) dt = 1
      const r = this.st.run
      if (!r || r.prog >= 1 || r.paused) {
        this.iv = null
        return
      }
      r.prog = Math.min(1, r.prog + dt / 26)
      if (!r.capOk && spend(r) >= r.cap) {
        r.ask = true
        r.paused = true
      }
      if (r.prog >= 1) {
        r.tab = "people"
        if (this.st.page !== "aud") this.host.toast("The audience is built", num(SC[r.sc].n) + " people. Deliver it to a client when it is checked.")
      }
      this.host.draw()
      this.iv = window.requestAnimationFrame(frame)
    }
    this.iv = window.requestAnimationFrame(frame)
  }

  /** Where the cap stops a run, as progress; null when the cap covers the whole run. */
  private capAt(r: Run) {
    return !r.capOk && r.cap < totalSpend(r) ? 0.3 + (0.7 * (r.cap + 0.2)) / totalSpend(r) : null
  }

  private at(key: OpsJump) {
    const past = this.st.past
    this.stop()
    this.st = freshOps()
    this.st.past = past
    const st = this.st
    if (key === "olist" || key === "oauds" || key === "oadd") {
      if (key !== "oauds") st.ltab = "clients"
      if (key === "oadd") st.modal = "add"
      return this.renew()
    }
    st.page = "new"
    if (key === "ostart") return this.renew()
    this.ask(IDEAS[0].text, FILE, true)
    if (key === "ogo") return
    st.page = "aud"
    const r = (st.run = this.newRun())
    if (key === "olog") r.prog = 0.5
    else if (key === "ocap") {
      // The state shown is a run stopped at a cap set under the cost.
      r.cap = 20
      r.prog = this.capAt(r) ?? 0.9
      r.ask = r.paused = true
    } else {
      r.prog = 1
      r.capOk = true
      r.tab = "people"
    }
    if (key === "operson" || key === "osrc") r.sel = FIRST
    if (key === "osrc") st.modal = { src: [FIRST, 1] }
    if (key === "odeliver") st.modal = "deliver"
    if (key === "odel") {
      st.pre = 0
      this.deliver(false)
    }
  }

  /** The audience goes to the client picked: it is on the client side from now on, and its tokens are taken from that client's balance. */
  private deliver(say = true) {
    const r = openOf(this.st)
    let who = this.st.pre
    // An organization outside Atlas B2B: delivering to it enables it, with no tokens, so nothing is taken.
    const org = who === null ? CANDIDATES.find((x) => x.n === this.st.preOrg) : undefined
    if (r && org) {
      ACC.push({ n: org.n, tok: 0 })
      CLIENTS.push({ id: org.id, team: ALL_TEAMS, country: org.country, owner: org.owner, last: "Today" })
      who = this.st.pre = ACC.length - 1
      this.st.preOrg = null
    }
    if (!r || who === null || !ACC[who]) return
    // The first client it went to stays the one it is listed under.
    r.team ??= who
    if (!r.sent.includes(who)) r.sent.push(who)
    r.delivered = true
    this.st.modal = null
    r.name = r.name.trim() || NAME0
    this.client.receive(who, r.sc, r.mode, r.name)
    ACC[who].tok = Math.max(0, ACC[who].tok - scOf(r).n)
    if (say) this.host.toast("Delivered to " + ACC[who].n, org ? "Atlas B2B is now enabled for them. They find it in their audiences." : num(scOf(r).n) + " tokens charged. They find it in their audiences.")
  }

  act(action: string): void {
    const st = this.st
    const r = openOf(st)
    const i = action.indexOf(":")
    const v = i < 0 ? "" : action.slice(i + 1)
    const a = i > 0 ? action.slice(0, i) : action
    const draw = () => this.host.draw()

    if (a === "out") return this.host.toast("Not part of this prototype", "This is an existing Core page.")
    if (a === "dl") return this.host.toast("Log downloaded", "Every call: time, source, value and cost.")
    if (a === "page0") return this.host.toast("Not part of this prototype", "This opens the page the answer was read from.")
    if (a === "restart" || a === "jump") {
      if (a === "jump") this.picked = v as OpsJump
      this.at(this.picked ?? "oauds")
      draw()
      if (this.st.run && this.st.run.prog < 1 && !this.st.run.paused) this.go()
      return
    }
    if (a === "list") {
      st.page = "list"
      // Back from an audience, the list it is in is the one shown.
      if (r) st.ltab = "audiences"
      st.at = null
      return draw()
    }
    if (a === "ltab") {
      st.ltab = v as OpsState["ltab"]
      return draw()
    }
    if (a === "new") {
      const cur = st.run
      if (cur && cur.prog < 1) return this.host.toast("Finish the current audience first")
      // The audience built before goes to the list as it is, and still opens from there; a new conversation starts.
      if (cur) st.past.unshift(cur)
      st.at = null
      st.run = null
      st.modal = null
      st.page = "new"
      this.renew()
      return draw()
    }
    if (a === "pre") {
      st.pre = +v
      st.preOrg = null
      return draw()
    }
    if (a === "preOrg") {
      st.pre = null
      st.preOrg = v
      return draw()
    }
    if (a === "ask") {
      const c = this.chat.st.c
      // As on the client side, an empty field sends the example: the prototype can be walked without typing.
      const text = c.comp.trim() || IDEAS[0].text
      if (c.think) return
      // The client's file goes with the message: the one attached, or else the example's, as the example's words do.
      this.ask(text, c.file ?? FILE)
      return draw()
    }
    if (a === "cap") {
      this.cap = +v
      return draw()
    }
    if (a === "allow") {
      st.run = this.newRun()
      st.at = null
      st.page = "aud"
      draw()
      return this.go()
    }
    if (a === "open") {
      // The one of the conversation, or one built before, by its place among them.
      st.at = v === "" ? null : +v
      st.page = "aud"
      return draw()
    }
    if (a === "close") {
      // The "Add client" dialog opened from the "Deliver" one goes back to it.
      st.modal = st.modal === "add" && st.from ? "deliver" : null
      st.from = false
      return draw()
    }
    if (a === "tokens" || a === "remove") {
      st.row = { k: a, i: +v }
      return draw()
    }
    if (a === "rowClose") {
      st.row = null
      return draw()
    }
    if (a === "addTokens") {
      // "client|tokens": the tokens are on the client's balance at once, on both sides.
      const [i, n] = v.split("|").map(Number)
      if (!ACC[i] || !(n > 0)) return
      ACC[i].tok += n
      if (this.client.st.acc === i) this.client.st.c.tokens += n
      st.row = null
      draw()
      return this.host.toast(num(n) + " tokens added to " + ACC[i].n, "New balance: " + num(ACC[i].tok) + " tokens.")
    }
    if (a === "removeClient") {
      const i = +v
      const x = ACC[i]
      if (!x || x.own) return
      st.row = null
      // It is an organization of Core again, that Atlas B2B can be enabled for later. Its audiences stay in the list.
      if (!CANDIDATES.some((y) => y.n === x.n)) CANDIDATES.push({ n: x.n, id: CLIENTS[i].id, teams: [...new Set([CLIENTS[i].team, "Marketing operations"])].filter((t) => t !== ALL_TEAMS), country: CLIENTS[i].country, owner: CLIENTS[i].owner })
      ACC.splice(i, 1)
      CLIENTS.splice(i, 1)
      // Clients are counted from the top of the list: those after it move up by one.
      const moved = (j: number) => (j > i ? j - 1 : j === i ? 0 : j)
      for (const x of [st.run, ...st.past]) {
        if (!x) continue
        x.sent = x.sent.filter((j) => j !== i).map(moved)
        x.team = x.sent[0] ?? null
        x.delivered = !x.self && x.sent.length > 0
      }
      this.chat.st.acc = moved(this.chat.st.acc)
      this.client.st.acc = moved(this.client.st.acc)
      draw()
      return this.host.toast("Atlas B2B turned off for " + x.n)
    }
    if (a === "add") {
      st.from = st.modal === "deliver"
      if (!st.from) {
        st.page = "list"
        st.ltab = "clients"
      }
      st.modal = "add"
      return draw()
    }
    if (a === "addClient") {
      // "name|team|tokens": the organization picked, its team (or all of them), and the tokens it starts with.
      // Pressed from the strip with nothing picked, it is the first organization, all its teams, 1,000 tokens.
      const [name, team, tokens] = v ? v.split("|") : [candidates()[0]?.n, ALL_TEAMS, "1000"]
      const x = candidates().find((y) => y.n === name)
      if (!x) return
      // From now on it is a client of Atlas B2B on both sides: listed here, and able to build in OS.
      ACC.push({ n: x.n, tok: +tokens || 0 })
      CLIENTS.push({ id: x.id, team, country: x.country, owner: x.owner, last: "None yet" })
      // Added on the way to a new audience, the client is the one picked for it.
      st.modal = st.from ? "deliver" : null
      if (st.from) st.pre = ACC.length - 1
      st.from = false
      draw()
      return this.host.toast("Atlas B2B enabled for " + x.n + (team === ALL_TEAMS ? "" : " · " + team), num(+tokens || 0) + " tokens to start with.")
    }
    if (!r) return
    if (a === "pause") {
      if (r.paused && !r.capOk && spend(r) >= r.cap) {
        r.ask = true
        return draw()
      }
      r.paused = !r.paused
      draw()
      return this.go()
    }
    if (a === "capgo") {
      r.ask = false
      r.capOk = true
      r.paused = false
      draw()
      return this.go()
    }
    if (a === "capno") {
      r.ask = false
      return draw()
    }
    if (a === "skip") {
      const cap = this.capAt(r)
      r.paused = false
      if (cap !== null && r.prog < cap) {
        r.prog = cap
        r.ask = r.paused = true
        return draw()
      }
      r.prog = 1
      r.ask = false
      r.tab = "people"
      return draw()
    }
    if (a === "tab") {
      r.tab = v as OpsTab
      return draw()
    }
    if (a === "filt") {
      r.filt = v
      r.logPg = 1
      return draw()
    }
    if (a === "logpg") {
      r.logPg = +v
      return draw()
    }
    if (a === "dest") {
      r.dest = v as DestFilter
      r.pg = 1
      return draw()
    }
    if (a === "pg") {
      r.pg = +v
      return draw()
    }
    if (a === "sel") {
      r.sel = v || null
      return draw()
    }
    if (a === "flag") {
      if (r.sel) r.flags[r.sel] = !r.flags[r.sel]
      return draw()
    }
    if (a === "src") {
      const [name, k] = v.split("|")
      st.modal = { src: [name, +k] }
      return draw()
    }
    if (a === "deliver") {
      if (r?.self) return
      st.pre = st.preOrg = null
      st.modal = "deliver"
      return draw()
    }
    if (a === "dlp") return this.host.toast("People downloaded", "One row per person: profile, proof and where the letter goes.")
    if ((a === "rename" || a === "delete") && r && !r.self) {
      st.modal = a
      return draw()
    }
    if (a === "renamed" && r) {
      r.name = v.trim() || r.name
      st.modal = null
      return draw()
    }
    if (a === "deleted" && r && !r.delivered) {
      // Only an audience no client has: nothing of it is anywhere else.
      const name = r.name
      if (st.at !== null) st.past.splice(st.at, 1)
      else {
        this.stop()
        st.run = null
      }
      st.at = null
      st.modal = null
      st.page = "list"
      st.ltab = "audiences"
      draw()
      return this.host.toast("Audience deleted", name)
    }
    if (a === "name" && r) {
      // The name the client sees: it can be changed until it is delivered.
      r.name = v
      return draw()
    }
    if (a === "delivered") {
      this.deliver()
      return draw()
    }
    if (a === "seeClient") return this.host.toClient()
  }

  setSearch(v: string) {
    const r = openOf(this.st)
    if (!r) return
    r.q = v
    r.pg = 1
    this.host.draw()
  }
}

/** Where the ops side is, as a state of the strip. */
export function opsWhere(ops: Ops): OpsJump {
  const st = ops.st
  const c = ops.chat.st.c
  const r = openOf(st)
  if (st.modal === "add") return "oadd"
  if (st.page === "list") return st.ltab === "clients" ? "olist" : "oauds"
  if (st.page === "new" || !r) return !c.msgs.length ? "ostart" : "ogo"
  if (st.modal === "deliver") return "odeliver"
  // Rename and Delete are not steps of the walk-through: the strip stays on the page under them.
  if (st.modal && st.modal !== "rename" && st.modal !== "delete") return "osrc"
  if (r.ask) return "ocap"
  if (r.prog < 1) return "olog"
  if (r.delivered) return "odel"
  return r.sel ? "operson" : "opeople"
}

/** What the "Next" button of the strip does on the ops side. An action that starts with "chat:" is the conversation's own. */
export function opsNext(ops: Ops): [string, string] | null {
  const st = ops.st
  const r = openOf(st)
  if (st.modal === "add") return ["addClient", "Add the client"]
  if (st.modal === "deliver") return st.pre === null && !st.preOrg ? ["pre:0", "Pick " + ACC[0].n] : ["delivered", "Deliver"]
  if (st.modal === "rename" || st.modal === "delete") return ["close", "Cancel"]
  if (st.modal) return ["close", "Close the source"]
  if (st.page === "list") return st.ltab === "clients" ? ["ltab:audiences", "See the audiences"] : r ? ["open", "Open the audience"] : ["new", "Build new audience"]
  if (st.page === "new" || !r) {
    const c = ops.chat.st.c
    if (!c.msgs.length) return ["chat:send:c", "Send the message"]
    if (c.think) return null
    const next = chatNextOf(ops.chat.st)
    if (!next) return null
    return next[0] === "allow" ? ["allow", "Build"] : ["chat:" + next[0], next[1]]
  }
  if (r.ask) return ["capgo", "Finish the run"]
  if (r.prog < 1) return r.paused ? ["pause", "Resume"] : ["skip", "Skip the wait"]
  if (r.delivered) return ["seeClient", "See it as the client"]
  if (r.tab !== "people") return ["tab:people", "See the people"]
  if (!r.sel) return ["sel:" + (peopleOf(r)[0] ?? sampleOf(r)[0]).n, "Open a person"]
  // An audience a client built is theirs already: there is nothing to deliver, and the walk-through ends here.
  if (r.self) return ["restart", "Start again"]
  return ["deliver", "Deliver the audience"]
}
