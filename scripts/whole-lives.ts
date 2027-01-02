// Plays whole lives that take up several paths at once, to read them or to count things.
// npx esbuild scripts/whole-lives.ts --bundle --platform=node --outfile=.balance.cjs
// node .balance.cjs read smuggler       one life’s journal, with every question it was asked
// node .balance.cjs save everything 40 busy.json   a save to load in the game
// node .balance.cjs pace                how many birthdays ask for a decision, and who asks
// node .balance.cjs money               what a year at sea, a pursuit and an ordinary job pay
// node .balance.cjs rhythm              how often each pace interrupts, and what the journal hears about
// Delete .balance.cjs afterwards.
import { execFile } from "node:child_process";
import { writeFileSync } from "node:fs";
import { promisify } from "node:util";
import { act, netWorth, start, type Life } from "../src/life";
import { exportBackup, readBackup } from "../src/save";
import { children } from "../src/relationships/parenting";
import { mixStories, roll } from "../src/storyMix";
import { berths, type Berth } from "../src/sea/state";

type Pace = "quiet" | "normal" | "busy";
type Plan = {
  begin?: string;
  seed: number;
  says?: RegExp[];
  // Menus opened every year, best first: [action, answer, answer…].
  year: (s: Life) => [string, ...RegExp[]][];
};
const quiet =
  /(:back|:later|:keep|:no|:leave|:refuse|:pass|:defer|:decline|:wait|:quiet|:drop)$|^(rest|passFair|passLunch|advise|letter|keepPrivate|decline|transfer|wait|takeRepayment)$/;
const never =
  /^((medic|tv|chef|odd|teach|newsroom|lab|eye|spy|market):(leave|retired?|withdraw|out|home:exit)$|drift|corp|svc:recruit|svc:leave|svc:quit|hearth:begin|city|unit:sell|reviewBudget|cancelMove|uni:withdraw|land:do:(walk|sell|burn|baron|mine)|(sea|quest|good):quit)/;

export class Player {
  asked: string[] = [];
  years = 0;
  reading = false;
  story: string[] = [];
  told = new Set<string>();
  // Called on every birthday with how many scenes each system had shown the day before.
  turned?: (was: Record<string, number>) => void;
  constructor(
    public s: Life,
    public plan: Plan,
  ) {}
  tell() {
    if (!this.reading) return;
    // Running totals move to the end of the log, so its length doesn’t say what’s new.
    for (const line of this.s.log) {
      const text = `${line.age}  ${line.text}`;
      if (!this.told.has(text)) this.story.push(text);
      this.told.add(text);
    }
  }
  do(id: string) {
    const c = this.s.choice;
    const next = act(this.s, id);
    if (next === this.s) return false;
    if (this.reading && c)
      this.story.push(
        `${this.s.age}    ? ${c.title}: ${c.text}\n        > ${c.options[id]}`,
      );
    this.s = next;
    this.tell();
    return true;
  }
  menu(id: string, ...picks: RegExp[]) {
    if (this.s.choice || !this.do(id)) return;
    for (const want of picks) {
      const key = Object.keys(this.s.choice?.options ?? {}).find((k) =>
        want.test(k),
      );
      if (!key) break;
      this.do(key);
    }
    this.settle();
  }
  settle() {
    for (let i = 0; this.s.choice && i < 40; i++) this.answer(i);
    if (this.s.choice)
      throw Error(`Stuck at ${this.s.age} on ${this.s.choice.title}`);
  }
  answer(turn: number) {
    const { s } = this;
    const all = Object.keys(s.choice!.options);
    if (all.includes("reviewBudget")) {
      const home = ["life:trim", "farm", "together", "share", "stay", "studio"];
      this.do(home.find((k) => all.includes(k)) ?? all[0]);
      return;
    }
    const keys = turn > 25 ? all : all.filter((k) => !never.test(k));
    const open = keys.length ? keys : all;
    for (const want of this.plan.says ?? []) {
      const key = open.find((k) => want.test(k));
      if (key && this.do(key)) return;
    }
    const back = open.find((k) => quiet.test(k) || k.endsWith(":close"));
    const at = Math.floor(
      roll(s.seed, `answer:${s.age}:${turn}`) * open.length,
    );
    if (!this.do(back && turn % 3 === 2 ? back : open[at]))
      for (const k of all) if (this.do(k)) return;
  }
  live(to = 200, trim = true) {
    this.settle();
    while (this.s.age < Math.min(to, this.s.end)) {
      for (const [id, ...picks] of this.plan.year(this.s))
        this.menu(id, ...picks);
      if (this.s.job === "Unemployed") this.menu("apply");
      this.settle();
      const was = this.s.age;
      const before = Object.fromEntries(
        Object.entries(homely).map(([k, f]) => [k, f(this.s)?.length ?? 0]),
      );
      // Some jobs can kill you before the birthday.
      for (let i = 0; this.s.age === was && was < this.s.end; i++) {
        if (i > 60) throw Error("Can’t get past " + was);
        if (this.s.choice) this.answer(i);
        else this.do("age");
      }
      this.years++;
      this.turned?.(before);
      if (this.s.choice) this.asked.push(this.s.choice.title);
      if (trim && !this.reading && this.s.log.length > 90) {
        this.s.log = this.s.log.slice(-60);
      }
      this.settle();
    }
    return this;
  }
}
const love: [string, ...RegExp[]][] = [
  ["date"],
  ["heart", /heart:(ask|propose|wed|marry|out)/],
];
const family = (s: Life): [string, ...RegExp[]][] => [
  ...(s.dating || s.age < 21 || s.age > 45 ? [] : love),
  ...(s.dating && s.age > 27 && s.age < 42
    ? ([["family", /^child:welcome$/]] as [string, ...RegExp[]][])
    : []),
];
const sea = (kind: Berth, long = false): [string, ...RegExp[]][] => [
  ["sea:home", new RegExp("^sea:(join:" + kind + "|up|buy|fleet)$")],
  ["sea:home", long ? /^sea:long$/ : /^sea:(short|yard)$/],
];
const cause = (kind: string, why = "love"): [string, ...RegExp[]][] => [
  ["good:home", new RegExp("^good:start:" + kind), new RegExp(why + "$")],
  ["good:home", /^good:(work|rest)$/],
];
const chase = (kind: string, how = "work"): [string, ...RegExp[]][] => [
  ["quest:home", new RegExp("^quest:(start:" + kind + "|publish)$")],
  ["quest:home", new RegExp("^quest:(" + how + "|work|scrap)$")],
];
const from = (
  s: Life,
  age: number,
  ...list: [string, ...RegExp[]][][]
): [string, ...RegExp[]][] => (s.age >= age ? list.flat() : []);
const farm = (kind: string): [string, ...RegExp[]][] => [
  ["land:home", new RegExp("^land:(go:)?.*" + kind), /bought|buy/, /./],
  ["land:home", /^land:go:year$/],
];
const politics: [string, ...RegExp[]][] = [
  ["politics", /^pol:join:/],
  ["politics", /^pol:do:doors$/],
  ["politics", /^pol:stand/],
];
export const lives: Record<string, Plan> = {
  // A family and nothing else.
  parent: { seed: 126, year: family },
  electrician: { seed: 127, begin: "trade", year: family },
  // Two of these paths and a family.
  trawlerman: {
    seed: 101,
    year: (s) => [...family(s), ...from(s, 20, sea("fish"), chase("beast"))],
  },
  smuggler: {
    seed: 102,
    year: (s) => [
      ...family(s),
      ...from(s, 20, sea("contraband")),
      ...from(s, 26, cause("kitchen")),
    ],
  },
  soup: {
    seed: 103,
    year: (s) => [...family(s), ...from(s, 22, cause("kitchen", "guilt"))],
  },
  captain: {
    seed: 104,
    year: (s) => [...family(s), ...from(s, 19, sea("freight", true))],
  },
  inventor: {
    seed: 105,
    begin: "tech",
    year: (s) => [
      ...family(s),
      ...from(s, 24, chase("engine")),
      ...from(s, 40, chase("sky")),
    ],
  },
  faker: {
    seed: 106,
    year: (s) => [
      ...from(s, 20, chase("lab", "fake"), chase("beast", "steal")),
      ...from(s, 26, [["mask:home", /^mask:/, /^mask:/, /^mask:/]] as [
        string,
        ...RegExp[],
      ][]),
      ...family(s),
    ],
  },
  farmer: {
    seed: 107,
    year: (s) => [
      ...family(s),
      ...from(s, 27, farm("cattle")),
      ...from(s, 32, sea("fish"), cause("room")),
    ],
  },
  beekeeper: {
    seed: 108,
    year: (s) => [
      ...family(s),
      ...from(s, 25, farm("bees"), chase("gold")),
      ...from(s, 45, cause("secret", "guilt")),
    ],
  },
  crook: {
    seed: 109,
    year: (s) => [
      ["crime", /^crime:plan:/, /^crime:go/],
      ...from(s, 24, cause("mask", "applause")),
      ...from(s, 30, sea("contraband")),
    ],
  },
  minister: {
    seed: 110,
    begin: "trade",
    says: [/^pol:(name|join|do|speech|stand|law|run)/],
    year: (s) => [
      ...family(s),
      ...from(s, 25, politics, cause("march")),
      ...from(s, 30, chase("keys")),
    ],
  },
  whistleblower: {
    seed: 111,
    begin: "tech",
    year: (s) => [
      ...family(s),
      ...from(s, 25, cause("leak")),
      ...from(s, 45, politics),
    ],
  },
  impostor: {
    seed: 112,
    year: (s) => [
      ...from(s, 21, [["mask:home", /^mask:/, /^mask:/, /^mask:/]]),
      ...from(s, 24, sea("yacht"), cause("gift", "tax")),
    ],
  },
  monk: {
    seed: 113,
    says: [/^faith:(do:join|live|move|ev)/],
    year: (s) => [
      ...from(s, 20, sea("liner")),
      ...from(s, 30, [["faith", /^faith:do:join:flock/]], cause("kitchen")),
    ],
  },
  prophet: {
    seed: 114,
    year: (s) => [
      ...from(s, 22, [["faith", /^faith:.*stage/, /./]], chase("sky", "fake")),
      ...from(s, 30, cause("gift", "applause")),
    ],
  },
  emigrant: {
    seed: 115,
    year: (s) => [
      ...from(s, 20, sea("freight")),
      ...from(s, 33, [["abroad", /^abroad:/, /^abroad:/, /^abroad:/]]),
      ...from(s, 24, chase("cave")),
      ...family(s),
    ],
  },
  returner: {
    seed: 116,
    year: (s) => [
      ...from(s, 22, [["abroad", /^abroad:/, /^abroad:/, /^abroad:/]]),
      ...from(s, 35, sea("dive"), cause("room")),
    ],
  },
  constable: {
    seed: 117,
    year: (s) => [
      ...family(s),
      ...from(s, 21, [
        ["service", /^svc:(train:drill|join|apply|civ)/],
        ["service", /^svc:(exam|board)$/],
      ]),
      ...from(s, 24, cause("mask", "guilt"), chase("beast")),
    ],
  },
  soldier: {
    seed: 118,
    year: (s) => [
      ...from(s, 20, [
        ["service", /^svc:(train:drill|join|apply|civ)/],
        ["service", /^svc:posts$/, /^svc:post:/],
      ]),
      ...from(s, 22, sea("fish")),
      ...family(s),
    ],
  },
  student: {
    seed: 119,
    begin: "tech",
    year: (s) => [
      ["student", /^quad:/, /^quad:/],
      ...cause("march", "guilt"),
      ...from(s, 20, chase("lab")),
    ],
  },
  stowaway: {
    seed: 120,
    year: (s) => [...sea("run", s.age > 22), ...from(s, 40, chase("gold"))],
  },
  pensioner: {
    seed: 121,
    year: (s) => [
      ...family(s),
      ...from(s, 62, sea("liner"), cause("kitchen"), chase("record")),
    ],
  },
  tycoon: {
    seed: 122,
    begin: "tech",
    year: (s) => [
      ...from(s, 26, [["empire", /^corp:(hire|upgrade|cafe|build|code)$/]]),
      ...from(s, 30, cause("gift", "tax"), sea("yacht")),
    ],
  },
  homemaker: {
    seed: 123,
    begin: "hearth:stay",
    year: (s) => [...family(s), ...from(s, 25, cause("room"), chase("record"))],
  },
  wanderer: {
    seed: 124,
    says: [/^drift:/],
    year: (s) => [
      ...from(s, 30, [["drift", /^drift:/, /^drift:/]]),
      ...from(s, 20, chase("cave"), cause("secret")),
    ],
  },
  everything: {
    seed: 125,
    says: [/^pol:(name|join|do|speech|stand|law|run)/],
    year: (s) => [
      ...family(s),
      ...from(s, 20, sea("fish"), cause("kitchen"), chase("beast")),
      ...from(s, 28, farm("small"), politics),
      ...from(s, 35, [["mask:home", /^mask:/, /^mask:/, /^mask:/]]),
    ],
  },
};
function begin(name: string, seed = lives[name].seed, pace: Pace = "normal") {
  const plan = lives[name];
  const s = act(
    mixStories(start(seed, "Jo", 18), undefined),
    plan.begin ?? "food",
  );
  return new Player(act(s, "pace:" + pace), plan);
}
async function read(name: string, seed?: number) {
  const p = begin(name, seed);
  p.reading = true;
  p.tell();
  p.live();
  await readBackup(new File([await exportBackup(p.s)], "life.json"));
  console.log(p.story.join("\n"));
  console.log(`-- ${name}: ${p.years} years, ${netWorth(p.s)} at the end`);
}
// A save you can load in the game, for looking at a busy screen.
async function save(name: string, age: number, file: string) {
  const p = begin(name).live(age);
  writeFileSync(file, await exportBackup(p.s));
}
// Someone who takes up nothing, someone with one of these paths, and someone with all of them.
const oneOf = (s: Life) =>
  [sea("fish"), cause("kitchen"), chase("beast")][s.seed % 3];
const kinds: Record<string, (s: Life) => [string, ...RegExp[]][]> = {
  "Takes nothing up": () => [],
  "A family": family,
  "A family and one path": (s) => [...family(s), ...from(s, 22, oneOf(s))],
  "A family and all three": (s) => [
    ...family(s),
    ...from(s, 20, sea("fish"), cause("kitchen"), chase("beast")),
  ],
  "Everything at once": lives.everything.year,
};
const paceNames = ["quiet", "normal", "busy"] as const;
type Tally = {
  years: number;
  asked: number;
  // Scenes nobody promised, and everything else, by system.
  fresh: Record<string, number>;
  owed: Record<string, number>;
  twice: number;
  longest: number;
  seen: Record<string, number[]>;
};
const homely: Record<string, (s: Life) => unknown[] | undefined> = {
  love: (s) => s.loveLife?.seen,
  children: (s) => s.raising?.seen,
  work: (s) => s.working?.seen,
  friends: (s) => s.friends?.seen,
  late: (s) => s.late?.seen,
  rooms: (s) => s.rooms?.seen,
};
const prefixes: Record<string, string> = {
  heart: "love",
  kid: "children",
  mate: "friends",
  life: "money",
  child: "children",
  peer: "love",
  date: "love",
  love: "love",
  ex: "love",
  friend: "friends",
};
function tally(count: number, pace: Pace, kind: string): Tally {
  const t: Tally = {
    years: 0,
    asked: 0,
    fresh: {},
    owed: {},
    twice: 0,
    longest: 0,
    seen: {},
  };
  for (let i = 0; i < count; i++) {
    const s = act(mixStories(start(13 * (i + 1), "Jo", 18)), "food");
    const p = new Player(act(s, "pace:" + pace), {
      seed: 0,
      year: kinds[kind],
    });
    let last = "";
    let run = 0;
    p.turned = (was) => {
      if (p.s.age > 75) return;
      t.years++;
      const { choice } = p.s;
      if (!choice) {
        last = "";
        run = 0;
        return;
      }
      t.asked++;
      const head = Object.keys(choice.options)[0].split(":");
      const from =
        head.length > 1 ? (prefixes[head[0]] ?? head[0]) : "milestone";
      const fresh =
        ["money", "youth", "roof", "cross"].includes(from) ||
        (homely[from]?.(p.s)?.length ?? 0) > (was[from] ?? 0);
      const list = fresh ? t.fresh : t.owed;
      list[from] = (list[from] ?? 0) + 1;
      run = from === last && from !== "milestone" ? run + 1 : 1;
      if (run > 1) t.twice++;
      t.longest = Math.max(t.longest, run);
      last = from;
    };
    p.live();
    for (const [key, seen] of Object.entries(homely)) {
      // A life with no children in it can’t miss a scene about them.
      if (key === "children" && !p.s.raising?.kids.child) continue;
      (t.seen[key] ??= []).push(
        new Set(seen(p.s)?.map((k) => String(k).split("@")[0])).size,
      );
    }
  }
  return t;
}
// One setting to a process, two at a time.
async function pace(count: number) {
  const all: Record<string, Record<string, Tally>> = {};
  const jobs = [...paceNames];
  const work = async () => {
    for (let job = jobs.shift(); job; job = jobs.shift()) {
      const { stdout } = await promisify(execFile)(
        process.execPath,
        [process.argv[1], "tally", String(count), job],
        { maxBuffer: 1e8 },
      );
      all[job] = JSON.parse(stdout);
    }
  };
  await Promise.all([work(), work()]);
  const share = (n: number, of: number) => Math.round((100 * n) / of) + "%";
  console.log("| Life | Quiet | Normal | Busy |\n| --- | --- | --- | --- |");
  for (const kind of Object.keys(kinds))
    console.log(
      `| ${kind} | ${paceNames.map((p) => share(all[p][kind].asked, all[p][kind].years)).join(" | ")} |`,
    );
  for (const p of paceNames) {
    console.log("\n" + p + ": who asked, in every 100 birthdays");
    for (const [kind, t] of Object.entries(all[p])) {
      const list = (from: Record<string, number>) =>
        Object.entries(from)
          .sort((a, b) => b[1] - a[1])
          .map(([k, n]) => `${k} ${Math.round((1000 * n) / t.years) / 10}`)
          .join(", ");
      const scenes = Object.entries(t.seen)
        .map(
          ([k, n]) =>
            `${k}${k === "children" ? ` in ${n.length} lives` : ""} ${(n.reduce((a, b) => a + b, 0) / n.length).toFixed(1)} (least ${Math.min(...n)})`,
        )
        .join(", ");
      console.log(`  ${kind}
    unprompted: ${list(t.fresh)}
    the rest: ${list(t.owed)}
    same system twice running: ${share(t.twice, t.asked)}, longest run ${t.longest}
    different scenes in a life: ${scenes}`);
    }
  }
}
// The rhythm of a life: how often a birthday stops to ask something, and what else gets a mention.
const jobs: Record<string, [string, ...RegExp[]][]> = {
  medic: [
    ["medic:home", /^medic:(join:exam|post:)/],
    ["medic:home", /^medic:round$/, /./],
  ],
  chef: [
    ["chef:home", /^chef:join:pots$/],
    ["chef:home", /^chef:shift$/, /./],
  ],
  odd: [
    ["odd:home", /^odd:join:light$/],
    ["odd:home", /^odd:shift$/, /./],
  ],
  press: [
    ["newsroom:home", /^newsroom:join:local$/],
    ["newsroom:home", /^newsroom:take:/, /./],
  ],
  tv: [
    ["tv:home", /^tv:join:runner$/],
    ["tv:home", /^tv:work$/, /./],
  ],
  teach: [
    ["teach:home", /^teach:permit$/],
    ["teach:home", /^teach:(mark|pupil)$/, /./],
  ],
  lab: [["lab:home", /^lab:(field:sea|work|run)/, /^lab:join:phd/]],
  eye: [["eye:home", /^eye:(open|take:)/, /./]],
  market: [["market:home", /^market:(start:room|put:1000)$/]],
  spy: [["spy:home", /^spy:(join:desk|home:source)/, /./]],
  haul: [["haul:home", /^haul:route:/, /^haul:load:/]],
};
const sides = [
  sea("fish"),
  cause("kitchen"),
  chase("beast"),
  farm("bees"),
  jobs.eye,
  jobs.market,
  jobs.spy,
  jobs.haul,
];
const main = ["medic", "chef", "odd", "press", "tv", "teach", "lab"];
const mine = (s: Life) => jobs[main[s.seed % main.length]];
const side = (s: Life, n: number) =>
  sides[(Math.floor(s.seed / 7) + n * 3) % sides.length];
export const rhythms: Record<string, Plan["year"]> = {
  "One path": (s) => from(s, 20, mine(s)),
  "Three paths": (s) => from(s, 20, mine(s), side(s, 0), side(s, 1)),
  "Family and a career": (s) => [
    ...family(s),
    ...(s.age % 2 ? ([["raise"]] as [string][]) : []),
  ],
  "Family and one path": (s) => [...family(s), ...from(s, 22, mine(s))],
  "Family and three paths": (s) => [
    ...family(s),
    ...from(s, 20, mine(s), side(s, 0), side(s, 1)),
  ],
};
type Beat = {
  years: number;
  asked: number;
  again: number;
  // The longest run in each life.
  runs: number[];
  by: Record<string, number>;
  lines: Record<string, number>;
  repeats: number;
};
// Who a journal line is about, by the names in it.
function about(s: Life, text: string) {
  const has = (names: (string | undefined)[]) =>
    names.some((n) => n && new RegExp(`\\b${n}\\b`).test(text));
  const { mum, dad, friend, peer } = s.people;
  if (
    has([mum.name, dad.name, "Mum", "Dad", s.sibling?.name]) ||
    has(children(s).map((c) => c.name)) ||
    has([peer.name])
  )
    return "family";
  if (has([friend.name, ...(s.friends?.mates ?? []).map((m) => m.name)]))
    return "friends";
  if (
    has((s.working?.people ?? []).map((p) => p.name.split(" ")[0])) ||
    /\b(at|from) work\b|colleague/i.test(text)
  )
    return "work";
  if (/neighbour|next door|your street|upstairs/i.test(text)) return "street";
  return "paths and the rest";
}
function beat(count: number, pace: Pace, kind: string): Beat {
  const t: Beat = {
    years: 0,
    asked: 0,
    again: 0,
    runs: [],
    by: {},
    lines: {},
    repeats: 0,
  };
  for (let i = 0; i < count; i++) {
    const seed = 17 * (i + 1);
    const track = kind === "Family and a career" ? "tech" : "food";
    const s = act(mixStories(start(seed, "Jo", 18)), track);
    const p = new Player(act(s, "pace:" + pace), {
      seed,
      year: rhythms[kind],
    });
    let last = "";
    let run = 0;
    let longest = 0;
    const told = new Set<string>();
    p.turned = () => {
      const { s } = p;
      if (s.age > 75 || s.age >= s.end) return;
      t.years++;
      for (const x of s.log) {
        if (x.age !== s.age || x.saved !== undefined) continue;
        const who = about(s, x.text);
        t.lines[who] = (t.lines[who] ?? 0) + 1;
        if (told.has(x.text)) t.repeats++;
        told.add(x.text);
      }
      if (!s.choice) {
        last = "";
        run = 0;
        return;
      }
      t.asked++;
      longest = Math.max(longest, ++run);
      const head = Object.keys(s.choice.options)[0].split(":");
      const who = head.length > 1 ? (prefixes[head[0]] ?? head[0]) : "";
      t.by[who || "milestone"] = (t.by[who || "milestone"] ?? 0) + 1;
      if (who && who === last) t.again++;
      last = who;
    };
    p.live(76, false);
    t.runs.push(longest);
  }
  return t;
}
async function rhythm(count: number) {
  const all: Record<string, Record<string, Beat>> = {};
  const queue = [...paceNames];
  const work = async () => {
    for (let job = queue.shift(); job; job = queue.shift()) {
      const { stdout } = await promisify(execFile)(
        process.execPath,
        [process.argv[1], "beat", String(count), job],
        { maxBuffer: 1e8 },
      );
      all[job] = JSON.parse(stdout);
    }
  };
  await Promise.all([work(), work()]);
  const share = (n: number, of: number) =>
    Math.round((100 * n) / (of || 1)) + "%";
  for (const p of paceNames) {
    console.log(
      `\n${p}\n| Life | Asks | Longest run, middle / most | Same path twice running | Journal lines a year |\n| --- | --- | --- | --- | --- |`,
    );
    for (const [kind, t] of Object.entries(all[p])) {
      const lines = Object.entries(t.lines)
        .sort((a, b) => b[1] - a[1])
        .map(([k, n]) => `${k} ${(n / t.years).toFixed(2)}`)
        .join(", ");
      console.log(
        `| ${kind} | ${share(t.asked, t.years)} | ${at(t.runs, 0.5)} / ${Math.max(...t.runs)} | ${share(t.again, t.asked)} | ${lines} (${t.repeats} repeats) |`,
      );
    }
  }
  console.log("\nnormal: who asked, in every 100 birthdays");
  for (const [kind, t] of Object.entries(all.normal))
    console.log(
      `  ${kind}: ${Object.entries(t.by)
        .sort((a, b) => b[1] - a[1])
        .map(([k, n]) => `${k} ${((100 * n) / t.years).toFixed(1)}`)
        .join(", ")}`,
    );
}
const at = (list: number[], q: number) =>
  Math.round(
    [...list].sort((a, b) => a - b)[Math.floor((list.length - 1) * q)],
  );
function money(count: number) {
  console.log(
    "| Berth | " +
      ["New hand", "Watch leader", "First officer", "Captain", "Owner"]
        .flatMap((r) => [r + ", short", "long"])
        .join(" | ") +
      " |\n|" +
      " --- |".repeat(11),
  );
  for (const kind of Object.keys(berths) as Berth[]) {
    const cells = [0, 1, 2, 3, 4].flatMap((rank) =>
      ["sea:short", "sea:long"].map((id) => {
        // What the trip pays, less the share of a dry dock it wears out.
        const pay = Array.from({ length: count }, (_, i) => {
          let s: Life = {
            ...act(mixStories(start(500 + i, "Jo", 18)), "food"),
            age: 30,
            cash: 50000,
            choice: null,
            end: 90,
          };
          s = act(act(s, "sea:home"), "sea:join:" + kind);
          Object.assign(s.sea!, {
            rank,
            hull: 100,
            crew: 70,
            trips: 9,
            from: 19,
          });
          Object.assign(s.sea!, { last: 29, sailed: 29 });
          const next = act(act({ ...s, energy: 85 }, "sea:home"), id);
          return next.cash - s.cash - (2000 * (100 - next.sea!.hull)) / 100;
        });
        return Math.round(pay.reduce((a, b) => a + b, 0) / count);
      }),
    );
    console.log(`| ${kind} | ${cells.join(" | ")} |`);
  }
  console.log(
    "\n| Living | Net worth at 40, 10 / 50 / 90% | At 60 |\n| --- | --- | --- |",
  );
  const plain = (s: Life): [string, ...RegExp[]][] => [
    ...(s.skill < 70 ? ([["practice"]] as [string][]) : []),
    ...(s.age % 2 ? ([["raise"]] as [string][]) : []),
  ];
  const ways: Record<string, [string, (s: Life) => [string, ...RegExp[]][]]> = {
    "Café worker": ["food", () => []],
    Electrician: ["trade", plain],
    "Software engineer": ["tech", plain],
    "Café worker, trawler on the side": ["food", () => sea("fish")],
    "Café worker, smuggling on the side": ["food", () => sea("contraband")],
    "Electrician, salvage on the side": [
      "trade",
      (s) => [...plain(s), ...from(s, 23, sea("dive"))],
    ],
    "Trawler all year": ["food", () => sea("fish", true)],
    "Cargo all year": ["food", () => sea("freight", true)],
    "Yacht all year": ["food", () => sea("yacht", true)],
    "Smuggles all year": ["food", () => sea("contraband", true)],
    "Pursuits one after another": [
      "food",
      (s) => {
        const next = ["record", "beast", "keys", "sky", "engine", "lab"].find(
          (k) => !s.quest?.past.some((q) => q.kind === k),
        );
        return next && !s.quest?.on ? chase(next) : chase("none");
      },
    ],
    "Electrician with pursuits": [
      "trade",
      (s) => {
        const next = ["record", "beast", "keys", "sky", "engine", "lab"].find(
          (k) => !s.quest?.past.some((q) => q.kind === k),
        );
        return [
          ...plain(s),
          ...(next && !s.quest?.on ? chase(next) : chase("none")),
        ];
      },
    ],
  };
  for (const [name, [track, year]] of Object.entries(ways)) {
    const worth: Record<number, number[]> = { 40: [], 60: [] };
    for (let i = 0; i < count; i++) {
      const s = act(mixStories(start(900 + i, "Jo", 18)), track);
      const p = new Player(s, {
        seed: 0,
        year,
        says: [/^studio$/, /:refuse$/],
      });
      for (const age of [40, 60]) {
        if (p.s.age < p.s.end) p.live(age);
        worth[age].push(netWorth(p.s));
      }
    }
    console.log(
      `| ${name} | ${[40, 60].map((n) => [0.1, 0.5, 0.9].map((q) => at(worth[n], q)).join(" / ")).join(" | ")} |`,
    );
  }
}
const [mode, arg, more, file] = process.argv.slice(2);
if (mode === "read") void read(arg, more ? Number(more) : undefined);
else if (mode === "save") void save(arg, Number(more), file);
else if (mode === "pace") void pace(Number(arg ?? 8));
else if (mode === "tally")
  console.log(
    JSON.stringify(
      Object.fromEntries(
        Object.keys(kinds).map((k) => [k, tally(Number(arg), more as Pace, k)]),
      ),
    ),
  );
else if (mode === "rhythm") void rhythm(Number(arg ?? 10));
else if (mode === "beat")
  console.log(
    JSON.stringify(
      Object.fromEntries(
        Object.keys(rhythms).map((k) => [
          k,
          beat(Number(arg), more as Pace, k),
        ]),
      ),
    ),
  );
else if (mode === "money") money(Number(arg ?? 20));
else if (!mode) console.log(Object.keys(lives).join(" "));
